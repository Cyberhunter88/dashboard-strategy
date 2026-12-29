// ====================================================================
// Page panels — navigation and the options of each generated page
// ====================================================================

import { html, nothing, type TemplateResult } from 'lit';

import type { Simon42StrategyConfig } from '../../types/strategy';
import { localize } from '../../utils/localize';
import { getOptionDefault } from '../../utils/option-metadata';
import { DEFAULT_CO2_THRESHOLD, DEFAULT_HUMIDITY_THRESHOLD } from '../../views/ClimateAirQuality';
import { renderEntityList } from './EntityListPanel';
import { nestedOptions, selectRow, toggleRow, type OptionPanelHost } from './option-panel-host';

type NumberOptionKey =
  'battery_critical_threshold' | 'battery_low_threshold' | 'climate_humidity_threshold' | 'climate_co2_threshold';

interface NumberRowOptions {
  label: string;
  defaultValue: number;
  min: number;
  max: number;
  unit: string;
}

/** Number input that ignores out-of-range values and drops the default from YAML. */
function numberRow(host: OptionPanelHost, key: NumberOptionKey, options: NumberRowOptions): TemplateResult {
  const id = key.replace(/_/g, '-');
  return html`
    <div class="form-row">
      <label for=${id} class="form-label">${options.label}</label>
      <input
        type="number"
        id=${id}
        min=${options.min}
        max=${options.max}
        .value=${String(host.config[key] ?? options.defaultValue)}
        style="width: 80px;"
        @change=${(event: Event) => {
          const value = parseInt((event.target as HTMLInputElement).value, 10);
          if (isNaN(value) || value < options.min || value > options.max) return;
          host.setOption(key, value, options.defaultValue);
        }}
      />
      ${options.unit}
    </div>
  `;
}

function setOrDelete<K extends keyof Simon42StrategyConfig>(
  host: OptionPanelHost,
  key: K,
  value: Simon42StrategyConfig[K] | undefined
): void {
  host.update((config) => {
    if (value === undefined) delete config[key];
    else config[key] = value;
  });
}

/** A page stays reachable without its summary tile only through the explicit switch. */
function pageSwitch(
  host: OptionPanelHost,
  tileShown: boolean,
  key: 'show_security_view' | 'show_light_view' | 'show_covers_view' | 'show_climate_view' | 'show_battery_view'
): TemplateResult | typeof nothing {
  return tileShown ? nothing : toggleRow(host, key);
}

export function renderNavigationPanel(host: OptionPanelHost): TemplateResult {
  return html`<div class="section">
    ${toggleRow(host, 'show_summary_views')} ${toggleRow(host, 'show_room_views')}
    ${toggleRow(host, 'show_energy_view')}
  </div>`;
}

export function renderLightsPagePanel(host: OptionPanelHost): TemplateResult {
  const { config } = host;
  return html`<div class="section">
    ${pageSwitch(host, config.show_light_summary !== false, 'show_light_view')}
    ${toggleRow(host, 'group_lights_by_floors', { description: false })}
    ${toggleRow(host, 'group_lights_by_areas', { description: false })} ${toggleRow(host, 'nested_light_groups')}
    ${host.checkbox(
      'lights-sort-by-name',
      localize('editor.lights_sort_by_name'),
      config.lights_sort_by === 'name',
      (checked) => setOrDelete(host, 'lights_sort_by', checked ? 'name' : undefined)
    )}
    <div class="description">${localize('editor.lights_sort_by_name_desc')}</div>
  </div>`;
}

export function renderCoversPagePanel(host: OptionPanelHost): TemplateResult {
  return html`<div class="section">
    ${pageSwitch(host, host.config.show_covers_summary !== false, 'show_covers_view')}
    ${toggleRow(host, 'group_covers_by_floors', { description: false })}
    ${toggleRow(host, 'group_covers_by_areas', { description: false })} ${toggleRow(host, 'show_partially_open_covers')}
  </div>`;
}

