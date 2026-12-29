// ====================================================================
// Sortable entity lists — favorites, room pins and quick actions
// ====================================================================
// One renderer for every "pick entities, drag to reorder" list. Search
// text and the dragged item are transient UI state owned by the host.
// ====================================================================

import { html, nothing, type TemplateResult } from 'lit';
import { unsafeHTML } from 'lit/directives/unsafe-html.js';

import { localize } from '../../utils/localize';
import { toggleRow, type EntityListKey, type EntitySelectOption, type OptionPanelHost } from './option-panel-host';

interface EntityListOptions {
  key: EntityListKey;
  listId: string;
  emptyLabel: string;
  /** Show the room of each entry and offer only entities that have one. */
  withArea?: boolean;
  /** Entities that fit; a short list of them is offered as a menu instead of a search. */
  accept?: (entityId: string) => boolean;
}

/** Up to this many fitting entities are listed without a search. */
const MAX_MENU_ENTRIES = 40;

function currentList(host: OptionPanelHost, key: EntityListKey): string[] {
  return host.config[key] || [];
}

function writeList(host: OptionPanelHost, key: EntityListKey, entities: string[]): void {
  host.update((config) => {
    if (entities.length > 0) config[key] = entities;
    else delete config[key];
  });
}

function addEntity(host: OptionPanelHost, key: EntityListKey, entityId: string): void {
  const entities = currentList(host, key);
  if (!entities.includes(entityId)) writeList(host, key, [...entities, entityId]);
}

function removeEntity(host: OptionPanelHost, key: EntityListKey, entityId: string): void {
  writeList(
    host,
    key,
    currentList(host, key).filter((id) => id !== entityId)
  );
}

function setSearch(host: OptionPanelHost, key: EntityListKey, value: string): void {
  host.entityListState.search[key] = value;
  host.requestUpdate();
}

function listItem(event: Event): HTMLElement | null {
  return (event.target as HTMLElement).closest<HTMLElement>('.entity-list-item');
}

function dragStart(host: OptionPanelHost, event: DragEvent): void {
  const item = listItem(event);
  if (!item) {
    event.preventDefault();
    return;
  }
  item.classList.add('dragging');
  host.entityListState.draggedId = item.dataset.entityId || null;
  if (event.dataTransfer) {
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', host.entityListState.draggedId || '');
  }
}

function dragEnd(host: OptionPanelHost, event: DragEvent): void {
  listItem(event)?.classList.remove('dragging');
  host.entityListState.draggedId = null;
}

function dragOver(host: OptionPanelHost, event: DragEvent): void {
  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
  const item = event.currentTarget as HTMLElement;
  if (item.dataset.entityId !== host.entityListState.draggedId) item.classList.add('drag-over');
}

function drop(host: OptionPanelHost, key: EntityListKey, event: DragEvent): void {
  event.stopPropagation();
  event.preventDefault();
  const target = event.currentTarget as HTMLElement;
  target.classList.remove('drag-over');

  const draggedId = host.entityListState.draggedId;
  const dropId = target.dataset.entityId;
  if (!draggedId || !dropId || draggedId === dropId) return;

  const entities = [...currentList(host, key)];
  const draggedIndex = entities.indexOf(draggedId);
  const dropIndex = entities.indexOf(dropId);
  if (draggedIndex === -1 || dropIndex === -1) return;

  entities.splice(draggedIndex, 1);
  entities.splice(dropIndex, 0, draggedId);
  writeList(host, key, entities);
}

export function renderEntityList(host: OptionPanelHost, options: EntityListOptions): TemplateResult {
  const { key } = options;
  const entities = currentList(host, key);
  const optionsById = new Map<string, EntitySelectOption>(
    host.entityOptions().map((entry) => [entry.entity_id, entry])
  );
  const areaNames = options.withArea
    ? new Map(host.sortedAreas().map((area) => [area.area_id, area.name]))
    : new Map<string, string>();

  return html`
    <div id=${options.listId} class="entity-list-block" tabindex="-1">
      ${
        entities.length === 0
          ? html`<div class="empty-state">${options.emptyLabel}</div>`
          : html`
              <div class="entity-list-container">
                ${entities.map((entityId) => {
                  const entity = optionsById.get(entityId);
                  const areaId = entity?.area_id || entity?.device_area_id;
                  return html`
                    <div
                      class="entity-list-item"
                      data-entity-id=${entityId}
                      draggable="true"
                      @dragstart=${(event: DragEvent) => dragStart(host, event)}
                      @dragend=${(event: DragEvent) => dragEnd(host, event)}
                      @dragover=${(event: DragEvent) => dragOver(host, event)}
                      @dragleave=${(event: DragEvent) =>
                        (event.currentTarget as HTMLElement).classList.remove('drag-over')}
                      @drop=${(event: DragEvent) => drop(host, key, event)}
                    >
                      <span class="drag-icon"><ha-icon icon="mdi:drag"></ha-icon></span>
                      <span class="item-info">
                        <span class="item-name">${entity?.name || entityId}</span>
                        <span class="item-entity-id">${entityId}</span>
                        ${
                          options.withArea
                            ? html`<span class="item-area"
                                ><ha-icon icon="mdi:map-marker-outline"></ha-icon>
                                ${areaId ? areaNames.get(areaId) || areaId : localize('editor.no_room')}</span
                              >`
                            : nothing
                        }
                      </span>
                      <button
                        class="btn-remove"
                        aria-label=${localize('editor.remove_entity')}
                        @click=${() => removeEntity(host, key, entityId)}
                      >
                        <ha-icon icon="mdi:close"></ha-icon>
                      </button>
                    </div>
                  `;
                })}
              </div>
            `
      }
    </div>

    ${renderEntityPicker(host, options)}
  `;
}

