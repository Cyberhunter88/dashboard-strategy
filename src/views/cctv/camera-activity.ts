// ====================================================================
// CCTV — Activity logbook and LLM Vision timelines
// ====================================================================

import type { HomeAssistant } from '../../types/homeassistant';
import type { Simon42StrategyConfig } from '../../types/strategy';
import type { LovelaceSectionConfig, LovelaceCardConfig } from '../../types/lovelace';
import { Registry } from '../../Registry';
import { localize } from '../../utils/localize';
import type { CameraBlock } from './camera-blocks';
import { stateFor, isVisibleWithState } from './camera-blocks';

const CAMERA_ACTIVITY_DEVICE_CLASSES = new Set([
  'animal',
  'doorbell',
  'motion',
  'occupancy',
  'person',
  'presence',
  'sound',
  'vehicle',
  'vibration',
]);
const CAMERA_ACTIVITY_NAME_PATTERN =
  /(?:motion|bewegung|occupancy|anwesenheit|presence|person|fahrzeug|vehicle|tier|animal|besucher|visitor|klingel|doorbell|detection|erkennung)/i;

/** Find only activity entities belonging to the generated camera devices. */
export function collectCameraActivityEntityIds(hass: HomeAssistant, blocks: CameraBlock[]): string[] {
  const ids = new Set<string>();
  for (const block of blocks) {
    if (!block.deviceId) continue;
    for (const entityId of Registry.getEntityIdsForDevice(block.deviceId)) {
      if (!isVisibleWithState(entityId, hass)) continue;
      const state = stateFor(hass, entityId);
      if (!state || state.state === 'unknown' || state.state === 'unavailable') continue;
      const domain = entityId.split('.')[0];
      const deviceClass = state.attributes?.device_class;
      if (
        (domain === 'binary_sensor' &&
          (CAMERA_ACTIVITY_DEVICE_CLASSES.has(String(deviceClass)) ||
            CAMERA_ACTIVITY_NAME_PATTERN.test(`${entityId} ${state.attributes?.friendly_name || ''}`))) ||
        (domain === 'event' && deviceClass === 'doorbell')
      ) {
        ids.add(entityId);
      }
    }
  }
  return [...ids].sort();
}

/** Native 24-hour activity log; omitted when no matching sensor exists. */
export function buildCctvActivitySection(
  hass: HomeAssistant,
  config: Simon42StrategyConfig,
  blocks: CameraBlock[]
): LovelaceSectionConfig | null {
  if (config.cctv_show_activity !== true) return null;
  if (!hass.config?.components?.includes('logbook')) return null;

  const activityIds = collectCameraActivityEntityIds(hass, blocks);
  if (activityIds.length === 0) return null;

  return {
    type: 'grid',
    cards: [
      { type: 'heading', heading: localize('cctv.activity'), heading_style: 'title', icon: 'mdi:history' },
      {
        type: 'logbook',
        title: localize('cctv.activity'),
        target: { entity_id: activityIds.slice(0, 50) },
        hours_to_show: 24,
        state_filter: ['on'],
        grid_options: { columns: 'full', rows: 8 },
      },
    ],
  };
}

// =====================================================================
// LLM Vision event timelines
// =====================================================================

const LLMVISION_CATEGORIES = [
  { filter: 'person', headerKey: 'cctv.events_persons' },
  { filter: 'animal', headerKey: 'cctv.events_animals' },
  { filter: 'vehicle', headerKey: 'cctv.events_vehicles' },
];

function isLlmVisionCardLoaded(): boolean {
  const globals = globalThis as unknown as {
    customElements?: { get(name: string): unknown };
    customCards?: Array<{ type?: string }>;
  };
  if (globals.customElements?.get('llmvision-card')) return true;
  return (
    Array.isArray(globals.customCards) &&
    globals.customCards.some(function isLlmVisionEntry(card) {
      return card.type === 'llmvision-card';
    })
  );
}

/**
 * Event timeline section — only when both the LLM Vision integration
 * (any entity with platform "llmvision") and the llmvision-card custom
 * card are present. Exported for tests.
 */
export function buildLlmVisionSection(hass: HomeAssistant): LovelaceSectionConfig | null {
  const hasIntegration = Object.values(hass.entities).some(function isLlmVisionEntity(entity) {
    return entity.platform === 'llmvision';
  });
  if (!hasIntegration || !isLlmVisionCardLoaded()) return null;

  const language = (hass.locale.language || 'en').split('-')[0];
  const timeFormat = hass.locale.time_format === '12' ? '12h' : '24h';

  const cards: LovelaceCardConfig[] = [
    { type: 'heading', heading: localize('cctv.events'), heading_style: 'title', icon: 'mdi:motion-sensor' },
  ];
  for (const category of LLMVISION_CATEGORIES) {
    cards.push({
      type: 'custom:llmvision-card',
      header: localize(category.headerKey),
      category_filters: [category.filter],
      number_of_days: 24,
      number_of_events: 10,
      language,
      time_format: timeFormat,
      filter_false_positives: true,
      grid_options: { columns: 'full' },
    });
  }
  return { type: 'grid', cards };
}
