// ====================================================================
// VIEW STRATEGY — ROOM (Room detail with sensor badges + cameras)
// ====================================================================
// Collects the entities of one area; the header badges and the sections
// are built in ./room.
// ====================================================================

import type { HomeAssistant } from '../types/homeassistant';
import type { LovelaceSectionConfig, LovelaceViewConfig } from '../types/lovelace';
import type { AreaRegistryEntry } from '../types/registries';
import type { AreaCustomCard, GroupOptions, RoomEntities, Simon42StrategyConfig } from '../types/strategy';
import { createRoomEntities, findUpsEntityGroups, getVisibleAreaEntities } from '../utils/area-entity-utils';
import { debugLog, timeEnd, timeStart } from '../utils/debug';
import { mergeStacksOrder } from '../utils/name-utils';
import { createSectionsView } from '../utils/view-builder';
import { createRoomHeaderBadges } from './room/room-badges';
import { buildAreaCustomCardSection } from './room/room-custom-cards';
import { createRoomStacks } from './room/room-sections';

export { buildAreaCameraStreamCards, buildWebrtcCameraCard, buildWebrtcHdButton } from './room/room-camera-cards';

interface RoomViewStrategyConfig {
  area: AreaRegistryEntry;
  dashboardConfig?: Simon42StrategyConfig;
  groups_options?: Record<string, GroupOptions>;
  custom_cards?: AreaCustomCard[];
}

/** Apply the hidden list and the saved order of one entity group. */
function applyGroupOptions(entityIds: string[], options: GroupOptions | undefined): string[] {
  if (!options) return entityIds;
  const hidden = new Set<string>(options.hidden ?? []);
  const visible = entityIds.filter((entityId) => !hidden.has(entityId));
  const order = new Map<string, number>((options.order ?? []).map((id, index) => [id, index]));
  if (order.size > 0) visible.sort((a, b) => (order.get(a) ?? 9999) - (order.get(b) ?? 9999));
  return visible;
}

class Simon42ViewRoomStrategy extends HTMLElement {
  static async generate(config: RoomViewStrategyConfig, hass: HomeAssistant): Promise<LovelaceViewConfig> {
    const { area } = config;
    debugLog(`room-generate-${area.area_id}: called at ${performance.now().toFixed(1)}ms after page load`);
    timeStart(`room-generate-${area.area_id}`);
    const dashboardConfig: Simon42StrategyConfig = config.dashboardConfig || {};
    const groupsOptions: Record<string, GroupOptions> = config.groups_options || {};
    const customCards: AreaCustomCard[] = config.custom_cards || [];

    // Pre-filtered visible entities from the Registry
    // (no hidden, no_dboard, config/diagnostic, config-hidden).
    const visibleEntities = getVisibleAreaEntities(area.area_id, hass, dashboardConfig);
    const upsGroups = dashboardConfig.show_ups_in_rooms !== false ? findUpsEntityGroups(visibleEntities, hass) : [];
    const entities: RoomEntities = createRoomEntities(visibleEntities, hass, upsGroups, {
      includeAutomations: !!dashboardConfig.show_automations_in_rooms,
      includeLocks: !!dashboardConfig.show_locks_in_rooms,
      includeScripts: !!dashboardConfig.show_scripts_in_rooms,
      includeCameras: dashboardConfig.show_cameras_in_rooms !== false,
    });
    for (const key of Object.keys(entities) as (keyof RoomEntities)[]) {
      entities[key] = applyGroupOptions(entities[key], groupsOptions[key]);
    }

    const usedByUps = new Set(upsGroups.flatMap(({ batteryId, sensorIds }) => [batteryId, ...sensorIds]));
    const badges = createRoomHeaderBadges(hass, area, dashboardConfig, groupsOptions, visibleEntities, usedByUps);

    // Custom cards at the top come first, then the automatic stacks in the
    // configured order (areas_options.<area>.stacks_order), then the rest.
    const stacks = createRoomStacks({ hass, area, config: dashboardConfig, groupsOptions, entities }, upsGroups);
    const stacksOrder = mergeStacksOrder(dashboardConfig.areas_options?.[area.area_id]?.stacks_order);
    const sections: LovelaceSectionConfig[] = [
      ...buildAreaCustomCardSection(customCards, hass, 'top'),
      ...stacksOrder.flatMap((key) => stacks.get(key) ?? []),
      ...buildAreaCustomCardSection(customCards, hass, 'bottom'),
    ];

    debugLog(
      `Room ${area.area_id}: ${visibleEntities.length} visible entities, ${sections.length} sections, ${badges.length} badges`
    );
    timeEnd(`room-generate-${area.area_id}`);
    return createSectionsView(sections, dashboardConfig, {
      header: { badges_position: 'bottom' },
      badges,
    });
  }
}

customElements.define('ll-strategy-dashboard-strategy-view-room', Simon42ViewRoomStrategy);
