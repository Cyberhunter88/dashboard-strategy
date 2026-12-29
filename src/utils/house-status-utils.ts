// ====================================================================
// House status — activation and block order
// ====================================================================
// The house status block replaces clock, date, alarm, summaries and the
// person and power badges. Its cards are built in sections/HouseStatusSection.
// ====================================================================

import { DEFAULT_WEATHER_START_ORDER, type Simon42StrategyConfig, type WeatherStartKey } from '../types/strategy';

export type HouseStatusConfig = Pick<
  Simon42StrategyConfig,
  'show_house_status' | 'weather_start_layout_items' | 'weather_start_blocks_config'
>;

function hasOwnYaml(config: HouseStatusConfig, key: 'clock' | 'summaries'): boolean {
  const items = config.weather_start_layout_items;
  const yaml = items?.length
    ? items.find((item) => item.type === key)?.parsed_config
    : config.weather_start_blocks_config?.[key]?.parsed_config;
  return Array.isArray(yaml) ? yaml.length > 0 : !!yaml;
}

/** The card takes the clock's place; hand-written YAML for the clock block wins. */
export function usesHouseStatus(config: HouseStatusConfig): boolean {
  return config.show_house_status === true && !hasOwnYaml(config, 'clock');
}

/** Summaries sit below the card, unless a free layout left them out or they have their own YAML. */
export function houseStatusShowsSummaries(config: HouseStatusConfig): boolean {
  if (!usesHouseStatus(config) || hasOwnYaml(config, 'summaries')) return false;
  const items = config.weather_start_layout_items;
  return !items?.length || items.some((item) => item.type === 'summaries');
}

/** Block order without a saved one: house status first, with the weather right below. */
export function getDefaultWeatherStartOrder(config: HouseStatusConfig): WeatherStartKey[] {
  if (!usesHouseStatus(config)) return [...DEFAULT_WEATHER_START_ORDER];
  const lead: WeatherStartKey[] = ['alerts', 'clock', 'summaries', 'weather_current'];
  return [...lead, ...DEFAULT_WEATHER_START_ORDER.filter((key) => !lead.includes(key))];
}

/** Saved or default order. Alerts belong on top, also in an order saved before they existed. */
export function getWeatherStartOrder(
  config: HouseStatusConfig & Pick<Simon42StrategyConfig, 'weather_start_order' | 'show_alerts_section'>
): WeatherStartKey[] {
  const saved = config.weather_start_order;
  if (!saved) return getDefaultWeatherStartOrder(config);
  return config.show_alerts_section !== true || saved.includes('alerts') ? saved : ['alerts', ...saved];
}
