// ====================================================================
// Editor option search
// ====================================================================
// Pure index and filter behind the editor's search field and the
// "changed options only" switch. It reads the option metadata and a small
// list of structured options; it never writes to the configuration.
// ====================================================================

import { SECTION_REGISTRY } from '../sections/section-registry';
import type { Simon42StrategyConfig } from '../types/strategy';
import { CONFIG_ALIASES } from '../utils/config-aliases';
import { localize } from '../utils/localize';
import { getOptionDefault, getOptionMetadata, OPTION_METADATA } from '../utils/option-metadata';
import { editorPanelMeta, type EditorPanelKey } from './editor-panel-registry';
import './editor-translations';

/** Editor panel that renders each metadata option; `null` means YAML only. */
export const OPTION_PANELS: Readonly<Record<keyof typeof OPTION_METADATA, EditorPanelKey | null>> = {
  weather_entity: 'overviewSections',
  overview_max_columns: 'design',
  overview_area_card_columns: 'areaCards',
  weather_start_weather_mode: 'overviewSections',
  weather_start_date_card: 'header',
  show_alarm_tile: 'summaries',
  show_lock_tiles: 'summaries',
  show_light_summary: 'summaries',
  show_covers_summary: 'summaries',
  show_security_summary: 'summaries',
  show_climate_summary: 'summaries',
  show_battery_summary: 'summaries',
  show_windows_summary: 'summaries',
  show_maintenance_tile: 'summaries',
  compact_overview_summaries: 'summaries',
  show_person_badges: 'overviewSections',
  show_unavailable_alert_badge: 'header',
  show_now_playing_badge: 'overviewSections',
  show_sun_badge: 'header',
  show_updates_badge: 'overviewSections',
  show_house_status: 'header',
  show_house_status_weather: 'header',
  show_sun_tiles: 'overviewSections',
  show_clock_card: 'header',
  show_search_card: 'header',
  house_mode_entity: 'header',
  alarm_entity: 'header',
  power_badge_entity: 'header',
  show_security_view: 'securityPage',
  group_security_by_areas: 'securityPage',
  hide_hidden_areas_in_security: 'securityPage',
  show_security_activity: 'securityPage',
  show_light_view: 'lightsPage',
  group_lights_by_floors: 'lightsPage',
  group_lights_by_areas: 'lightsPage',
  nested_light_groups: 'lightsPage',
  show_covers_view: 'coversPage',
  group_covers_by_floors: 'coversPage',
  group_covers_by_areas: 'coversPage',
  show_partially_open_covers: 'coversPage',
  show_climate_view: 'climatePage',
  show_climate_air_quality: 'climatePage',
  show_battery_view: 'batteryPage',
  show_area_in_battery_view: 'batteryPage',
  group_batteries_by_areas: 'batteryPage',
  hide_mobile_app_batteries: 'batteryPage',
  hide_battery_notes_entities: 'batteryPage',
  battery_critical_threshold: 'batteryPage',
  battery_low_threshold: 'batteryPage',
  hide_unavailable_entities: 'design',
  dense_section_placement: 'design',
  hide_completed_todos: 'overviewSections',
  favorites_show_state: 'favorites',
  favorites_hide_last_changed: 'favorites',
  room_pins_show_state: 'roomPins',
  room_pins_hide_last_changed: 'roomPins',
  group_by_floors: 'areaCards',
  show_switches_on_areas: 'areaCards',
  show_alerts_on_areas: 'areaCards',
  highlight_lit_areas: 'areaCards',
  show_locks_in_rooms: 'areaOptions',
  show_automations_in_rooms: 'areaOptions',
  show_scripts_in_rooms: 'areaOptions',
  show_vacuums_section_in_rooms: 'areaOptions',
  show_switches_section_in_rooms: 'areaOptions',
  show_helpers_section_in_rooms: 'areaOptions',
  show_sensors_section_in_rooms: 'areaOptions',
  show_cover_controls_in_rooms: 'areaOptions',
  show_climate_activity: 'areaOptions',
  extended_tile_controls: 'areaOptions',
  show_cameras_in_rooms: 'areaOptions',
  camera_live_toggle: 'areaOptions',
  camera_pause_when_hidden: 'areaOptions',
  show_energy_in_rooms: 'areaOptions',
  show_ups_in_rooms: 'areaOptions',
  hide_grouped_climate_members: 'areaOptions',
  show_window_contacts_in_rooms: 'areaOptions',
  show_door_contacts_in_rooms: 'areaOptions',
  show_garage_door_contacts_in_rooms: 'areaOptions',
  use_default_area_sort: 'areas',
  show_cctv_view: 'securityPage',
  show_maintenance_view: 'batteryPage',
  camera_renderer: null,
};

