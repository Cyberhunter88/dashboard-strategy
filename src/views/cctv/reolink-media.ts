// ====================================================================
// CCTV — Reolink recordings links (media source lookup, cached)
// ====================================================================

import type { HomeAssistant } from '../../types/homeassistant';
import type { DeviceRegistryEntry } from '../../types/registries';
import { debugLog } from '../../utils/debug';

// =====================================================================
// Reolink recordings — media browser deep links
// =====================================================================
// The Reolink integration exposes recordings via the media browser
// (media-source://reolink → CAM|<config_entry_id>|<channel> → …).
// The channel is not visible in the frontend registries, so the CAM
// items are browsed ONCE via WS and matched to devices through their
// config entry (unique for standalone cameras). NVRs share one entry
// across channels — there the item title must match the device name,
// otherwise the link degrades to the Reolink root (one extra tap).

const REOLINK_MEDIA_ROOT = 'media-source://reolink';
const BROWSE_TIMEOUT_MS = 3000;

export interface ReolinkCamItem {
  entryId: string;
  title: string;
  mediaContentId: string;
  mediaContentType: string;
}

interface BrowseMediaChild {
  title?: string;
  media_content_id?: string;
  media_content_type?: string;
}

let reolinkItemsCacheKey: string | null = null;
let reolinkItemsPromise: Promise<ReolinkCamItem[]> | null = null;

/** Reset the module-level browse cache between tests. */
export function resetReolinkMediaCacheForTesting(): void {
  reolinkItemsCacheKey = null;
  reolinkItemsPromise = null;
}

async function browseReolinkCamItems(hass: HomeAssistant): Promise<ReolinkCamItem[]> {
  try {
    // Cleared in finally — otherwise the loser of the race would reject
    // AFTER the browse succeeded and surface as an unhandled rejection.
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    try {
      const timeout = new Promise<never>(function timeoutExecutor(_resolve, reject) {
        timeoutId = setTimeout(function onBrowseTimeout() {
          reject(new Error('media browse timeout'));
        }, BROWSE_TIMEOUT_MS);
      });
      const result = await Promise.race([
        hass.callWS<{ children?: BrowseMediaChild[] }>({
          type: 'media_source/browse_media',
          media_content_id: REOLINK_MEDIA_ROOT,
        }),
        timeout,
      ]);

      const items: ReolinkCamItem[] = [];
      for (const child of result.children || []) {
        const id = child.media_content_id || '';
        if (!id.startsWith(`${REOLINK_MEDIA_ROOT}/`)) continue;
        // Identifier scheme: CAM|<config_entry_id>|<channel>
        const parts = id.substring(REOLINK_MEDIA_ROOT.length + 1).split('|');
        if (parts.length < 3 || parts[0] !== 'CAM') continue;
        items.push({
          entryId: parts[1],
          title: child.title || '',
          mediaContentId: id,
          mediaContentType: child.media_content_type || 'playlist',
        });
      }
      return items;
    } finally {
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    }
  } catch (error: unknown) {
    // Media source unavailable (no SD card, integration still starting,
    // slow camera) — recordings links fall back to the Reolink root.
    debugLog('Reolink media browse failed', error);
    return [];
  }
}

/**
 * Browse the Reolink media source root, cached until the set of Reolink
 * cameras changes. generate() re-runs on every registry change — without
 * the cache each run would fire a WS browse against the cameras.
 */
export function getReolinkCamItems(hass: HomeAssistant, cacheKey: string): Promise<ReolinkCamItem[]> {
  if (reolinkItemsPromise && reolinkItemsCacheKey === cacheKey) {
    return reolinkItemsPromise;
  }
  reolinkItemsCacheKey = cacheKey;
  reolinkItemsPromise = browseReolinkCamItems(hass);
  return reolinkItemsPromise;
}

// URL scheme of ha-panel-media-browser: one path segment per browse
// level, each `encodeURIComponent("<media_content_type>,<media_content_id>")`.
function mediaBrowserSegment(type: string, id: string): string {
  return '/' + encodeURIComponent(`${type},${id}`);
}

function reolinkRootPath(): string {
  // The Reolink root item is media_class "app" with an empty content type.
  return '/media-browser/browser' + mediaBrowserSegment('', REOLINK_MEDIA_ROOT);
}

function reolinkCamPath(item: ReolinkCamItem): string {
  return reolinkRootPath() + mediaBrowserSegment(item.mediaContentType, item.mediaContentId);
}

/**
 * Resolve the media browser path for a camera device's recordings.
 * Exported for tests.
 */
export function resolveRecordingsPath(device: DeviceRegistryEntry | undefined, items: ReolinkCamItem[]): string {
  if (device) {
    const entryMatches = items.filter(
      (item) => item.entryId === device.primary_config_entry || device.config_entries.includes(item.entryId)
    );
    if (entryMatches.length === 1) return reolinkCamPath(entryMatches[0]);
    if (entryMatches.length > 1) {
      // NVR: several channels share one config entry — match by name.
      const deviceName = (device.name_by_user || device.name || '').toLowerCase().trim();
      const titleMatches = entryMatches.filter((item) => item.title.toLowerCase().trim() === deviceName);
      if (titleMatches.length === 1) return reolinkCamPath(titleMatches[0]);
    }
  }
  return reolinkRootPath();
}
