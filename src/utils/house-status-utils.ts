// ====================================================================
// House status — one card instead of clock, date, person and power badges
// ====================================================================

import type { LovelaceSectionConfig } from '../types/lovelace';
import { DEFAULT_WEATHER_START_ORDER, type Simon42StrategyConfig, type WeatherStartKey } from '../types/strategy';
import { localize } from './localize';

type HouseStatusConfig = Pick<
  Simon42StrategyConfig,
  'show_house_status' | 'weather_start_layout_items' | 'weather_start_blocks_config'
>;

/** The card takes the clock's place; hand-written YAML for the clock block wins. */
export function usesHouseStatus(config: HouseStatusConfig): boolean {
  if (config.show_house_status !== true) return false;
  const items = config.weather_start_layout_items;
  const override = items?.length
    ? items.find((item) => item.type === 'clock')?.parsed_config
    : config.weather_start_blocks_config?.clock?.parsed_config;
  return !(Array.isArray(override) ? override.length > 0 : override);
}

/** Block order without a saved one: the house status card leads the overview. */
export function getDefaultWeatherStartOrder(config: HouseStatusConfig): WeatherStartKey[] {
  if (!usesHouseStatus(config)) return [...DEFAULT_WEATHER_START_ORDER];
  return ['clock', ...DEFAULT_WEATHER_START_ORDER.filter((key) => key !== 'clock')];
}

export function createHouseStatusSection(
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
        ...(weatherEntity && config.show_weather !== false ? { weather_entity: weatherEntity } : {}),
        ...(config.show_person_badges !== false && persons.length > 0 ? { person_entities: persons } : {}),
        ...(config.power_badge_entity ? { power_entity: config.power_badge_entity } : {}),
        grid_options: { columns: 'full', rows: 'auto' },
      },
    ],
  };
}
