import type { WeatherStartKey } from '../types/strategy';
import { localize } from '../utils/localize';
import type { PanelMeta } from './panels/panel-shell';

export type EditorPanelKey =
  | 'header'
  | 'summaries'
  | 'overviewSections'
  | 'favorites'
  | 'sectionOrder'
  | 'areas'
  | 'areaCards'
  | 'areaOptions'
  | 'roomPins'
  | 'navigation'
  | 'lightsPage'
  | 'coversPage'
  | 'securityPage'
  | 'climatePage'
  | 'batteryPage'
  | 'design'
  | 'visibility'
  | 'customContent'
  | 'diagnostics';

export type EditorGroupKey = 'start' | 'rooms' | 'pages' | 'general';

/** Editor tabs: every panel appears in exactly one group, in this order. */
export const EDITOR_NAV_GROUPS: readonly {
  key: EditorGroupKey;
  icon: string;
  panels: readonly EditorPanelKey[];
}[] = [
  {
    key: 'start',
    icon: 'mdi:home-outline',
    panels: ['header', 'summaries', 'overviewSections', 'favorites', 'sectionOrder'],
  },
  { key: 'rooms', icon: 'mdi:floor-plan', panels: ['areas', 'areaCards', 'areaOptions', 'roomPins'] },
  {
    key: 'pages',
    icon: 'mdi:tab',
    panels: ['navigation', 'lightsPage', 'coversPage', 'securityPage', 'climatePage', 'batteryPage'],
  },
  { key: 'general', icon: 'mdi:cog-outline', panels: ['design', 'visibility', 'customContent', 'diagnostics'] },
];

const PANEL_ICONS: Record<EditorPanelKey, string> = {
  header: 'mdi:home-account',
  summaries: 'mdi:counter',
  overviewSections: 'mdi:view-grid-outline',
  favorites: 'mdi:star-outline',
  sectionOrder: 'mdi:sort',
  areas: 'mdi:home-edit-outline',
  areaCards: 'mdi:card-outline',
  areaOptions: 'mdi:door-open',
  roomPins: 'mdi:pin-outline',
  navigation: 'mdi:tab',
  lightsPage: 'mdi:lightbulb-group-outline',
  coversPage: 'mdi:window-shutter',
  securityPage: 'mdi:shield-home-outline',
  climatePage: 'mdi:thermometer',
  batteryPage: 'mdi:battery-heart-outline',
  design: 'mdi:palette-outline',
  visibility: 'mdi:eye-outline',
  customContent: 'mdi:view-grid-plus-outline',
  diagnostics: 'mdi:clipboard-check-outline',
};

export function editorPanelMeta(key: EditorPanelKey): PanelMeta {
  return {
    key,
    icon: PANEL_ICONS[key],
    label: localize(`editor.panel_${key}`),
    description: localize(`editor.panel_desc_${key}`),
  };
}

export function editorGroupOf(panel: EditorPanelKey): EditorGroupKey {
  return EDITOR_NAV_GROUPS.find((group) => group.panels.includes(panel))!.key;
}

export const WEATHER_START_BLOCK_META: Readonly<Record<WeatherStartKey, { icon: string; labelKey: string }>> = {
  alerts: { icon: 'mdi:bell-alert-outline', labelKey: 'weather_start_blocks.alerts' },
  clock: { icon: 'mdi:clock-outline', labelKey: 'weather_start_blocks.clock' },
  date: { icon: 'mdi:calendar-today', labelKey: 'weather_start_blocks.date' },
  summaries: { icon: 'mdi:view-dashboard-outline', labelKey: 'weather_start_blocks.summaries' },
  favorites: { icon: 'mdi:star', labelKey: 'weather_start_blocks.favorites' },
  light_favorites: { icon: 'mdi:lightbulb-outline', labelKey: 'weather_start_blocks.light_favorites' },
  alarm: { icon: 'mdi:shield-home', labelKey: 'weather_start_blocks.alarm' },
  house_mode: { icon: 'mdi:home-switch-outline', labelKey: 'weather_start_blocks.house_mode' },
  search: { icon: 'mdi:magnify', labelKey: 'weather_start_blocks.search' },
  overview: { icon: 'mdi:overscan', labelKey: 'weather_start_blocks.overview' },
  weather_current: { icon: 'mdi:weather-partly-cloudy', labelKey: 'weather_start_blocks.weather_current' },
  weather_hourly: { icon: 'mdi:clock-time-four-outline', labelKey: 'weather_start_blocks.weather_hourly' },
  weather_daily: { icon: 'mdi:calendar-week', labelKey: 'weather_start_blocks.weather_daily' },
  weather_details: { icon: 'mdi:gauge', labelKey: 'weather_start_blocks.weather_details' },
  energy: { icon: 'mdi:lightning-bolt', labelKey: 'weather_start_blocks.energy' },
  plants: { icon: 'mdi:flower', labelKey: 'weather_start_blocks.plants' },
  agenda: { icon: 'mdi:calendar', labelKey: 'weather_start_blocks.agenda' },
  todos: { icon: 'mdi:check-circle-outline', labelKey: 'weather_start_blocks.todos' },
  persons: { icon: 'mdi:account-group', labelKey: 'weather_start_blocks.persons' },
  vacuums: { icon: 'mdi:robot-vacuum', labelKey: 'weather_start_blocks.vacuums' },
  maintenance: { icon: 'mdi:wrench-clock', labelKey: 'weather_start_blocks.maintenance' },
  quick_actions: { icon: 'mdi:gesture-tap-button', labelKey: 'weather_start_blocks.quick_actions' },
  media: { icon: 'mdi:play-circle-outline', labelKey: 'weather_start_blocks.media' },
  timers: { icon: 'mdi:timer-outline', labelKey: 'weather_start_blocks.timers' },
  activity: { icon: 'mdi:history', labelKey: 'weather_start_blocks.activity' },
  waste: { icon: 'mdi:trash-can-outline', labelKey: 'weather_start_blocks.waste' },
  areas: { icon: 'mdi:floor-plan', labelKey: 'weather_start_blocks.areas' },
  custom_cards: { icon: 'mdi:cards', labelKey: 'weather_start_blocks.custom_cards' },
  custom_sections: { icon: 'mdi:view-grid-plus-outline', labelKey: 'weather_start_blocks.custom_sections' },
};
