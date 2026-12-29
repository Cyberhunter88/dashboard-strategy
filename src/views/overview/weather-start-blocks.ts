// ====================================================================
// OVERVIEW — Clock, date and weather blocks
// ====================================================================

import type { HomeAssistant } from '../../types/homeassistant';
import type { Simon42StrategyConfig, WeatherStartKey, WeatherStartBlockConfig } from '../../types/strategy';
import type { LovelaceSectionConfig, LovelaceCardConfig } from '../../types/lovelace';
import { localize } from '../../utils/localize';
import { haVersionAtLeast } from '../../utils/ha-version';
import { isDashboardLabelExcluded } from '../../utils/entity-exclusion';
import { usesHouseStatus } from '../../utils/house-status-utils';
import { toCards } from '../../utils/own-content';
import { getWeatherStartWeatherMode, showsSunTiles } from '../../utils/weather-start-defaults';

export function createLargeTimeCard(compact = false): LovelaceCardConfig {
  // Native clock card — DOMPurify strips style in markdown cards in recent HA versions.
  return {
    type: 'clock',
    clock_style: 'digital',
    clock_size: compact ? 'small' : 'large',
    show_seconds: false,
    no_background: false,
    face_style: 'markers',
    grid_options: {
      columns: 'full',
      rows: compact ? 1 : 2,
    },
  };
}

export function createLargeDateCard(
  hass: HomeAssistant,
  config: Simon42StrategyConfig,
  compact = false
): LovelaceCardConfig {
  if (config.weather_start_date_card === 'markdown') {
    return {
      type: 'markdown',
      content: `${compact ? '####' : '#'} {{ now().strftime('%d.%m.%Y') }}`,
      text_only: true,
      grid_options: { columns: 'full', rows: 1 },
    };
  }
  // Native date card with locale-aware presets; older versions fall back to button-card.
  if (config.weather_start_date_card !== 'button-card' && haVersionAtLeast(hass, 2026, 12)) {
    return {
      type: 'date',
      date_format: 'medium',
      date_size: compact ? 'small' : 'medium',
      grid_options: { columns: 'full', rows: compact ? 1 : 2 },
    };
  }
  // custom:button-card injects CSS into its own shadow DOM, bypassing DOMPurify.
  // Uses HA CSS variables so the card background matches the native clock card style.
  return {
    type: 'custom:button-card',
    name: `[[[
  const d = new Date();
  return d.toLocaleDateString(navigator.language, { day: '2-digit', month: '2-digit', year: 'numeric' });
]]]`,
    show_icon: false,
    show_state: false,
    show_name: true,
    tap_action: { action: 'none' },
    hold_action: { action: 'none' },
    double_tap_action: { action: 'none' },
    grid_options: {
      columns: 'full',
      rows: 1,
    },
    styles: {
      card: [
        { background: 'var(--ha-card-background, var(--card-background-color, white))' },
        { 'border-radius': 'var(--ha-card-border-radius, 12px)' },
        { 'box-shadow': 'var(--ha-card-box-shadow, none)' },
        { border: 'var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, transparent)' },
        { height: '100%' },
        { 'min-height': compact ? '40px' : '56px' },
        { display: 'flex' },
        { 'align-items': 'center' },
        { 'justify-content': 'center' },
        { padding: '0' },
      ],
      grid: [{ height: '100%' }, { display: 'flex' }, { 'align-items': 'center' }, { 'justify-content': 'center' }],
      name: [
        { 'font-size': compact ? '20px' : '32px' },
        { 'font-weight': '600' },
        { 'line-height': '1' },
        { color: 'var(--primary-text-color)' },
        { 'text-align': 'center' },
        { width: '100%' },
        { 'white-space': 'nowrap' },
      ],
    },
  };
}

/** Weather below the house status card, which already shows the current conditions. */
function createHouseStatusWeatherSection(weatherEntity: string, config: Simon42StrategyConfig): LovelaceSectionConfig {
  const forecast = { forecast_type: 'hourly', hours_to_show: 24, show_labels: true } as const;
  return {
    type: 'grid',
    cards: [
      {
        type: 'heading',
        heading: localize('sections.weather'),
        heading_style: 'title',
        icon: 'mdi:weather-partly-cloudy',
      },
      {
        type: 'tile',
        entity: weatherEntity,
        name: localize('house_status.next_24_hours'),
        // The house status card above usually shows the condition and the temperature already.
        state_content: [
          ...(config.show_house_status_weather === false ? ['state', 'temperature'] : []),
          'wind_speed',
          'humidity',
        ],
        vertical: false,
        features: [
          { type: 'temperature-forecast', ...forecast },
          { type: 'precipitation-forecast', ...forecast },
        ],
        grid_options: { columns: 'full', rows: 'auto' },
      },
    ],
  };
}

