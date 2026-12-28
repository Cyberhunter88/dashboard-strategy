// ====================================================================
// OVERVIEW — Header badges with live visibility conditions
// ====================================================================

import type { Simon42StrategyConfig } from '../../types/strategy';
import type { LovelaceBadgeConfig } from '../../types/lovelace';
import { shouldHideUnavailableEntities } from '../../utils/availability-utils';

/**
 * One badge per player with live conditions: the strategy only regenerates on
 * registry changes. Each badge also requires the earlier players to be quiet,
 * so at most one shows at a time.
 */
export function createNowPlayingBadges(playerIds: string[]): LovelaceBadgeConfig[] {
  return playerIds.map((entity, index) => ({
    type: 'entity',
    entity,
    icon: 'mdi:play-circle',
    color: 'green',
    // Players without a title fall back to their state.
    state_content: ['media_title'],
    tap_action: { action: 'more-info' },
    visibility: [
      { condition: 'state', entity, state: 'playing' },
      ...playerIds.slice(0, index).map((earlier) => ({ condition: 'state', entity: earlier, state_not: 'playing' })),
    ],
  }));
}

const COUNT_BADGE_TYPE = 'custom:dashboard-strategy-count-badge';

/** Unavailable devices; opens the maintenance view only if that view lists them. */
export function createUnavailableBadge(config: Simon42StrategyConfig): LovelaceBadgeConfig[] {
  if (config.show_unavailable_alert_badge !== true) return [];
  const listed = config.show_maintenance_view === true && !shouldHideUnavailableEntities(config);
  return [{ type: COUNT_BADGE_TYPE, count: 'unavailable', ...(listed ? { navigation_path: 'maintenance' } : {}) }];
}

/** Pending updates; prefers this dashboard's maintenance view, which lists them in context. */
export function createUpdatesBadge(config: Simon42StrategyConfig): LovelaceBadgeConfig[] {
  if (config.show_updates_badge !== true) return [];
  return [
    {
      type: COUNT_BADGE_TYPE,
      count: 'updates',
      navigation_path: config.show_maintenance_view === true ? 'maintenance' : '/config/updates',
    },
  ];
}

/** Time of the next sunset by day and of the next sunrise by night; live conditions show one of them. */
export function createSunBadges(): LovelaceBadgeConfig[] {
  const badge = { type: 'entity', entity: 'sun.sun', time_format: 'time', tap_action: { action: 'more-info' } };
  const above = 'above_horizon';
  return [
    {
      ...badge,
      icon: 'mdi:weather-sunset-down',
      state_content: ['next_setting'],
      color: 'amber',
      visibility: [{ condition: 'state', entity: 'sun.sun', state: above }],
    },
    {
      ...badge,
      icon: 'mdi:weather-sunset-up',
      state_content: ['next_rising'],
      color: 'indigo',
      visibility: [{ condition: 'state', entity: 'sun.sun', state_not: above }],
    },
  ];
}
