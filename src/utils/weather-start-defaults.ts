import type { Simon42StrategyConfig, WeatherStartKey, WeatherStartLayoutItem } from '../types/strategy';
import { usesHouseStatus, type HouseStatusConfig } from './house-status-utils';

type OptionalBlockConfig = Pick<
  Simon42StrategyConfig,
  | 'quick_action_entities'
  | 'show_media_section'
  | 'show_timers_section'
  | 'show_activity_section'
  | 'show_waste_section'
  | 'show_alerts_section'
  | 'show_weather'
  | 'show_sun_tiles'
> &
  HouseStatusConfig;

/**
 * Overview blocks added after free layouts existed. A saved layout cannot
 * contain them yet, so an enabled block is appended once until the user
 * places it. Older blocks are left alone: removing them was a user choice.
 */
const LATE_OPTIONAL_BLOCKS: readonly { key: WeatherStartKey; enabled: (config: OptionalBlockConfig) => boolean }[] = [
  { key: 'quick_actions', enabled: (config) => (config.quick_action_entities ?? []).length > 0 },
  { key: 'media', enabled: (config) => config.show_media_section === true },
  { key: 'activity', enabled: (config) => config.show_activity_section === true },
  { key: 'timers', enabled: (config) => config.show_timers_section === true },
  { key: 'waste', enabled: (config) => config.show_waste_section === true },
  // Without the weather this block only holds the sunrise and sunset.
  { key: 'weather_current', enabled: showsOnlySunTiles },
];

export function withEnabledOptionalBlocks(
  items: WeatherStartLayoutItem[],
  config: OptionalBlockConfig
): WeatherStartLayoutItem[] {
  const present = new Set(items.map((item) => item.type));
  const missing = LATE_OPTIONAL_BLOCKS.filter(({ key, enabled }) => !present.has(key) && enabled(config));
  // Alerts are only useful where they are seen first.
  const alerts: WeatherStartLayoutItem[] =
    config.show_alerts_section === true && !present.has('alerts') ? [{ id: 'alerts', type: 'alerts' }] : [];
  // A saved layout without the clock still gets the house status card, first.
  const houseStatus: WeatherStartLayoutItem[] =
    usesHouseStatus(config) && !present.has('clock') ? [{ id: 'clock', type: 'clock' }] : [];
  if (missing.length === 0 && alerts.length === 0 && houseStatus.length === 0) return items;
  return [...alerts, ...houseStatus, ...items, ...missing.map(({ key }) => ({ id: key, type: key }))];
}

/** True when the overview has no user-authored order or free-layout items. */
export function usesDefaultWeatherStartLayout(
  config: Pick<Simon42StrategyConfig, 'weather_start_order' | 'weather_start_layout_items'>
): boolean {
  return !config.weather_start_order?.length && !config.weather_start_layout_items?.length;
}

type WeatherModeConfig = HouseStatusConfig &
  Pick<Simon42StrategyConfig, 'weather_start_order' | 'weather_start_weather_mode'>;

/** Compact for the generated default layout and below the house status card. */
export function getDefaultWeatherMode(config: WeatherModeConfig): 'full' | 'compact_hourly' {
  return usesDefaultWeatherStartLayout(config) || usesHouseStatus(config) ? 'compact_hourly' : 'full';
}

/** An explicit weather setting wins. */
export function getWeatherStartWeatherMode(config: WeatherModeConfig): 'full' | 'compact_hourly' {
  return config.weather_start_weather_mode ?? getDefaultWeatherMode(config);
}

type SunTilesConfig = WeatherModeConfig & Pick<Simon42StrategyConfig, 'show_weather' | 'show_sun_tiles'>;

/** By default sunrise and sunset belong to the compact weather of the house status; the option decides otherwise. */
export function showsSunTiles(config: SunTilesConfig, hasWeather = true): boolean {
  return (
    config.show_sun_tiles ??
    (hasWeather &&
      config.show_weather !== false &&
      usesHouseStatus(config) &&
      getWeatherStartWeatherMode(config) === 'compact_hourly')
  );
}

/** The weather is off, but sunrise and sunset stay. */
export function showsOnlySunTiles(config: Pick<Simon42StrategyConfig, 'show_weather' | 'show_sun_tiles'>): boolean {
  return config.show_weather === false && config.show_sun_tiles === true;
}