export function renderSecurityPagePanel(host: OptionPanelHost): TemplateResult {
  const { config } = host;
  const cctvActivity = config.cctv_show_activity === true;
  return html`<div class="section">
    ${pageSwitch(host, config.show_security_summary !== false, 'show_security_view')}
    ${toggleRow(host, 'group_security_by_areas', { description: false })}
    ${toggleRow(host, 'hide_hidden_areas_in_security')} ${toggleRow(host, 'show_cameras_in_security')}
    ${toggleRow(host, 'show_security_activity', { description: false })}
    ${
      config.show_security_activity === true
        ? nestedOptions(
            selectRow(
              'security-activity-position',
              localize('editor.security_activity_position'),
              config.security_activity_position === 'end' ? 'end' : 'start',
              [
                { value: 'start', label: localize('editor.position_start') },
                { value: 'end', label: localize('editor.position_end') },
              ],
              (value) => setOrDelete(host, 'security_activity_position', value === 'end' ? 'end' : undefined)
            )
          )
        : nothing
    }
    <div class="subsection-title">${localize('editor.security_extra_entities')}</div>
    ${renderEntityList(host, {
      key: 'security_extra_entities',
      listId: 'security-extra-entities',
      emptyLabel: localize('editor.no_security_extra_entities'),
    })}

    <div class="subsection-title">${localize('editor.camera_page')}</div>
    ${toggleRow(host, 'show_cctv_view')}
    ${
      config.show_cctv_view === true
        ? nestedOptions(html`
            ${host.checkbox('cctv-show-activity', localize('editor.cctv_show_activity'), cctvActivity, (checked) => {
              // Timelines follow the activity switch until they are set on their own.
              if (config.show_camera_events === undefined) {
                host.update((next) => Object.assign(next, { cctv_show_activity: checked, show_camera_events: false }));
              } else {
                host.toggle('cctv_show_activity', checked, false);
              }
            })}
            <div class="description">${localize('editor.cctv_show_activity_desc')}</div>
            ${host.checkbox(
              'show-camera-events',
              localize('editor.show_camera_events'),
              config.show_camera_events ?? cctvActivity,
              (checked) => host.update((next) => Object.assign(next, { show_camera_events: checked }))
            )}
            <div class="description">${localize('editor.show_camera_events_desc')}</div>
          `)
        : nothing
    }
  </div>`;
}

export function renderClimatePagePanel(host: OptionPanelHost): TemplateResult {
  const { config } = host;
  return html`<div class="section">
    ${pageSwitch(host, config.show_climate_summary === true, 'show_climate_view')}
    ${toggleRow(host, 'show_climate_air_quality')}
    ${
      config.show_climate_air_quality === true
        ? nestedOptions(html`
            ${numberRow(host, 'climate_humidity_threshold', {
              label: localize('editor.climate_humidity_threshold'),
              defaultValue: DEFAULT_HUMIDITY_THRESHOLD,
              min: 1,
              max: 100,
              unit: '%',
            })}
            ${numberRow(host, 'climate_co2_threshold', {
              label: localize('editor.climate_co2_threshold'),
              defaultValue: DEFAULT_CO2_THRESHOLD,
              min: 400,
              max: 5000,
              unit: 'ppm',
            })}
          `)
        : nothing
    }
  </div>`;
}

export function renderBatteryPagePanel(host: OptionPanelHost): TemplateResult {
  const { config } = host;
  const threshold = (key: 'battery_critical_threshold' | 'battery_low_threshold', label: string) =>
    numberRow(host, key, {
      label: localize(label),
      defaultValue: getOptionDefault(key, config) as number,
      min: 1,
      max: 99,
      unit: '%',
    });
  return html`<div class="section">
    ${pageSwitch(host, config.show_battery_summary !== false, 'show_battery_view')}
    ${threshold('battery_critical_threshold', 'editor.battery_critical_below')}
    ${threshold('battery_low_threshold', 'editor.battery_low_below')}
    ${selectRow(
      'unavailable-batteries-bucket',
      localize('editor.unavailable_batteries_bucket'),
      config.unavailable_batteries_bucket === 'critical' ? 'critical' : 'good',
      [
        { value: 'good', label: localize('batteries.good') },
        { value: 'critical', label: localize('batteries.critical') },
      ],
      (value) => setOrDelete(host, 'unavailable_batteries_bucket', value === 'critical' ? 'critical' : undefined)
    )}
    ${toggleRow(host, 'group_batteries_by_areas', { description: false })}
    ${toggleRow(host, 'show_area_in_battery_view', { description: false })}
    ${toggleRow(host, 'hide_mobile_app_batteries', { description: false })}
    ${toggleRow(host, 'hide_battery_notes_entities', { description: false })}

    <div class="subsection-title">${localize('editor.maintenance_page')}</div>
    ${toggleRow(host, 'show_maintenance_view', { defaultOn: true })}
    ${
      config.show_maintenance_view === false
        ? nothing
        : nestedOptions(toggleRow(host, 'show_maintenance_activity', { defaultOn: true }))
    }
  </div>`;
}
