// ====================================================================
// Maintenance — every pending update
// ====================================================================
// The strategy only regenerates on registry changes, so "is pending" must
// not be decided here. Every update entity gets a tile with a live
// Lovelace visibility condition; the section hides while all is current.
// ====================================================================

import type { HomeAssistant } from '../types/homeassistant';
import type { LovelaceCardConfig, LovelaceCondition, LovelaceSectionConfig } from '../types/lovelace';
import { localize } from '../utils/localize';
import { buildUpdateTile, collectUpdateIds } from '../utils/maintenance-utils';

function pendingCondition(entityId: string): LovelaceCondition {
  return { condition: 'state', entity: entityId, state: 'on' };
}

export function createMaintenanceSection(
  hass: HomeAssistant,
  enabled: boolean,
  hideHeading = false
): LovelaceSectionConfig | null {
  if (!enabled) return null;

  const updateIds = collectUpdateIds().filter((id) => hass.states[id] !== undefined);
  if (updateIds.length === 0) return null;

  const cards: LovelaceCardConfig[] = [];
  if (!hideHeading) {
    cards.push({
      type: 'heading',
      heading_style: 'title',
      heading: localize('sections.maintenance'),
      icon: 'mdi:update',
    });
  }
  for (const entityId of updateIds) {
    cards.push({ ...buildUpdateTile(entityId), visibility: [pendingCondition(entityId)] });
  }

  return {
    type: 'grid',
    cards,
    visibility:
      updateIds.length === 1
        ? [pendingCondition(updateIds[0])]
        : [{ condition: 'or', conditions: updateIds.map(pendingCondition) }],
  };
}
