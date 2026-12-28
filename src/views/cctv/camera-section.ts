// ====================================================================
// CCTV — Camera section: picture, spotlight, PTZ pad, recordings
// ====================================================================

import type { HomeAssistant } from '../../types/homeassistant';
import type { LovelaceSectionConfig, LovelaceCardConfig } from '../../types/lovelace';
import { Registry } from '../../Registry';
import { localize } from '../../utils/localize';
import type { CameraBlock } from './camera-blocks';
import { stateFor, isVisibleWithState, cameraDisplayName } from './camera-blocks';

// -- PTZ pad ------------------------------------------------------------
// Reolink button translation_keys (homeassistant/components/reolink/button.py).
// Only buttons that actually exist on the device are rendered.
const PTZ_KEYS = new Set([
  'ptz_up',
  'ptz_down',
  'ptz_left',
  'ptz_right',
  'ptz_stop',
  'ptz_zoom_in',
  'ptz_zoom_out',
  'ptz_calibrate',
  'guard_go_to',
]);

interface PtzPadCell {
  key: string;
  labelKey: string;
  icon: string;
  columns: number;
  color?: string;
}

// Steering-cross layout: 12-column section grid. Up/down span the full
// width, left/stop/right share one row, zoom and utility buttons pair up.
const PTZ_LAYOUT: PtzPadCell[][] = [
  [{ key: 'ptz_up', labelKey: 'cctv.ptz_up', icon: 'mdi:arrow-up', columns: 12 }],
  [
    { key: 'ptz_left', labelKey: 'cctv.ptz_left', icon: 'mdi:arrow-left', columns: 4 },
    { key: 'ptz_stop', labelKey: 'cctv.ptz_stop', icon: 'mdi:stop', columns: 4, color: 'red' },
    { key: 'ptz_right', labelKey: 'cctv.ptz_right', icon: 'mdi:arrow-right', columns: 4 },
  ],
  [{ key: 'ptz_down', labelKey: 'cctv.ptz_down', icon: 'mdi:arrow-down', columns: 12 }],
  [
    { key: 'ptz_zoom_out', labelKey: 'cctv.ptz_zoom_out', icon: 'mdi:magnify-minus-outline', columns: 6 },
    { key: 'ptz_zoom_in', labelKey: 'cctv.ptz_zoom_in', icon: 'mdi:magnify-plus-outline', columns: 6 },
  ],
  [
    { key: 'ptz_calibrate', labelKey: 'cctv.ptz_calibrate', icon: 'mdi:crosshairs-gps', columns: 6 },
    { key: 'guard_go_to', labelKey: 'cctv.ptz_home', icon: 'mdi:home-map-marker', columns: 6 },
  ],
];

// Same capability set the LightsGroupCard uses for its brightness slider.
const LIGHT_BRIGHTNESS_MODES = ['brightness', 'color_temp', 'hs', 'xy', 'rgb', 'rgbw', 'rgbww', 'white'];

// =====================================================================
// Companion entities on the camera device
// =====================================================================

interface CameraCompanions {
  spotlight: string | null;
  motion: string | null;
  siren: string | null;
  battery: string | null;
  doorbell: string | null;
  /** PTZ button entity ids keyed by their Reolink translation_key */
  ptz: Map<string, string>;
}

function findCompanions(deviceId: string | null, hass: HomeAssistant): CameraCompanions {
  const companions: CameraCompanions = {
    spotlight: null,
    motion: null,
    siren: null,
    battery: null,
    doorbell: null,
    ptz: new Map<string, string>(),
  };
  if (!deviceId) return companions;

  for (const id of Registry.getEntityIdsForDevice(deviceId)) {
    if (!isVisibleWithState(id, hass) && !id.startsWith('button.')) continue;
    const attributes = stateFor(hass, id)?.attributes;

    if (id.startsWith('light.') && !companions.spotlight) {
      companions.spotlight = id;
    } else if (id.startsWith('siren.') && !companions.siren) {
      companions.siren = id;
    } else if (id.startsWith('binary_sensor.') && !companions.motion) {
      if (attributes?.device_class === 'motion') companions.motion = id;
    } else if (id.startsWith('sensor.') && !companions.battery) {
      if (attributes?.device_class === 'battery') companions.battery = id;
    } else if (id.startsWith('event.') && !companions.doorbell) {
      if (attributes?.device_class === 'doorbell') companions.doorbell = id;
    } else if (id.startsWith('button.')) {
      // PTZ buttons are entity_category "config" — the visibility filter
      // above would drop them, so buttons get their own check (state,
      // no_dboard label, config-hidden, hidden_by).
      const entry = Registry.getEntity(id);
      if (!stateFor(hass, id) || entry?.hidden || Registry.isExcludedByLabel(id) || Registry.isHiddenByConfig(id)) {
        continue;
      }
      const translationKey = entry?.translation_key;
      if (translationKey && PTZ_KEYS.has(translationKey) && !companions.ptz.has(translationKey)) {
        companions.ptz.set(translationKey, id);
      }
    }
  }
  return companions;
}

