import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import type { AreaRegistryEntry } from '../../types/registries';
import type { AreaDisplayType, Simon42StrategyConfig, AreasDisplay } from '../../types/strategy';
import { localize } from '../../utils/localize';
import { renderYamlStatus } from '../yaml-status';
import type { RoomsController } from '../controllers/rooms-controller';
import { parseEditorYamlConfig, withYaml } from '../editor-yaml';
import { formatCameraStreamLines, setAreaCameraStreams } from '../area-options-config';
import { resolveAreaOrder } from '../area-order';
import { renderAreaEntities } from './room/AreaEntitiesPanel';

/** Sortable area list with the expandable options of each room. */
export function renderAreasListSection(
  host: RoomsController,
  areas: AreaRegistryEntry[],
  display: AreasDisplay | undefined
): TemplateResult {
  return html`
    <div class="section">
      <div class="description">${localize('editor.area_view_override_intro')}</div>
      <div class="description">${localize('editor.area_entity_settings_desc')}</div>
      <div class="area-list" id="area-list">
        ${renderAreaItems(host, areas, display?.hidden || [], display?.order || [], display?.nav_items || [])}
      </div>
    </div>
  `;
}

function renderAreaItems(
  host: RoomsController,
  allAreas: AreaRegistryEntry[],
  hiddenAreas: string[],
  areaOrder: string[],
  navItems: string[]
): TemplateResult | TemplateResult[] {
  if (allAreas.length === 0) {
    return html`<div class="empty-state">${localize('editor.no_areas')}</div>`;
  }

  // Same order the drag & drop handler works on (see resolveAreaOrder)
  const position = new Map(resolveAreaOrder(allAreas, areaOrder).map((areaId, index) => [areaId, index]));
  const sortedAreas = [...allAreas].sort((a, b) => (position.get(a.area_id) ?? 0) - (position.get(b.area_id) ?? 0));

  return sortedAreas.map((area) => {
    const isHidden = hiddenAreas.includes(area.area_id);
    const isExpanded = host._expandedAreas.has(area.area_id);
    const cachedData = host._areaEntitiesCache.get(area.area_id);
    const isPinned = navItems.includes(area.area_id);

    return html`
      <div
        class="area-item"
        data-area-id=${area.area_id}
        draggable="true"
        @dragstart=${host.areaDragSort.onDragStart}
        @dragend=${host.areaDragSort.onDragEnd}
        @dragover=${host.areaDragSort.onDragOver}
        @dragleave=${host.areaDragSort.onDragLeave}
        @drop=${host.areaDragSort.onDrop}
      >
        <div class="area-header">
          <span class="drag-handle" draggable="true"><ha-icon icon="mdi:drag"></ha-icon></span>
          <input
            type="checkbox"
            class="area-checkbox"
            data-area-id=${area.area_id}
            ?checked=${!isHidden}
            @change=${(e: Event) => host._areaVisibilityChanged(area.area_id, (e.target as HTMLInputElement).checked)}
          />
          ${area.icon ? html`<ha-icon class="area-icon" icon=${area.icon}></ha-icon>` : nothing}
          <span class="area-name">${area.name}</span>
          ${
            host._config.areas_options?.[area.area_id]?.view_override?.yaml
              ? html`<button
                  type="button"
                  class="tag-button"
                  title=${localize('editor.override_active_help')}
                  @click=${() => void host.openLocation(`areas_options.${area.area_id}.view_override`)}
                >
                  ${localize('editor.override_active')}
                </button>`
              : nothing
          }
          <button
            class="nav-pin-button ${isPinned ? 'pinned' : ''}"
            title="${localize('editor.area_pin_nav')}"
            ?disabled=${isHidden}
            @click=${(e: Event) => {
              e.stopPropagation();
              host._areaNavPinChanged(area.area_id, !isPinned);
            }}
          >
            <ha-icon icon="${isPinned ? 'mdi:pin' : 'mdi:pin-outline'}"></ha-icon>
          </button>
          <button
            class="expand-button ${isExpanded ? 'expanded' : ''}"
            data-area-id=${area.area_id}
            @click=${(e: Event) => host._toggleAreaExpand(e, area.area_id)}
          >
            <ha-icon class="expand-icon" icon="mdi:chevron-right"></ha-icon>
          </button>
        </div>
        ${
          isExpanded
            ? html`
                <div class="area-content" data-area-id=${area.area_id}>
                  ${renderAreaDisplayTypeOverride(host, area)} ${renderAreaCameraStreams(host, area.area_id)}
                  ${renderAreaViewOverride(host, area.area_id)}
                  ${
                    cachedData
                      ? renderAreaEntities(host, area.area_id, cachedData)
                      : html`<div class="loading-placeholder">${localize('editor.loading_entities')}</div>`
                  }
                </div>
              `
            : nothing
        }
      </div>
    `;
  });
}

