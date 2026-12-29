// ====================================================================
// House status — one card instead of clock, date, alarm, person and power badges
// ====================================================================

import { collectSummaryEntities } from '../cards/summary/summary-data';
import type { HomeAssistant } from '../types/homeassistant';
import type { LovelaceSectionConfig } from '../types/lovelace';
import { DEFAULT_WEATHER_START_ORDER, type Simon42StrategyConfig, type WeatherStartKey } from '../types/strategy';
import { localize } from './localize';
import { collectSecurityEntities } from './security-utils';
import { isUtilityViewEnabled } from './summary-view-utils';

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

/** Live chips; windows and lights are left out while their summary tile shows the same number. */
function statusEntities(hass: HomeAssistant, config: Simon42StrategyConfig): Record<string, unknown> {
  const windows =
    config.show_windows_summary === true ? [] : collectSummaryEntities(hass, { summary_type: 'windows' }, undefined);
  const lights =
    config.show_light_summary !== false ? [] : collectSummaryEntities(hass, { summary_type: 'lights' }, undefined);
  const { locks } = collectSecurityEntities(hass, config);
  return {
    ...(windows.length > 0 ? { window_entities: windows } : {}),
    ...(locks.length > 0 ? { lock_entities: locks } : {}),
    ...(config.alarm_entity ? { alarm_entity: config.alarm_entity } : {}),
    ...(lights.length > 0 ? { light_entities: lights } : {}),
    ...(isUtilityViewEnabled(config, 'security') ? { security_path: 'security' } : {}),
    ...(isUtilityViewEnabled(config, 'lights') ? { lights_path: 'lights' } : {}),
    ...(config.hide_unavailable_entities === true ? { hide_unavailable_entities: true } : {}),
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
        ...(weatherEntity && config.show_weather !== false ? { weather_entity: weatherEntity } : {}),
        ...(config.show_person_badges !== false && persons.length > 0 ? { person_entities: persons } : {}),
        ...(config.power_badge_entity ? { power_entity: config.power_badge_entity } : {}),
        ...statusEntities(hass, config),
        grid_options: { columns: 'full', rows: 'auto' },
      },
    ],
  };
}
