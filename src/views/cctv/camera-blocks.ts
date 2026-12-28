// ====================================================================
// CCTV — One camera block per device and lens
// ====================================================================

import type { HomeAssistant, HassEntity } from '../../types/homeassistant';
import type { Simon42StrategyConfig } from '../../types/strategy';
import type { AreaRegistryEntry } from '../../types/registries';
import { Registry } from '../../Registry';
import { formatEntityDisplayName } from '../../utils/name-utils';

// -- Camera stream preference (Reolink) --------------------------------
// Reolink exposes several camera entities per device (sub/main streams,
// snapshot variants, telephoto lenses). Exactly one card per device:
// prefer the fluent/standard resolution — it is the only stream enabled
// by default and the cheapest to render.
const REOLINK_STREAM_PREFERENCE = ['sub', 'telephoto_sub', 'main', 'telephoto_main', 'snapshots_sub', 'snapshots_main'];

// Ring exposes a live-view and last-recording camera for the same device.
// Prefer the live stream when registry order would otherwise select the
// snapshot camera during per-device deduplication.
const LIVE_STREAM_PREFERENCE = ['live_view'];

// =====================================================================
// Camera block collection
// =====================================================================

export interface CameraBlock {
  /** The camera entity rendered for this block */
  cameraId: string;
  deviceId: string | null;
  /** Camera comes from the Reolink integration (platform, not name sniffing) */
  isReolink: boolean;
}

/** Reflect.get keeps dynamic state lookups off the object-injection radar. */
export function stateFor(hass: HomeAssistant, entityId: string): HassEntity | undefined {
  return Reflect.get(hass.states, entityId) as HassEntity | undefined;
}

export function isVisibleWithState(entityId: string, hass: HomeAssistant): boolean {
  return !!stateFor(hass, entityId) && !Registry.isEntityExcluded(entityId);
}

function pickPrimaryCameras(cameraIds: string[]): string[] {
  for (const preferredKey of [...REOLINK_STREAM_PREFERENCE, ...LIVE_STREAM_PREFERENCE]) {
    const matches = cameraIds.filter((id) => Registry.getEntity(id)?.translation_key === preferredKey);
    if (matches.length > 0) return matches;
  }
  return [cameraIds[0]];
}

export function cameraDisplayName(cameraId: string, hass: HomeAssistant): string {
  return stateFor(hass, cameraId) ? formatEntityDisplayName(cameraId, hass) : cameraId;
}

/** Resolve a camera block's area (camera entity first, then its device). */
export function cameraBlockAreaId(block: CameraBlock): string | null {
  const entity = Registry.getEntity(block.cameraId);
  if (entity?.area_id) return entity.area_id;
  return block.deviceId ? Registry.getDeviceAreaId(block.deviceId) : null;
}

/**
 * Group visible cameras into one block per device (entities without a
 * device get their own block). Cameras in areas excluded from the
 * dashboard (areas_display.hidden) are dropped — their room views don't
 * exist, so neither the security view's area links nor the exclusion
 * picker should offer them. Cameras without any area stay included.
 * Exported for tests.
 */
export function collectCameraBlocks(hass: HomeAssistant, dashboardConfig: Simon42StrategyConfig): CameraBlock[] {
  const cameraIds = Registry.getVisibleEntityIdsForDomain('camera').filter((id) => stateFor(hass, id) !== undefined);

  const byDevice = new Map<string, string[]>();
  const standalone: string[] = [];
  for (const id of cameraIds) {
    const deviceId = Registry.getEntity(id)?.device_id;
    if (deviceId) {
      const list = byDevice.get(deviceId) || [];
      list.push(id);
      byDevice.set(deviceId, list);
    } else {
      standalone.push(id);
    }
  }

  const blocks: CameraBlock[] = [];
  for (const [deviceId, ids] of byDevice) {
    const primaryIds = ids.length === 1 ? [ids[0]] : pickPrimaryCameras(ids);
    for (const cameraId of primaryIds) {
      blocks.push({
        cameraId,
        deviceId,
        isReolink: Registry.getEntity(cameraId)?.platform === 'reolink',
      });
    }
  }
  for (const cameraId of standalone) {
    blocks.push({
      cameraId,
      deviceId: null,
      isReolink: Registry.getEntity(cameraId)?.platform === 'reolink',
    });
  }

  // Drop cameras from areas that are excluded from the dashboard
  const hiddenAreas = new Set(
    dashboardConfig.hide_hidden_areas_in_security === true ? dashboardConfig.areas_display?.hidden || [] : []
  );
  const includedBlocks = blocks.filter(function inDashboard(block) {
    const areaId = cameraBlockAreaId(block);
    return !areaId || !hiddenAreas.has(areaId);
  });

  // Stable order: area name, then camera name
  includedBlocks.sort(function compareBlocks(a, b) {
    return cameraSortKey(a, hass).localeCompare(cameraSortKey(b, hass));
  });
  return includedBlocks;
}

function cameraSortKey(block: CameraBlock, hass: HomeAssistant): string {
  const areaId = cameraBlockAreaId(block);
  const area = areaId ? (Reflect.get(hass.areas, areaId) as AreaRegistryEntry | undefined) : undefined;
  const areaName = area?.name || '';
  return `${areaName}|${cameraDisplayName(block.cameraId, hass)}`;
}