function renderAreaDisplayTypeOverride(host: RoomsController, area: AreaRegistryEntry): TemplateResult {
  const override = host._config.areas_options?.[area.area_id]?.display_type ?? '';
  return html`
    <div class="form-row">
      <label for="area-display-type-${area.area_id}" class="form-label"
        >${localize('editor.area_display_type_override')}</label
      >
      <select
        id="area-display-type-${area.area_id}"
        .value=${override}
        @change=${(event: Event) =>
          host._areaDisplayTypeOverrideChanged(
            area.area_id,
            (event.target as HTMLSelectElement).value as AreaDisplayType | ''
          )}
      >
        <option value="">${localize('editor.area_display_type_inherit')}</option>
        <option value="compact">${localize('editor.area_display_type_compact')}</option>
        <option value="picture">${localize('editor.area_display_type_picture')}</option>
      </select>
    </div>
    ${!area.picture ? html`<div class="description">${localize('editor.area_display_type_no_picture')}</div>` : nothing}
  `;
}

function renderAreaCameraStreams(host: RoomsController, areaId: string): TemplateResult {
  const streams = host._config.areas_options?.[areaId]?.camera_streams;
  return html`
    <div class="custom-item" style="margin-bottom: 10px;">
      <div class="custom-item-header">
        <strong>${localize('editor.area_camera_streams_title')}</strong>
      </div>
      <div class="description">${localize('editor.area_camera_streams_help')}</div>
      <textarea
        rows="3"
        placeholder="kinderzimmer | Kinderzimmer"
        .value=${formatCameraStreamLines(streams)}
        style="width: 100%;"
        @change=${(e: Event) => {
          const newConfig = setAreaCameraStreams(host._config, areaId, (e.target as HTMLTextAreaElement).value);
          host._applyConfig(newConfig);
        }}
      >
      </textarea>
    </div>
  `;
}

function renderAreaViewOverride(host: RoomsController, areaId: string): TemplateResult {
  const override = host._config.areas_options?.[areaId]?.view_override;
  const validation = renderYamlStatus(override?._yaml_error, Boolean(override?.parsed_config));

  return html`
    <div class="custom-item" style="margin-bottom: 0;">
      <div class="custom-item-header">
        <strong>${localize('editor.area_view_override_title')}</strong>
        ${
          override?.yaml
            ? html`
                <button
                  class="btn-remove"
                  title=${localize('editor.area_view_override_remove')}
                  @click=${() => updateAreaViewOverride(host, areaId, '')}
                >
                  <ha-icon icon="mdi:close"></ha-icon>
                </button>
              `
            : nothing
        }
      </div>
      <div class="description">${localize('editor.area_view_override_help')}</div>
      <textarea
        rows="12"
        placeholder="type: sections&#10;sections:&#10;  - type: grid&#10;    cards: []"
        .value=${override?.yaml || ''}
        style="width: 100%;"
        @change=${(e: Event) => updateAreaViewOverride(host, areaId, (e.target as HTMLTextAreaElement).value)}
      >
      </textarea>
      <div class="custom-item-validation">${validation}</div>
    </div>
  `;
}

function updateAreaViewOverride(host: RoomsController, areaId: string, yamlString: string): void {
  withYaml(() => {
    const currentAreaOptions = host._config.areas_options?.[areaId] || {};
    const newAreaOptions = { ...currentAreaOptions };

    if (!yamlString.trim()) {
      delete newAreaOptions.view_override;
    } else {
      const parsed = parseEditorYamlConfig(yamlString, localize('editor.area_view_override_object_error'));
      const parsedConfig = parsed.parsed_config;
      const isObject = parsedConfig && !Array.isArray(parsedConfig);
      newAreaOptions.view_override = {
        yaml: yamlString,
        parsed_config: isObject ? (parsedConfig as Record<string, any>) : undefined,
        _yaml_error: isObject
          ? parsed._yaml_error
          : parsed._yaml_error || localize('editor.area_view_override_object_error'),
      };
    }

    const newAreasOptions = { ...host._config.areas_options };
    if (Object.keys(newAreaOptions).length === 0) delete newAreasOptions[areaId];
    else newAreasOptions[areaId] = newAreaOptions;

    const newConfig: Simon42StrategyConfig = { ...host._config };
    if (Object.keys(newAreasOptions).length === 0) delete newConfig.areas_options;
    else newConfig.areas_options = newAreasOptions;
    host._applyConfig(newConfig);
  });
}