/** Options without scalar metadata; they count as changed when set and non-empty. */
const STRUCTURED_OPTIONS: readonly { key: keyof Simon42StrategyConfig; labelKey: string; panel: EditorPanelKey }[] = [
  { key: 'status_tile_entities', labelKey: 'editor.status_tile_entities', panel: 'summaries' },
  { key: 'status_tile_order', labelKey: 'editor.panel_summaries', panel: 'summaries' },
  { key: 'alerts_hidden', labelKey: 'sections.alerts', panel: 'overviewSections' },
  { key: 'appliance_entities', labelKey: 'editor.appliance_entities', panel: 'overviewSections' },
  { key: 'waste_entities', labelKey: 'editor.waste_entities', panel: 'overviewSections' },
  { key: 'agenda_calendar_entities', labelKey: 'editor.agenda_calendar_entities', panel: 'overviewSections' },
  { key: 'todos_entities', labelKey: 'editor.todos_entities', panel: 'overviewSections' },
  { key: 'favorite_entities', labelKey: 'editor.panel_favorites', panel: 'favorites' },
  { key: 'light_favorite_entities', labelKey: 'editor.light_favorites', panel: 'favorites' },
  { key: 'quick_action_entities', labelKey: 'editor.quick_actions', panel: 'favorites' },
  { key: 'room_pin_entities', labelKey: 'editor.panel_roomPins', panel: 'roomPins' },
  { key: 'areas_display', labelKey: 'editor.panel_areas', panel: 'areas' },
  { key: 'areas_options', labelKey: 'editor.panel_areas', panel: 'areas' },
  { key: 'custom_views', labelKey: 'editor.section_custom_views', panel: 'customContent' },
  { key: 'custom_badges', labelKey: 'editor.section_custom_badges', panel: 'customContent' },
  { key: 'custom_cards', labelKey: 'editor.panel_sectionOrder', panel: 'sectionOrder' },
  { key: 'custom_sections', labelKey: 'editor.section_custom_sections', panel: 'sectionOrder' },
  { key: 'sections_order', labelKey: 'editor.panel_sectionOrder', panel: 'sectionOrder' },
  { key: 'weather_start_order', labelKey: 'editor.panel_sectionOrder', panel: 'sectionOrder' },
  { key: 'weather_start_layout_items', labelKey: 'editor.panel_sectionOrder', panel: 'sectionOrder' },
  { key: 'hidden_section_headings', labelKey: 'editor.hidden_section_headings', panel: 'overviewSections' },
  { key: 'show_summary_views', labelKey: 'editor.show_summary_views', panel: 'navigation' },
  { key: 'show_room_views', labelKey: 'editor.show_room_views', panel: 'navigation' },
  { key: 'show_energy_view', labelKey: 'editor.show_energy_view', panel: 'navigation' },
  { key: 'security_extra_entities', labelKey: 'editor.security_extra_entities', panel: 'securityPage' },
  { key: 'show_cameras_in_security', labelKey: 'editor.show_cameras_in_security', panel: 'securityPage' },
  { key: 'theme', labelKey: 'editor.theme', panel: 'design' },
  { key: 'background', labelKey: 'editor.background_image', panel: 'design' },
  { key: 'view_visible_users', labelKey: 'editor.user_visibility', panel: 'visibility' },
  { key: 'section_visible_users', labelKey: 'editor.user_visibility', panel: 'visibility' },
  { key: 'room_visibility', labelKey: 'editor.room_visibility', panel: 'visibility' },
];

