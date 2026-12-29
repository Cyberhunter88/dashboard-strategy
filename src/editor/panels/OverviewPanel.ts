// ====================================================================
// Overview panels — house status and header, sections, design
// ====================================================================

import { html, nothing, type TemplateResult } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

import { SECTION_REGISTRY, type SectionMeta } from '../../sections/section-registry';
import type { HomeAssistant } from '../../types/homeassistant';
import type { AlertKind, HeadingKey, SectionKey, Simon42StrategyConfig } from '../../types/strategy';
import { usesHouseStatus } from '../../utils/house-status-utils';
import { localize } from '../../utils/localize';
import { getOptionMetadata } from '../../utils/option-metadata';
import { getDefaultWeatherMode, getWeatherStartWeatherMode, showsSunTiles } from '../../utils/weather-start-defaults';
import { renderDesignSection } from './DesignPanel';
import {
  isOptionEnabled,
  nestedOptions,
  selectRow,
  toggleRow,
  type BooleanOptionKey,
  type OptionPanelHost,
} from './option-panel-host';
import { renderEntityList } from './EntityListPanel';
import { formatEntityDisplayName } from '../../utils/name-utils';

/** Headings that can be hidden while their section content stays visible. */
const HIDEABLE_HEADINGS: readonly HeadingKey[] = [
  'summaries',
  'favorites',
  'light_favorites',
  'quick_actions',
  'areas',
  'areas_other',
  'weather',
  'energy',
  'plants',
  'agenda',
  'todos',
  'persons',
  'vacuums',
  'maintenance',
  'media',
  'timers',
  'activity',
  'waste',
  'custom_cards',
  'custom_sections',
];

interface EntityOption {
  entity_id: string;
  name: string;
}

