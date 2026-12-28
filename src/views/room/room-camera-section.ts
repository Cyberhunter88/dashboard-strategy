// ====================================================================
// ROOM VIEW — Camera section
// ====================================================================

import type { HomeAssistant } from '../../types/homeassistant';
import type { LovelaceCardConfig, LovelaceSectionConfig } from '../../types/lovelace';
import type { DeviceRegistryEntry } from '../../types/registries';
import { Registry } from '../../Registry';
import { localize } from '../../utils/localize';
import { stripAreaName } from '../../utils/name-utils';
import {
  buildAreaCameraStreamCards,
  buildNativeCameraCard,
  buildWebrtcCameraCard,
  buildWebrtcHdButton,
} from './room-camera-cards';
import { roomSection, type RoomContext } from './room-context';

function isBrand(device: DeviceRegistryEntry | undefined, brand: string): boolean {
  return [device?.manufacturer, device?.model].some((value) => (value || '').toLowerCase().includes(brand));
}

/** Status entities shown on the picture of Reolink and Aqara cameras. */
function companionEntities(
  deviceId: string,
  hass: HomeAssistant,
  isReolink: boolean,
  isAqara: boolean
): Array<{ entity: string }> {
  const entityIds = Registry.getEntityIdsForDevice(deviceId);
  const find = (domain: string, deviceClass?: string): string | undefined =>
    entityIds.find(
      (id) =>
        id.startsWith(`${domain}.`) &&
        hass.states[id] &&
        (!deviceClass || hass.states[id].attributes?.device_class === deviceClass) &&
        !Registry.isEntityExcluded(id)
    );
  return [
    ...(isReolink ? [find('light'), find('binary_sensor', 'motion'), find('siren')] : []),
    ...(isAqara ? [find('sensor', 'battery'), find('event', 'doorbell')] : []),
  ].flatMap((entity) => (entity ? [{ entity }] : []));
}

/** Entity-backed cameras first, then entity-less go2rtc/WebRTC streams. */
export function createCamerasSection({ hass, area, config, entities }: RoomContext): LovelaceSectionConfig | null {
  const cards: LovelaceCardConfig[] = [];
  const devicesWithCompanions = new Set<string>();

  for (const cameraId of entities.cameras) {
    if (!hass.states[cameraId]) continue;
    const name = stripAreaName(cameraId, area, hass);

    if (config.camera_renderer === 'webrtc') {
      cards.push(buildWebrtcCameraCard(cameraId, name, config.camera_webrtc_streams));
      const hdButton = buildWebrtcHdButton(cameraId, name, config.camera_webrtc_streams, hass);
      if (hdButton) cards.push(hdButton);
      continue;
    }

    const deviceId = Registry.getEntity(cameraId)?.device_id;
    const device = deviceId ? Registry.getDevice(deviceId) : undefined;
    const isReolink = isBrand(device, 'reolink');
    const isAqara = isBrand(device, 'aqara');
    let companions: Array<{ entity: string }> | undefined;
    if (deviceId && (isReolink || isAqara)) {
      // Several lenses share one device; its companions render only once.
      companions = devicesWithCompanions.has(deviceId) ? [] : companionEntities(deviceId, hass, isReolink, isAqara);
      devicesWithCompanions.add(deviceId);
    }
    cards.push(
      buildNativeCameraCard(
        cameraId,
        name,
        config.camera_live_toggle === true,
        companions,
        isAqara,
        config.camera_pause_when_hidden === true
      )
    );
  }

  const streams = config.areas_options?.[area.area_id]?.camera_streams;
  if (config.show_cameras_in_rooms !== false && Array.isArray(streams)) {
    for (const stream of streams) cards.push(...buildAreaCameraStreamCards(stream, hass));
  }
  return roomSection(localize('room.cameras'), 'mdi:cctv', cards);
}