/** Panel for a configuration path such as `areas_options.kitchen.groups_options`. */
export function panelForConfigPath(path: string): EditorPanelKey {
  const root = path.split(/[.[]/)[0];
  const known = (OPTION_PANELS as Record<string, EditorPanelKey | null>)[root];
  const structured = STRUCTURED_OPTIONS.find((option) => option.key === root)?.panel;
  if (known || structured) return (known || structured)!;
  if (root.startsWith('weather_start')) return 'sectionOrder';
  // Entity lists of single sections (agenda, todos, waste, pollen).
  return root.endsWith('_entities') ? 'overviewSections' : 'design';
}

export interface OptionSearchResult {
  key: string;
  label: string;
  description: string;
  panel: EditorPanelKey | null;
  panelLabel: string;
  changed: boolean;
}

function normalize(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

function translated(key: string): string {
  const value = localize(key);
  // localize() returns the key itself when no translation exists.
  return value === key ? '' : value;
}

function readValue(config: Simon42StrategyConfig, key: string): unknown {
  const values = config as Record<string, unknown>;
  if (values[key] !== undefined) return values[key];
  for (const alias of (CONFIG_ALIASES as Record<string, readonly string[]>)[key] ?? []) {
    if (values[alias] !== undefined) return values[alias];
  }
  return undefined;
}

/** True when the configuration sets the option to something other than its default. */
export function isOptionChanged(config: Simon42StrategyConfig, key: string): boolean {
  const value = readValue(config, key);
  if (value === undefined || value === null || value === '') return false;
  if (Array.isArray(value)) return value.length > 0;
  if (typeof value === 'object') return Object.keys(value).length > 0;
  const metadata = getOptionMetadata(key);
  if (!metadata) return true;
  if (metadata.kind === 'entity') return true;
  const defaultValue = getOptionDefault(key, config);
  // Options without a default (automatic maintenance view) count as changed once set explicitly.
  return defaultValue === undefined ? true : value !== defaultValue;
}

function buildEntries(config: Simon42StrategyConfig): OptionSearchResult[] {
  const entries: OptionSearchResult[] = [];
  for (const [key, definition] of Object.entries(OPTION_METADATA)) {
    const panel = OPTION_PANELS[key as keyof typeof OPTION_METADATA];
    entries.push({
      key,
      label: translated(definition.labelKey),
      description: translated(`${definition.labelKey}_desc`),
      panel,
      panelLabel: panel ? editorPanelMeta(panel).label : '',
      changed: isOptionChanged(config, key),
    });
  }
  for (const { key, labelKey, panel } of STRUCTURED_OPTIONS) {
    entries.push({
      key,
      label: translated(labelKey),
      description: '',
      panel,
      panelLabel: editorPanelMeta(panel).label,
      changed: isOptionChanged(config, key),
    });
  }
  for (const { labelKey, toggle } of SECTION_REGISTRY) {
    if (!toggle) continue;
    entries.push({
      key: toggle.flag,
      label: translated(labelKey),
      description: '',
      panel: 'overviewSections',
      panelLabel: editorPanelMeta('overviewSections').label,
      changed: config[toggle.flag] !== undefined && config[toggle.flag] !== toggle.defaultOn,
    });
  }
  return entries;
}

/**
 * Finds options by label, description, panel name, or configuration key (all words must match,
 * accents ignored). An empty query lists nothing unless `changedOnly` is set.
 */
export function searchOptions(
  config: Simon42StrategyConfig,
  query: string,
  changedOnly: boolean
): OptionSearchResult[] {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (!words.length && !changedOnly) return [];

  const scored: Array<{ entry: OptionSearchResult; score: number; direct: boolean }> = [];
  for (const entry of buildEntries(config)) {
    if (changedOnly && !entry.changed) continue;
    const label = normalize(entry.label);
    const key = normalize(entry.key);
    const panelText = entry.panel ? editorPanelMeta(entry.panel).description : '';
    const own = normalize(`${entry.label} ${entry.key} ${entry.description} ${entry.panelLabel}`);
    const all = `${own} ${normalize(panelText ?? '')}`;
    if (!words.every((word) => all.includes(word))) continue;
    scored.push({
      entry,
      direct: words.every((word) => own.includes(word)),
      score: words.reduce((sum, word) => sum + (label.includes(word) ? 2 : key.includes(word) ? 1 : 0), 0),
    });
  }
  // The topic of a panel fits all its options, so it only counts when nothing matches directly.
  const direct = scored.filter((result) => result.direct);
  return (direct.length > 0 ? direct : scored)
    .sort((a, b) => b.score - a.score || a.entry.label.localeCompare(b.entry.label))
    .map(({ entry }) => entry);
}
