// ====================================================================
// VIEW STRATEGY — CCTV (Camera Overview)
// ====================================================================
// Opt-in view (show_cctv_view): one block per camera DEVICE with
//  - the camera picture (picture-glance with status entities when the
//    device provides them, picture-entity otherwise)
//  - a spotlight tile when the device has a light entity
//  - a Reolink PTZ pad, detected via the entities' translation_key
//    (never via entity_id patterns — those are localized and unstable)
//  - a deep link into the camera's recordings in HA's media browser
//    (Reolink media source; resolved once via WS and cached)
// plus optional LLM Vision event timelines when both the integration
// and the llmvision-card are present.
//
// Performance: camera_view stays 'auto' (still images, stream on tap) —
// a wall of live streams is exactly the kind of load the performance
// guardrails exist for. Aqara cameras keep 'live' (no still endpoint),
// mirroring RoomViewStrategy.
// ====================================================================

import type { HomeAssistant } from '../types/homeassistant';
import type { Simon42StrategyConfig } from '../types/strategy';
import type { LovelaceViewConfig, LovelaceSectionConfig } from '../types/lovelace';
import { Registry } from '../Registry';
import { localize } from '../utils/localize';
import { defineViewStrategy } from './view-strategy-base';
import { densePlacement } from '../utils/view-builder';
import type { ReolinkCamItem } from './cctv/reolink-media';
import { getReolinkCamItems, resolveRecordingsPath } from './cctv/reolink-media';
import { collectCameraBlocks } from './cctv/camera-blocks';
import { buildCameraSection } from './cctv/camera-section';
import { buildCctvActivitySection, buildLlmVisionSection } from './cctv/camera-activity';

export { resetReolinkMediaCacheForTesting, getReolinkCamItems, resolveRecordingsPath } from './cctv/reolink-media';
export { cameraBlockAreaId, collectCameraBlocks } from './cctv/camera-blocks';
export type { CameraBlock } from './cctv/camera-blocks';
export { leanCameraCard, buildCameraSection } from './cctv/camera-section';
export {
  collectCameraActivityEntityIds,
  buildCctvActivitySection,
  buildLlmVisionSection,
} from './cctv/camera-activity';

// =====================================================================
// View strategy
// =====================================================================

/** Assemble all CCTV view sections. Exported for tests. */
export async function buildCctvSections(
  hass: HomeAssistant,
  dashboardConfig: Simon42StrategyConfig
): Promise<LovelaceSectionConfig[]> {
  // hidden_cameras applies to the camera views (CCTV + security) —
  // room views deliberately keep showing these cameras.
  const hiddenCameras = new Set(dashboardConfig.hidden_cameras || []);
  const blocks = collectCameraBlocks(hass, dashboardConfig).filter(function notHidden(block) {
    return !hiddenCameras.has(block.cameraId);
  });

  if (blocks.length === 0) {
    return [
      {
        type: 'grid',
        cards: [{ type: 'markdown', content: localize('cctv.no_cameras') }],
      },
    ];
  }

  // Recordings deep links — one cached browse for all Reolink cameras
  const reolinkBlocks = blocks.filter(function isReolinkBlock(block) {
    return block.isReolink;
  });
  let camItems: ReolinkCamItem[] = [];
  if (reolinkBlocks.length > 0) {
    const cacheKey = reolinkBlocks
      .map(function blockCameraId(block) {
        return block.cameraId;
      })
      .sort()
      .join(',');
    camItems = await getReolinkCamItems(hass, cacheKey);
  }

  const sections: LovelaceSectionConfig[] = [];
  const devicesWithControls = new Set<string>();
  for (const block of blocks) {
    const firstOfDevice = !block.deviceId || !devicesWithControls.has(block.deviceId);
    if (block.deviceId) devicesWithControls.add(block.deviceId);
    const device = block.deviceId ? Registry.getDevice(block.deviceId) : undefined;
    const recordingsPath = block.isReolink && firstOfDevice ? resolveRecordingsPath(device, camItems) : null;
    sections.push(buildCameraSection(block, hass, recordingsPath, firstOfDevice));
  }

  if (dashboardConfig.cctv_show_activity === true) {
    const activitySection = buildCctvActivitySection(hass, dashboardConfig, blocks);
    if (activitySection) sections.push(activitySection);
  }

  // Opt-in even when LLM Vision is present: the llmvision-card re-fetches
  // its events API on every hass update (no debounce) — three timelines
  // multiply that into a request storm on busy systems.
  // Preserve the legacy combined option unless a user explicitly chooses the
  // independent LLM Vision setting.
  if (dashboardConfig.show_camera_events ?? dashboardConfig.cctv_show_activity ?? false) {
    const eventsSection = buildLlmVisionSection(hass);
    if (eventsSection) sections.push(eventsSection);
  }

  return sections;
}

async function generateCctvView(
  config: { config?: Simon42StrategyConfig },
  hass: HomeAssistant
): Promise<LovelaceViewConfig> {
  // Ensure Registry is initialized (idempotent — no-op if already done)
  Registry.initialize(hass, config.config || {});

  const sections = await buildCctvSections(hass, config.config || {});
  return { type: 'sections', max_columns: 3, ...densePlacement(config.config), sections };
}

defineViewStrategy('ll-strategy-dashboard-strategy-view-cctv', generateCctvView);