// =====================================================================
// Card builders
// =====================================================================

function buildPtzCards(ptz: Map<string, string>): LovelaceCardConfig[] {
  const cards: LovelaceCardConfig[] = [];
  for (const row of PTZ_LAYOUT) {
    for (const cell of row) {
      const entityId = ptz.get(cell.key);
      if (!entityId) continue;
      cards.push({
        type: 'shortcut',
        vertical: true,
        label: localize(cell.labelKey),
        icon: cell.icon,
        ...(cell.color ? { color: cell.color } : {}),
        grid_options: { columns: cell.columns, rows: 2 },
        tap_action: {
          action: 'perform-action',
          perform_action: 'button.press',
          target: { entity_id: entityId },
        },
      });
    }
  }
  return cards;
}

function buildSpotlightTile(spotlightId: string, hass: HomeAssistant): LovelaceCardConfig {
  const modes = stateFor(hass, spotlightId)?.attributes.supported_color_modes as string[] | undefined;
  const hasBrightness = !!modes?.some(function supportsBrightness(mode: string) {
    return LIGHT_BRIGHTNESS_MODES.includes(mode);
  });
  return {
    type: 'tile',
    entity: spotlightId,
    vertical: false,
    ...(hasBrightness ? { features: [{ type: 'light-brightness' }], features_position: 'inline' } : {}),
  };
}

function isAqaraDevice(deviceId: string | null): boolean {
  if (!deviceId) return false;
  const device = Registry.getDevice(deviceId);
  const manufacturer = (device?.manufacturer || '').toLowerCase();
  const model = (device?.model || '').toLowerCase();
  return manufacturer.includes('aqara') || model.includes('aqara');
}

/**
 * Lean camera card à la HA security panel: still image, no name/state,
 * half width. Used by the security view — the rich block with PTZ and
 * recordings stays exclusive to the CCTV view. Exported for reuse.
 */
export function leanCameraCard(block: CameraBlock): LovelaceCardConfig {
  return {
    type: 'picture-entity',
    entity: block.cameraId,
    camera_image: block.cameraId,
    camera_view: isAqaraDevice(block.deviceId) ? 'live' : 'auto',
    show_state: false,
    show_name: false,
    grid_options: { columns: 6, rows: 2 },
  };
}

/**
 * Build the section for one camera block. `recordingsPath` is the media
 * browser deep link (null = no recordings link). Exported for tests.
 */
export function buildCameraSection(
  block: CameraBlock,
  hass: HomeAssistant,
  recordingsPath: string | null,
  renderPtz: boolean = true
): LovelaceSectionConfig {
  const name = cameraDisplayName(block.cameraId, hass);
  const companions = findCompanions(block.deviceId, hass);

  const glanceEntities: Record<string, string>[] = [];
  if (companions.motion) glanceEntities.push({ entity: companions.motion });
  if (companions.siren) glanceEntities.push({ entity: companions.siren });
  if (companions.doorbell) glanceEntities.push({ entity: companions.doorbell });
  if (companions.battery) glanceEntities.push({ entity: companions.battery });

  const cards: LovelaceCardConfig[] = [{ type: 'heading', heading: name, heading_style: 'title', icon: 'mdi:cctv' }];

  if (glanceEntities.length > 0) {
    cards.push({
      type: 'picture-glance',
      camera_image: block.cameraId,
      camera_view: isAqaraDevice(block.deviceId) ? 'live' : 'auto',
      fit_mode: 'cover',
      title: name,
      entities: glanceEntities,
    });
  } else {
    cards.push({
      type: 'picture-entity',
      entity: block.cameraId,
      camera_image: block.cameraId,
      camera_view: isAqaraDevice(block.deviceId) ? 'live' : 'auto',
      name,
      show_name: true,
      show_state: false,
    });
  }

  if (companions.spotlight) {
    cards.push(buildSpotlightTile(companions.spotlight, hass));
  }

  if (renderPtz) cards.push(...buildPtzCards(companions.ptz));

  if (recordingsPath) {
    cards.push({
      type: 'shortcut',
      label: localize('cctv.recordings'),
      icon: 'mdi:filmstrip-box-multiple',
      grid_options: { columns: 12, rows: 1 },
      tap_action: { action: 'navigate', navigation_path: recordingsPath },
    });
  }

  return { type: 'grid', cards };
}