function entityOptions(hass: HomeAssistant | null, accept: (entityId: string) => boolean): EntityOption[] {
  if (!hass) return [];
  return Object.keys(hass.states)
    .filter(accept)
    .map((entityId) => ({
      entity_id: entityId,
      name: formatEntityDisplayName(entityId, hass),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** User-facing selects only; config and diagnostic selects are device settings. */
function houseModeOptions(hass: HomeAssistant | null): EntityOption[] {
  return entityOptions(hass, (entityId) => {
    if (!entityId.startsWith('input_select.') && !entityId.startsWith('select.')) return false;
    const category = hass?.entities[entityId]?.entity_category;
    return category !== 'config' && category !== 'diagnostic';
  });
}

/** Select for an optional entity; the empty entry removes the option from YAML. */
function entitySelectRow(
  host: OptionPanelHost,
  key: 'weather_entity' | 'alarm_entity' | 'house_mode_entity' | 'power_badge_entity',
  id: string,
  emptyLabel: string,
  entities: EntityOption[]
): TemplateResult {
  return selectRow(
    id,
    localize(`editor.${key}`),
    host.config[key] || '',
    [{ value: '', label: emptyLabel }, ...entities.map((entity) => ({ value: entity.entity_id, label: entity.name }))],
    (value) =>
      host.update((config) => {
        if (value) config[key] = value;
        else delete config[key];
      })
  );
}

function weatherEntityRow(host: OptionPanelHost): TemplateResult {
  return entitySelectRow(
    host,
    'weather_entity',
    'weather-entity',
    localize('editor.weather_entity_auto'),
    entityOptions(host.hass, (entityId) => entityId.startsWith('weather.'))
  );
}

/** The weather section below has its own switch, and the entity while it is on. */
function houseStatusWeather(host: OptionPanelHost): TemplateResult {
  const { show_house_status_weather: inCard, show_weather: section } = host.config;
  return html`
    ${toggleRow(host, 'show_house_status_weather', { defaultOn: true })}
    ${inCard !== false && section === false ? weatherEntityRow(host) : nothing}
  `;
}

/** House status, the blocks around it and the badges in the header. */
export function renderHeaderPanel(host: OptionPanelHost): TemplateResult {
  const config = host.config;
  const houseStatus = usesHouseStatus(config);
  // The custom search card needs two HACS frontend modules.
  const searchCardAvailable =
    customElements.get('search-card') !== undefined && customElements.get('card-tools') !== undefined;

  return html`
    <div class="section">
      ${toggleRow(host, 'show_house_status')} ${houseStatus ? nestedOptions(houseStatusWeather(host)) : nothing}
      ${entitySelectRow(
        host,
        'power_badge_entity',
        'power-badge-entity',
        localize('editor.power_badge_none'),
        entityOptions(
          host.hass,
          (entityId) =>
            entityId.startsWith('sensor.') &&
            host.hass?.states[entityId]?.attributes?.device_class === 'power' &&
            !host.hass?.entities[entityId]?.entity_category
        )
      )}
      ${entitySelectRow(
        host,
        'alarm_entity',
        'alarm-entity',
        localize('editor.alarm_none'),
        entityOptions(host.hass, (entityId) => entityId.startsWith('alarm_control_panel.'))
      )}
      ${entitySelectRow(
        host,
        'house_mode_entity',
        'house-mode-entity',
        localize('editor.house_mode_none'),
        houseModeOptions(host.hass)
      )}
      <div class="description">${localize('editor.house_mode_desc')}</div>
      ${
        houseStatus
          ? nothing
          : html`
              ${toggleRow(host, 'show_clock_card', { defaultOn: true, description: false })}
              ${selectRow(
                'weather-start-date-card',
                localize('editor.weather_start_date_card'),
                config.weather_start_date_card ?? 'date',
                [
                  { value: 'date', label: localize('editor.date_card_native') },
                  { value: 'button-card', label: 'button-card' },
                  { value: 'markdown', label: localize('editor.date_card_markdown') },
                ],
                (value) => host.setOption('weather_start_date_card', value, 'date')
              )}
            `
      }

      <div class="subsection-title">${localize('editor.header_badges')}</div>
      ${toggleRow(host, 'show_sun_badge', { description: false })}
      ${toggleRow(host, 'show_unavailable_alert_badge', { description: false })}
      <div class="description">${localize('editor.header_badges_desc')}</div>

      <div class="subsection-title">${localize('editor.search_block')}</div>
      ${toggleRow(host, 'show_search_card', { description: false, disabled: !searchCardAvailable })}
      <div class="description">
        ${
          searchCardAvailable
            ? localize('editor.show_search_card_desc')
            : unsafeHTML(localize('editor.show_search_card_missing'))
        }
      </div>
    </div>
  `;
}

/** Look and behavior of the whole dashboard. */
export function renderDesignPanel(host: OptionPanelHost): TemplateResult {
  const maxColumns = getOptionMetadata('overview_max_columns');
  return html`
    <div class="section">
      ${renderDesignSection(host.editor)}
      <div class="subsection-title">${localize('editor.arrangement')}</div>
      ${selectRow(
        'overview-max-columns',
        localize('editor.overview_max_columns'),
        String(host.config.overview_max_columns ?? 3),
        (maxColumns?.values ?? [1, 2, 3, 4]).map((value) => ({ value: String(value), label: String(value) })),
        (value) => host.setOption('overview_max_columns', Number(value), 3)
      )}
      ${toggleRow(host, 'dense_section_placement')} ${toggleRow(host, 'hide_unavailable_entities')}
    </div>
  `;
}

/** Optional entity list; an empty one restores auto-detection. */
function autoEntityList(
  host: OptionPanelHost,
  key: 'agenda_calendar_entities' | 'todos_entities' | 'waste_entities' | 'appliance_entities',
  accept: (entityId: string) => boolean
): TemplateResult {
  return html`
    <div class="nested-title">${localize(`editor.${key}`)}</div>
    ${renderEntityList(host, {
      key,
      listId: key.replace(/_/g, '-'),
      emptyLabel: localize(`editor.${key}_auto`),
      accept,
    })}
  `;
}

const ALERT_KINDS: readonly AlertKind[] = ['danger', 'weather', 'rain_windows', 'waste', 'appliances'];

function alertDetails(host: OptionPanelHost): TemplateResult {
  const hidden = new Set(host.config.alerts_hidden);
  return html`
    ${ALERT_KINDS.map(
      (kind) => html`
        ${host.checkbox(
          `alert-${kind.replace(/_/g, '-')}`,
          localize(`editor.alert_${kind}`),
          !hidden.has(kind),
          (checked) => {
            const next = ALERT_KINDS.filter((other) => (other === kind ? !checked : hidden.has(other)));
            host.update((config) => {
              if (next.length > 0) config.alerts_hidden = next;
              else delete config.alerts_hidden;
            });
          }
        )}
        <div class="description">${localize(`editor.alert_${kind}_desc`)}</div>
      `
    )}
    ${
      hidden.has('appliances')
        ? nothing
        : autoEntityList(
            host,
            'appliance_entities',
            (id) => id.startsWith('sensor.') || id.startsWith('binary_sensor.') || id.startsWith('input_select.')
          )
    }
  `;
}

/** Content that can appear in the header and as a section; one choice prevents showing it twice. */
const PLACEMENTS: Partial<Record<SectionKey, { badge: BooleanOptionKey; badgeOn: boolean; labelKey: string }>> = {
  persons: { badge: 'show_person_badges', badgeOn: true, labelKey: 'sections.persons' },
  media: { badge: 'show_now_playing_badge', badgeOn: false, labelKey: 'sections.media' },
  maintenance: { badge: 'show_updates_badge', badgeOn: false, labelKey: 'editor.placement_maintenance' },
};

function placementRow(host: OptionPanelHost, meta: SectionMeta): TemplateResult {
  const { badge, badgeOn, labelKey } = PLACEMENTS[meta.key]!;
  const { flag, defaultOn } = meta.toggle!;
  const inHeader = isOptionEnabled(host.config, badge, badgeOn);
  const asSection = isOptionEnabled(host.config, flag, defaultOn);
  const value = inHeader ? (asSection ? 'both' : 'header') : asSection ? 'section' : 'off';
  const headerLabel =
    meta.key === 'persons' && usesHouseStatus(host.config) ? 'editor.placement_status' : 'editor.placement_header';
  const id = `placement-${meta.key}`;
  const set = (config: Simon42StrategyConfig, key: BooleanOptionKey, on: boolean, defaultValue: boolean) => {
    if (on === defaultValue) Reflect.deleteProperty(config, key);
    else Reflect.set(config, key, on);
  };
  return html`
    <div class="form-row placement-row" data-options=${`${badge} ${flag}`}>
      <label for=${id}><ha-icon class="row-icon" icon=${meta.icon}></ha-icon>${localize(labelKey)}</label>
      <select
        id=${id}
        @change=${(event: Event) => {
          const next = (event.target as HTMLSelectElement).value;
          host.update((config) => {
            set(config, badge, next === 'header' || next === 'both', badgeOn);
            set(config, flag, next === 'section' || next === 'both', defaultOn);
          });
        }}
      >
        ${[
          ['off', 'editor.placement_off'],
          ['header', headerLabel],
          ['section', 'editor.placement_section'],
          // Kept for dashboards that already show both.
          ...(value === 'both' ? [['both', 'editor.placement_both']] : []),
        ].map(
          ([option, label]) => html`<option value=${option} ?selected=${option === value}>${localize(label)}</option>`
        )}
      </select>
    </div>
    ${meta.key === 'persons' && inHeader && !usesHouseStatus(host.config) ? personBadgeLayout(host) : nothing}
  `;
}

function personBadgeLayout(host: OptionPanelHost): TemplateResult {
  return nestedOptions(
    selectRow(
      'person-badge-layout',
      localize('editor.person_badge_layout'),
      host.config.person_badge_layout || 'with_state',
      (['minimal', 'with_state', 'with_state_and_time'] as const).map((value) => ({
        value,
        label: localize(`editor.person_badge_layout_${value}`),
      })),
      (value) => host.setOption('person_badge_layout', value, 'with_state')
    )
  );
}

/** Also available while the weather is off, so that sunrise and sunset can stay alone. */
function sunTilesRow(host: OptionPanelHost): TemplateResult {
  const defaultOn = showsSunTiles({ ...host.config, show_sun_tiles: undefined });
  return toggleRow(host, 'show_sun_tiles', { defaultOn });
}

/** Options of one section, shown below its switch while the section is on. */
function sectionDetails(host: OptionPanelHost, key: SectionKey): TemplateResult | typeof nothing {
  switch (key) {
    case 'weather':
      return nestedOptions(html`
        ${weatherEntityRow(host)}
        ${selectRow(
          'weather-start-weather-mode',
          localize('editor.weather_start_weather_mode'),
          getWeatherStartWeatherMode(host.config),
          [
            { value: 'full', label: localize('editor.weather_mode_full') },
            { value: 'compact_hourly', label: localize('editor.weather_mode_compact_hourly') },
          ],
          (value) => host.setOption('weather_start_weather_mode', value, getDefaultWeatherMode(host.config))
        )}
        ${sunTilesRow(host)}
      `);
    case 'agenda':
      return nestedOptions(autoEntityList(host, 'agenda_calendar_entities', (id) => id.startsWith('calendar.')));
    case 'todos':
      return nestedOptions(html`
        ${toggleRow(host, 'hide_completed_todos', { description: false })}
        ${autoEntityList(host, 'todos_entities', (id) => id.startsWith('todo.'))}
      `);
    case 'waste':
      return nestedOptions(autoEntityList(host, 'waste_entities', (id) => id.startsWith('sensor.')));
    case 'alerts':
      return nestedOptions(alertDetails(host));
    default:
      return nothing;
  }
}

/**
 * Switches for every toggle-backed overview section. The list comes from
 * the section registry, so a new section appears here without editor work.
 */
export function renderOverviewSectionsPanel(host: OptionPanelHost): TemplateResult {
  const hiddenHeadings = new Set(host.config.hidden_section_headings || []);
  return html`
    <div class="section">
      <div class="description">${localize('editor.overview_sections_desc')}</div>
      ${SECTION_REGISTRY.filter((meta) => meta.toggle).map((meta) => {
        if (PLACEMENTS[meta.key]) return placementRow(host, meta);
        const { flag, defaultOn } = meta.toggle!;
        const enabled = isOptionEnabled(host.config, flag, defaultOn);
        const id = flag.replace(/_/g, '-');
        return html`
          <div class="form-row toggle-row">
            <input
              type="checkbox"
              id=${id}
              ?checked=${enabled}
              @change=${(event: Event) => host.toggle(flag, (event.target as HTMLInputElement).checked, defaultOn)}
            />
            <label for=${id}> <ha-icon class="row-icon" icon=${meta.icon}></ha-icon>${localize(meta.labelKey)} </label>
          </div>
          ${enabled ? sectionDetails(host, meta.key) : meta.key === 'weather' ? nestedOptions(sunTilesRow(host)) : nothing}
        `;
      })}

      <details class="more-options">
        <summary>${localize('editor.hidden_section_headings')}</summary>
        <div class="description">${localize('editor.hidden_section_headings_desc')}</div>
        ${HIDEABLE_HEADINGS.map((key) =>
          host.checkbox(
            `hide-heading-${key.replace(/_/g, '-')}`,
            localize(`sections.${key}`),
            hiddenHeadings.has(key),
            (checked) =>
              host.update((config) => {
                const next = new Set(config.hidden_section_headings || []);
                if (checked) next.add(key);
                else next.delete(key);
                if (next.size > 0) config.hidden_section_headings = [...next];
                else delete config.hidden_section_headings;
              })
          )
        )}
      </details>
    </div>
  `;
}