function createCompactWeatherSection(weatherEntity: string): LovelaceSectionConfig {
  return {
    type: 'grid',
    cards: [
      {
        type: 'heading',
        heading: localize('sections.weather'),
        heading_style: 'title',
        icon: 'mdi:weather-partly-cloudy',
      },
      {
        type: 'tile',
        entity: weatherEntity,
        vertical: false,
        features: [{ type: 'temperature-forecast', forecast_type: 'hourly', hours_to_show: 6, show_labels: true }],
        grid_options: { columns: 'full', rows: 'auto' },
      },
    ],
  };
}

const WEATHER_BLOCKS = {
  weather_current: {
    heading: 'sections.weather',
    icon: 'mdi:weather-partly-cloudy',
    card: { show_current: true, show_forecast: false },
  },
  weather_hourly: {
    heading: 'sections.weather_today',
    icon: 'mdi:clock-outline',
    card: { forecast_type: 'hourly', show_current: false, show_forecast: true },
  },
  weather_daily: {
    heading: 'sections.weather_next_days',
    icon: 'mdi:calendar-outline',
    card: { forecast_type: 'daily', show_current: false, show_forecast: true },
  },
} as const;

function createSunTiles(hass: HomeAssistant): LovelaceCardConfig[] {
  if (!hass.states['sun.sun'] || isDashboardLabelExcluded(hass, 'sun.sun')) return [];
  const tile = (labelKey: string, icon: string, color: string, content: string): LovelaceCardConfig => ({
    type: 'tile',
    entity: 'sun.sun',
    name: localize(labelKey),
    icon,
    color,
    state_content: [content],
    vertical: false,
    grid_options: { columns: 6, rows: 1 },
  });
  return [
    tile('house_status.sunrise', 'mdi:weather-sunset-up', 'amber', 'next_rising'),
    tile('house_status.sunset', 'mdi:weather-sunset-down', 'deep-orange', 'next_setting'),
  ];
}

/** One weather block, shared by the generated order and the free layout. The first one carries the sun tiles. */
export function createWeatherBlock(
  key: keyof typeof WEATHER_BLOCKS,
  weatherEntity: string | null,
  config: Simon42StrategyConfig,
  hass: HomeAssistant
): LovelaceSectionConfig | null {
  const weather = createWeatherOnlyBlock(key, weatherEntity, config);
  const sun = key === 'weather_current' && showsSunTiles(config, !!weatherEntity) ? createSunTiles(hass) : [];
  if (sun.length === 0) return weather;
  if (weather) return { ...weather, cards: [...(weather.cards ?? []), ...sun] };
  const heading = { type: 'heading', heading: localize('sections.sun'), heading_style: 'title' as const };
  return { type: 'grid', cards: [{ ...heading, icon: 'mdi:weather-sunset' }, ...sun] };
}

function createWeatherOnlyBlock(
  key: keyof typeof WEATHER_BLOCKS,
  weatherEntity: string | null,
  config: Simon42StrategyConfig
): LovelaceSectionConfig | null {
  if (!weatherEntity || config.show_weather === false) return null;
  if (getWeatherStartWeatherMode(config) === 'compact_hourly') {
    // The compact tile already contains the hourly forecast.
    if (key === 'weather_current') {
      return usesHouseStatus(config)
        ? createHouseStatusWeatherSection(weatherEntity, config)
        : createCompactWeatherSection(weatherEntity);
    }
    if (key === 'weather_hourly') return null;
  }
  const { heading, icon, card } = WEATHER_BLOCKS[key];
  return {
    type: 'grid',
    cards: [
      { type: 'heading', heading: localize(heading), heading_style: 'title', icon },
      { type: 'weather-forecast', entity: weatherEntity, ...card, grid_options: { columns: 'full' } },
    ],
  };
}

export function withBlockOverride(
  key: WeatherStartKey,
  defaultSection: LovelaceSectionConfig | null,
  blocksConfig: Partial<Record<WeatherStartKey, WeatherStartBlockConfig>>
): LovelaceSectionConfig | null {
  const cards = toCards(blocksConfig[key]?.parsed_config);
  return cards.length > 0 ? { type: 'grid', cards } : defaultSection;
}

const WEATHER_START_INFO_BLOCKS = new Set<WeatherStartKey>([
  'clock',
  'date',
  'summaries',
  'weather_current',
  'weather_hourly',
  'weather_daily',
]);

export function shouldStackWeatherStartBlock(key: WeatherStartKey, previousKey: WeatherStartKey | null): boolean {
  return previousKey !== null && WEATHER_START_INFO_BLOCKS.has(previousKey) && WEATHER_START_INFO_BLOCKS.has(key);
}

export function appendWeatherStartBlock(
  sections: LovelaceSectionConfig[],
  block: LovelaceSectionConfig | LovelaceSectionConfig[],
  stackWithPrevious: boolean
): void {
  if (Array.isArray(block)) {
    sections.push(...block);
    return;
  }

  const lastSection = sections[sections.length - 1];
  // Joining a conditional section would hide this block together with it.
  if (stackWithPrevious && lastSection?.cards && !lastSection.visibility && block.cards) {
    sections[sections.length - 1] = { ...lastSection, cards: [...lastSection.cards, ...block.cards] };
    return;
  }

  sections.push(block);
}
