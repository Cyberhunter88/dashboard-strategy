// ====================================================================
// VIEW STRATEGY — ENERGY (top consumers and per-room energy sensors)
// ====================================================================
// Reuses the room energy block detection (power, energy, water, gas), so
// the view shows exactly the sensors the room views already group.
// ====================================================================

import type { HomeAssistant } from '../types/homeassistant';
import type { Simon42StrategyConfig } from '../types/strategy';
import type { LovelaceCardConfig, LovelaceSectionConfig, LovelaceViewConfig } from '../types/lovelace';
import { Registry } from '../Registry';
import { isEnergyBlockSensor } from '../utils/badge-utils';
import { localize } from '../utils/localize';
import { getVisibleAreasFromHass, normalizeAreasDisplay } from '../utils/name-utils';
import { isPowerSensor } from '../utils/power-utils';
import { isRoomNavigationAvailable } from '../utils/room-visibility';
import { createEnergySection } from '../sections/WeatherEnergySection';
import { createSectionsView } from '../utils/view-builder';
import { defineViewStrategy } from './view-strategy-base';

function energyTile(entityId: string): LovelaceCardConfig {
  return { type: 'tile', entity: entityId, vertical: false, state_content: ['state', 'last_changed'] };
}

/** The card ranks live; the section hides while nothing draws power. */
function buildTopConsumersSection(hass: HomeAssistant): LovelaceSectionConfig | null {
  const entities = Registry.getVisibleEntityIdsForDomain('sensor').filter((id) => isPowerSensor(hass, id));
  if (entities.length === 0) return null;
  return {
    type: 'grid',
    cards: [
      {
        type: 'heading',
        heading: localize('energy_view.top_consumers'),
        heading_style: 'title',
        icon: 'mdi:flash',
      },
      {
        type: 'custom:dashboard-strategy-top-consumers-card',
        entities,
        grid_options: { columns: 'full', rows: 'auto' },
      },
    ],
    visibility: [
      {
        condition: 'or',
        conditions: entities.map((entity) => ({ condition: 'numeric_state', entity, above: 0 })),
      },
    ],
  };
}

function buildAreaSections(hass: HomeAssistant, config: Simon42StrategyConfig): LovelaceSectionConfig[] {
  const areasDisplay = normalizeAreasDisplay(Object.values(hass.areas), config.areas_display);
  const sections: LovelaceSectionConfig[] = [];

  for (const area of getVisibleAreasFromHass(hass, areasDisplay, config.use_default_area_sort)) {
    const entityIds = Registry.getVisibleEntitiesForArea(area.area_id)
      .map((entry) => entry.entity_id)
      .filter((entityId) => {
        const state = hass.states[entityId];
        return (
          !!state && isEnergyBlockSensor(entityId.split('.')[0], state.attributes?.device_class as string | undefined)
        );
      });
    if (entityIds.length === 0) continue;

    sections.push({
      type: 'grid',
      cards: [
        {
          type: 'heading',
          heading: area.name,
          heading_style: 'title',
          icon: area.icon || 'mdi:floor-plan',
          ...(isRoomNavigationAvailable(config, hass, area.area_id)
            ? { tap_action: { action: 'navigate', navigation_path: area.area_id } }
            : {}),
        },
        ...entityIds.map((entityId) => energyTile(entityId)),
      ],
    });
  }

  return sections;
}

export function buildEnergyView(hass: HomeAssistant, config: Simon42StrategyConfig): LovelaceViewConfig {
  const sections: LovelaceSectionConfig[] = [];

  // The native distribution card needs the energy integration to be set up.
  if (hass.config?.components?.includes('energy')) {
    const distribution = createEnergySection(true, config.energy_link_dashboard !== false, true, false);
    if (distribution) sections.push(distribution);
  }

  const topConsumers = buildTopConsumersSection(hass);
  if (topConsumers) sections.push(topConsumers);
  sections.push(...buildAreaSections(hass, config));

  if (sections.length === 0) {
    sections.push({ type: 'grid', cards: [{ type: 'markdown', content: localize('energy_view.empty') }] });
  }

  return createSectionsView(sections, config);
}

async function generateEnergyView(
  config: { config?: Simon42StrategyConfig },
  hass: HomeAssistant
): Promise<LovelaceViewConfig> {
  const strategyConfig = config.config || {};
  if (!Registry.isCurrent(hass, strategyConfig)) Registry.initialize(hass, strategyConfig);
  return buildEnergyView(hass, strategyConfig);
}

defineViewStrategy('ll-strategy-dashboard-strategy-view-energy', generateEnergyView);
