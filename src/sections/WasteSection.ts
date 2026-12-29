// ====================================================================
// Waste — upcoming collections as native tiles
// ====================================================================
// Finds the sensors of the Waste Calendar integration on its own; sensors
// of other integrations are listed in `waste_entities`.
// ====================================================================

import { Registry } from '../Registry';
import type { HomeAssistant } from '../types/homeassistant';
import type { LovelaceCardConfig, LovelaceSectionConfig } from '../types/lovelace';
import type { Simon42StrategyConfig } from '../types/strategy';
import { localize } from '../utils/localize';

const WASTE_PLATFORM = 'waste_calendar';

/** Bin colors by the icon the sensor brings along. */
const ICON_COLORS: Readonly<Record<string, string>> = {
  'mdi:leaf': 'green',
  'mdi:newspaper-variant-outline': 'blue',
  'mdi:recycle': 'amber',
  'mdi:trash-can-outline': 'grey',
};

export function createWasteSection(
  hass: HomeAssistant,
  config: Pick<Simon42StrategyConfig, 'show_waste_section' | 'waste_entities'>,
  hideHeading = false
): LovelaceSectionConfig | null {
  if (config.show_waste_section !== true) return null;

  const visible = Registry.getVisibleEntityIdsForDomain('sensor').filter((id) => hass.states[id] !== undefined);
  const entityIds = config.waste_entities?.length
    ? [...new Set(config.waste_entities)].filter((id) => visible.includes(id))
    : visible.filter((id) => Registry.getEntity(id)?.platform === WASTE_PLATFORM);
  if (entityIds.length === 0) return null;

  // The "next collection" sensor names the bins due today and tomorrow in lists.
  const isNext = (id: string) => Array.isArray(hass.states[id].attributes.tomorrow);
  const tile = (entity: string): LovelaceCardConfig => {
    const next = isNext(entity);
    const color = ICON_COLORS[String(hass.states[entity].attributes.icon)];
    return {
      type: 'tile',
      entity,
      vertical: false,
      ...(color ? { color } : {}),
      ...(next ? { icon: 'mdi:calendar-clock', state_content: ['state', 'waste_type'] } : {}),
      // Checked live: a bin without a known date would only show "unknown".
      visibility: [{ condition: 'state', entity, state_not: ['unknown', 'unavailable'] }],
      grid_options: { columns: next ? 'full' : 6, rows: 1 },
    };
  };

  const heading: LovelaceCardConfig = {
    type: 'heading',
    heading_style: 'title',
    heading: localize('sections.waste'),
    icon: 'mdi:trash-can-outline',
  };
  const ordered = [...entityIds.filter(isNext), ...entityIds.filter((id) => !isNext(id))];
  return { type: 'grid', cards: [...(hideHeading ? [] : [heading]), ...ordered.map(tile)] };
}
