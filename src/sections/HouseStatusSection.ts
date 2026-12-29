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

function summaryTiles(config: Simon42StrategyConfig): LovelaceCardConfig[] {
  const cards = createSummaryCards(config, true);
  const isSecurity = (card: LovelaceCardConfig) => card.summary_type === 'security';
  return inPairs([...cards.filter(isSecurity), ...cards.filter((card) => !isSecurity(card))], 'first');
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
  const alarm = config.alarm_entity && hass.states[config.alarm_entity] ? [statusTile(config.alarm_entity)] : [];
  const locks = collectSecurityEntities(hass, config).locks.map(statusTile);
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
        ...(weatherEntity && config.show_weather !== false ? { weather_entity: weatherEntity } : {}),
        ...(config.show_person_badges !== false && persons.length > 0 ? { person_entities: persons } : {}),
        ...(config.power_badge_entity ? { power_entity: config.power_badge_entity } : {}),
        ...countChips(hass, config),
        grid_options: { columns: 'full', rows: 'auto' },
      },
      ...inPairs([...withBlockUsers(alarm, config, 'alarm'), ...locks], 'last'),
      ...(houseStatusShowsSummaries(config) ? withBlockUsers(summaryTiles(config), config, 'summaries') : []),
    ],
  };
}
