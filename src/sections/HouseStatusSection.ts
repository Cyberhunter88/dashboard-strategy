// ====================================================================
// House Status Section — status card, alarm and locks, summaries
// ====================================================================

import { collectSummaryEntities } from '../cards/summary/summary-data';
import type { HomeAssistant } from '../types/homeassistant';
import type { LovelaceCardConfig, LovelaceSectionConfig } from '../types/lovelace';
import type { Simon42StrategyConfig } from '../types/strategy';
import { houseStatusShowsSummaries } from '../utils/house-status-utils';
import { localize } from '../utils/localize';
import { collectSecurityEntities } from '../utils/security-utils';
import { sortByStatusTileOrder } from '../utils/status-tiles';
import { isUtilityViewEnabled } from '../utils/summary-view-utils';
import { getSectionVisibleUsers, userVisibilityConditions } from '../utils/view-visibility';
import { createSummaryCards } from './OverviewSection';

/** Two tiles per row; a leftover tile takes the full width. */
function inPairs(cards: LovelaceCardConfig[], leftover: 'first' | 'last'): LovelaceCardConfig[] {
  const single = cards.length % 2 === 0 ? -1 : leftover === 'first' ? 0 : cards.length - 1;
  return cards.map((card, index) => ({ ...card, grid_options: { columns: index === single ? 'full' : 6, rows: 1 } }));
}

/** Keeps the per-user rule of a block whose cards moved into this section. */
function withBlockUsers(
  cards: LovelaceCardConfig[],
  config: Simon42StrategyConfig,
  key: 'alarm' | 'summaries'
): LovelaceCardConfig[] {
  const users = userVisibilityConditions(getSectionVisibleUsers(config, key));
  if (!users) return cards;
  return cards.map((card) => ({ ...card, visibility: [...(card.visibility ?? []), ...users] }));
}

/** Read-only native tiles: tapping opens the details, so nothing is unlocked by accident. */
function statusTile(entity: string): LovelaceCardConfig {
  return { type: 'tile', entity, vertical: false, icon_tap_action: { action: 'more-info' } };
}

/** Entities the house status shows as tiles; the favorites do not repeat them. */
export function getHouseStatusEntities(
  hass: HomeAssistant,
  config: Simon42StrategyConfig
): { alarm: string[]; locks: string[]; extra: string[] } {
  const alarmId = config.show_alarm_tile === false ? undefined : config.alarm_entity;
  const alarm = alarmId && hass.states[alarmId] ? [alarmId] : [];
  const locks = config.show_lock_tiles === false ? [] : collectSecurityEntities(hass, config).locks;
  const shown = new Set([...alarm, ...locks]);
  const extra = [...new Set(config.status_tile_entities)].filter((id) => hass.states[id] && !shown.has(id));
  return { alarm, locks, extra };
}

function statusTiles(hass: HomeAssistant, config: Simon42StrategyConfig): LovelaceCardConfig[] {
  const entities = getHouseStatusEntities(hass, config);
  const alarm = withBlockUsers(entities.alarm.map(statusTile), config, 'alarm');
  const locks = entities.locks.map(statusTile);
  const extra = entities.extra.map(statusTile);
  // The security tile does not count again what has its own tile next to it.
  const listed = [...entities.locks, ...entities.extra];
  const withoutListed = (card: LovelaceCardConfig): LovelaceCardConfig =>
    card.summary_type === 'security' && listed.length > 0 ? { ...card, listed_entities: listed } : card;
  const summaries = houseStatusShowsSummaries(config)
    ? withBlockUsers(createSummaryCards(config, true).map(withoutListed), config, 'summaries')
    : [];
  const isSecurity = (card: LovelaceCardConfig) => card.summary_type === 'security';

  if (config.status_tile_order?.length) {
    const keyOf = (card: LovelaceCardConfig): string => {
      if (card.summary_type) return String(card.summary_type);
      const entity = String(card.entity);
      if (entities.extra.includes(entity)) return entity;
      return entities.locks.includes(entity) ? 'locks' : 'alarm';
    };
    return inPairs(sortByStatusTileOrder([...alarm, ...locks, ...summaries, ...extra], keyOf, config), 'last');
  }
  return [
    ...inPairs([...alarm, ...locks], 'last'),
    ...inPairs([...summaries.filter(isSecurity), ...summaries.filter((card) => !isSecurity(card))], 'first'),
    ...inPairs(extra, 'last'),
  ];
}

/** Chips for open windows and lights, unless a summary tile already covers them. */
function countChips(hass: HomeAssistant, config: Simon42StrategyConfig): Record<string, unknown> {
  const covered = config.show_windows_summary === true || config.show_security_summary !== false;
  const windows = covered ? [] : collectSummaryEntities(hass, { summary_type: 'windows' }, undefined);
  const lights =
    config.show_light_summary !== false ? [] : collectSummaryEntities(hass, { summary_type: 'lights' }, undefined);
  return {
    ...(windows.length > 0 ? { window_entities: windows } : {}),
    ...(lights.length > 0 ? { light_entities: lights } : {}),
    ...(isUtilityViewEnabled(config, 'security') ? { security_path: 'security' } : {}),
    ...(isUtilityViewEnabled(config, 'lights') ? { lights_path: 'lights' } : {}),
  };
}

export function createHouseStatusSection(
  hass: HomeAssistant,
  config: Simon42StrategyConfig,
  weatherEntity: string | null,
  persons: string[]
): LovelaceSectionConfig {
  return {
    type: 'grid',
    cards: [
      {
        type: 'heading',
        heading: localize('sections.house_status'),
        heading_style: 'title',
        icon: 'mdi:home-account',
      },
      {
        type: 'custom:dashboard-strategy-house-status-card',
        ...(weatherEntity && config.show_house_status_weather !== false ? { weather_entity: weatherEntity } : {}),
        ...(config.show_person_badges !== false && persons.length > 0 ? { person_entities: persons } : {}),
        ...(config.power_badge_entity ? { power_entity: config.power_badge_entity } : {}),
        ...countChips(hass, config),
        grid_options: { columns: 'full', rows: 'auto' },
      },
      ...statusTiles(hass, config),
    ],
  };
}
