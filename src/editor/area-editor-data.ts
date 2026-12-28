// ====================================================================
// Editor data of one area — entity groups, badges and saved options
// ====================================================================

import type { HomeAssistant } from '../types/homeassistant';
import type { Simon42StrategyConfig } from '../types/strategy';
import {
  createRoomEntities,
  findUpsEntityGroups,
  getAreaBadgeCandidates,
  getAvailableBadgeEntities,
  getEditableAreaEntities,
} from '../utils/area-entity-utils';
import {
  getAdditionalBadgesForArea,
  getBadgeNamesConfig,
  getDefaultShowNameEntities,
  getEntityOrdersForArea,
  getHiddenEntitiesForArea,
} from './area-options-config';

export interface AreaEditorData {
  groupedEntities: Record<string, string[]>;
  hiddenEntities: Record<string, string[]>;
  entityOrders: Record<string, string[]>;
  badgeCandidates: string[];
  additionalBadges: string[];
  availableEntities: Array<{ entity_id: string; name: string }>;
  defaultShowNames: Set<string>;
  namesVisible: string[];
  namesHidden: string[];
}

/** Pass `groupedEntities` to keep already loaded groups and only re-read the options. */
export function loadAreaEditorData(
  areaId: string,
  hass: HomeAssistant,
  config: Simon42StrategyConfig,
  groupedEntities?: Record<string, string[]>
): AreaEditorData {
  const visibleEntities = getEditableAreaEntities(areaId, hass, config);
  const badgeCandidates = getAreaBadgeCandidates(visibleEntities, hass);
  const additionalBadges = getAdditionalBadgesForArea(areaId, config);
  return {
    groupedEntities:
      groupedEntities ??
      createRoomEntities(visibleEntities, hass, findUpsEntityGroups(visibleEntities, hass), { includeCameras: false }),
    hiddenEntities: getHiddenEntitiesForArea(areaId, config),
    entityOrders: getEntityOrdersForArea(areaId, config),
    badgeCandidates,
    additionalBadges,
    availableEntities: getAvailableBadgeEntities(visibleEntities, hass, [...badgeCandidates, ...additionalBadges]),
    defaultShowNames: getDefaultShowNameEntities(badgeCandidates, hass),
    ...getBadgeNamesConfig(areaId, config),
  };
}
