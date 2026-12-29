// ====================================================================
// Room panels — room cards on the overview and content of room pages
// ====================================================================
// Config and expansion state stay in the editor host; these panels only
// render the toggles and forward changes through OptionPanelHost.
// ====================================================================

import { html, nothing, type TemplateResult } from 'lit';

import type { AreaDisplayType } from '../../types/strategy';
import { localize } from '../../utils/localize';
import { nestedOptions, selectRow, toggleRow, type BooleanOptionKey, type OptionPanelHost } from './option-panel-host';

export function renderAreaCardsPanel(
  host: OptionPanelHost,
  onAreaDisplayTypeChange: (displayType: AreaDisplayType) => void
): TemplateResult {
  return html`
    <div class="section">
      ${toggleRow(host, 'group_by_floors', { description: false })}
      ${selectRow(
        'area-display-type',
        localize('editor.area_display_type'),
        host.config.area_display_type ?? 'compact',
        [
          { value: 'compact', label: localize('editor.area_display_type_compact') },
          { value: 'picture', label: localize('editor.area_display_type_picture') },
        ],
        (value) => onAreaDisplayTypeChange(value as AreaDisplayType)
      )}
      ${selectRow(
        'overview-area-card-columns',
        localize('editor.overview_area_card_columns'),
        String(host.config.overview_area_card_columns ?? 'full'),
        [
          { value: 'full', label: '1' },
          { value: '6', label: '2' },
          { value: '4', label: '3' },
        ],
        (value) => host.setOption('overview_area_card_columns', value === 'full' ? 'full' : Number(value), 'full')
      )}
      ${toggleRow(host, 'show_switches_on_areas')} ${toggleRow(host, 'show_alerts_on_areas')}
      ${toggleRow(host, 'highlight_lit_areas', { description: false })}
    </div>
  `;
}

export function renderAreaOptionsPanel(host: OptionPanelHost): TemplateResult {
  const plain = (key: BooleanOptionKey, defaultOn = false) => toggleRow(host, key, { defaultOn, description: false });
  return html`
    <div class="section">
      <div class="description">${localize('editor.room_blocks_desc')}</div>
      ${plain('show_cameras_in_rooms', true)} ${plain('show_energy_in_rooms', true)} ${plain('show_ups_in_rooms', true)}
      ${plain('show_locks_in_rooms')} ${toggleRow(host, 'show_switches_section_in_rooms')}
      ${toggleRow(host, 'show_helpers_section_in_rooms')} ${toggleRow(host, 'show_sensors_section_in_rooms')}
      ${plain('show_vacuums_section_in_rooms')} ${plain('show_automations_in_rooms')} ${plain('show_scripts_in_rooms')}

      <div class="subsection-title">${localize('editor.room_contacts')}</div>
      ${plain('show_window_contacts_in_rooms')} ${plain('show_door_contacts_in_rooms')}
      ${plain('show_garage_door_contacts_in_rooms')}

      <div class="subsection-title">${localize('editor.tile_controls')}</div>
      ${toggleRow(host, 'show_climate_activity', { defaultOn: true })}
      ${toggleRow(host, 'hide_grouped_climate_members', { defaultOn: true })}
      ${toggleRow(host, 'show_cover_controls_in_rooms')} ${toggleRow(host, 'extended_tile_controls')}

      <div class="subsection-title">${localize('editor.camera_images')}</div>
      ${toggleRow(host, 'camera_live_toggle')}
      ${host.config.camera_live_toggle === true ? nestedOptions(toggleRow(host, 'camera_pause_when_hidden')) : nothing}
    </div>
  `;
}
