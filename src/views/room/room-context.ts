// ====================================================================
// ROOM VIEW — Shared data and helpers of the section builders
// ====================================================================

import type { HomeAssistant } from '../../types/homeassistant';
import type { LovelaceCardConfig, LovelaceSectionConfig } from '../../types/lovelace';
import type { AreaRegistryEntry } from '../../types/registries';
import type { GroupOptions, RoomEntities, Simon42StrategyConfig } from '../../types/strategy';
import { stripAreaName } from '../../utils/name-utils';
import { buildAdaptiveTileCardConfig, type AdaptiveTileCardOptions } from '../../utils/tile-card-utils';

export interface RoomContext {
  hass: HomeAssistant;
  area: AreaRegistryEntry;
  config: Simon42StrategyConfig;
  groupsOptions: Record<string, GroupOptions>;
  /** Visible entities per group, already filtered and ordered by `groups_options`. */
  entities: RoomEntities;
}

/** Horizontal tile named without the room name. */
export function roomTile(
  { hass, area }: RoomContext,
  entityId: string,
  options: AdaptiveTileCardOptions = {}
): LovelaceCardConfig {
  return buildAdaptiveTileCardConfig(hass, entityId, {
    name: stripAreaName(entityId, area, hass),
    vertical: false,
    ...options,
  });
}

export function roomTiles(
  room: RoomContext,
  entityIds: readonly string[],
  options?: AdaptiveTileCardOptions
): LovelaceCardConfig[] {
  return entityIds.map((entityId) => roomTile(room, entityId, options));
}

/** Titled grid section; null without cards, so empty groups never render a heading. */
export function roomSection(heading: string, icon: string, cards: LovelaceCardConfig[]): LovelaceSectionConfig | null {
  if (cards.length === 0) return null;
  return { type: 'grid', cards: [{ type: 'heading', heading, heading_style: 'title', icon }, ...cards] };
}