/** Menu for a short list of fitting entities, otherwise a search field. */
export function renderEntityPicker(
  host: OptionPanelHost,
  options: Pick<EntityListOptions, 'key' | 'withArea' | 'accept'>
): TemplateResult {
  const { key, accept } = options;
  const chosen = new Set(currentList(host, key));
  const fits = (entity: EntitySelectOption): boolean =>
    !chosen.has(entity.entity_id) &&
    (!options.withArea || !!(entity.area_id || entity.device_area_id)) &&
    (!accept || accept(entity.entity_id));

  const menu = accept ? host.entityOptions().filter(fits) : undefined;
  if (menu && menu.length <= MAX_MENU_ENTRIES) {
    return html`
      <select
        class="entity-menu"
        aria-label=${localize('editor.select_entity')}
        ?disabled=${menu.length === 0}
        @change=${(event: Event) => {
          const select = event.target as HTMLSelectElement;
          const entityId = select.value;
          select.value = '';
          if (entityId) addEntity(host, key, entityId);
        }}
      >
        <option value="">${localize(menu.length > 0 ? 'editor.add_entity' : 'editor.no_more_entities')}</option>
        ${menu.map((entity) => html`<option value=${entity.entity_id}>${entity.name}</option>`)}
      </select>
    `;
  }

  const search = host.entityListState.search[key] ?? '';
  const matches = host.filterEntities(search, fits);
  return html`
    <div class="entity-search-picker">
      <input
        type="text"
        class="entity-search-input"
        placeholder=${localize('editor.select_entity')}
        aria-label=${localize('editor.select_entity')}
        .value=${search}
        @input=${(event: Event) => setSearch(host, key, (event.target as HTMLInputElement).value)}
        @blur=${() => {
          // Delay so a click on a result still lands before the list closes.
          setTimeout(() => setSearch(host, key, ''), 200);
        }}
      />
      ${
        search.length >= 2
          ? html`
              <div class="entity-search-results">
                ${
                  matches.length > 0
                    ? matches.map(
                        (entity) => html`
                          <div
                            class="entity-search-result"
                            @mousedown=${(event: Event) => {
                              event.preventDefault();
                              addEntity(host, key, entity.entity_id);
                              setSearch(host, key, '');
                            }}
                          >
                            <span class="entity-search-name">${entity.name}</span>
                            <span class="entity-search-id">${entity.entity_id}</span>
                          </div>
                        `
                      )
                    : html`<div class="entity-search-no-results">${localize('editor.no_results')}</div>`
                }
              </div>
            `
          : nothing
      }
    </div>
  `;
}

export function renderFavoritesSection(host: OptionPanelHost): TemplateResult {
  return html`
    <div class="section">
      ${renderEntityList(host, {
        key: 'favorite_entities',
        listId: 'favorites-list',
        emptyLabel: localize('editor.no_favorites'),
      })}
      <div class="description">${localize('editor.favorites_desc')}</div>
      ${toggleRow(host, 'favorites_show_state', { labelKey: 'editor.show_state', description: false })}
      ${toggleRow(host, 'favorites_hide_last_changed', { labelKey: 'editor.hide_last_changed', description: false })}

      <div class="subsection-title">${localize('editor.light_favorites')}</div>
      ${renderEntityList(host, {
        key: 'light_favorite_entities',
        listId: 'light-favorite-entities',
        emptyLabel: localize('editor.no_light_favorites'),
        accept: (entityId) => entityId.startsWith('light.'),
      })}
      <div class="description">${localize('editor.light_favorites_desc')}</div>

      <div class="subsection-title">${localize('editor.quick_actions')}</div>
      ${renderEntityList(host, {
        key: 'quick_action_entities',
        listId: 'quick-actions-list',
        emptyLabel: localize('editor.no_quick_actions'),
      })}
      <div class="description">${localize('editor.quick_actions_desc')}</div>
    </div>
  `;
}

export function renderRoomPinsSection(host: OptionPanelHost): TemplateResult {
  return html`
    <div class="section">
      ${renderEntityList(host, {
        key: 'room_pin_entities',
        listId: 'room-pins-list',
        emptyLabel: localize('editor.no_room_pins'),
        withArea: true,
      })}
      <div class="description">${unsafeHTML(localize('editor.room_pins_desc'))}</div>
      ${toggleRow(host, 'room_pins_show_state', { labelKey: 'editor.show_state', description: false })}
      ${toggleRow(host, 'room_pins_hide_last_changed', { labelKey: 'editor.hide_last_changed', description: false })}
    </div>
  `;
}
