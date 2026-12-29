// ====================================================================
// Status tiles panel — which tiles appear and in which order
// ====================================================================
// One list for the house status and the summaries block, so a tile is
// switched in exactly one place.
// ====================================================================

import { html, nothing, type TemplateResult } from 'lit';

import { Registry } from '../../Registry';
import { usesHouseStatus } from '../../utils/house-status-utils';
import { localize } from '../../utils/localize';
import { getStatusTileOrder, STATUS_TILES, type StatusTileMeta } from '../../utils/status-tiles';
import { createDragSortHandlers, moveKey, type DragSortHandlers } from '../drag-sort';
import { renderEntityPicker } from './EntityListPanel';
import { isOptionEnabled, selectRow, toggleRow, type OptionPanelHost } from './option-panel-host';

function hasLocks(host: OptionPanelHost): boolean {
  return Object.keys(host.hass?.states ?? {}).some(
    (id) => id.startsWith('lock.') && !(Registry.initialized && Registry.isExcludedByLabel(id))
  );
}

function visibleKeys(host: OptionPanelHost): string[] {
  const houseStatus = usesHouseStatus(host.config);
  const builtIn = new Map<string, StatusTileMeta>(STATUS_TILES.map((meta) => [meta.key, meta]));
  return getStatusTileOrder(host.config).filter((key) => {
    const meta = builtIn.get(key);
    if (!meta) return houseStatus;
    if (meta.houseStatusOnly && !houseStatus) return false;
    // The security tile names open windows, so their own tile only matters without it.
    if (key === 'windows') return host.config.show_security_summary === false;
    return key !== 'locks' || hasLocks(host);
  });
}

function moveTile(host: OptionPanelHost, from: string, to: string): void {
  // Computed on the full order, so tiles that are not listed right now keep their place.
  const order = moveKey(getStatusTileOrder(host.config), (key) => key, from, to);
  if (order) host.setOption('status_tile_order', order, undefined);
}

function removeEntity(host: OptionPanelHost, entityId: string): void {
  host.update((config) => {
    const entities = (config.status_tile_entities ?? []).filter((id) => id !== entityId);
    if (entities.length > 0) config.status_tile_entities = entities;
    else delete config.status_tile_entities;
    if (!config.status_tile_order) return;
    config.status_tile_order = config.status_tile_order.filter((key) => key !== entityId);
  });
}

// The drag state lives in the handlers, so they must survive a re-render.
const dragHandlers = new WeakMap<OptionPanelHost, DragSortHandlers>();

function getDragHandlers(host: OptionPanelHost): DragSortHandlers {
  let handlers = dragHandlers.get(host);
  if (!handlers) {
    handlers = createDragSortHandlers({
      itemSelector: '.status-tile',
      keyOf: (item) => item.dataset.tileKey,
      clearScope: () => (host.editor as unknown as Element).shadowRoot,
      onReorder: (dragged, drop) => moveTile(host, dragged, drop),
    });
    dragHandlers.set(host, handlers);
  }
  return handlers;
}

function renderTile(host: OptionPanelHost, key: string, index: number, keys: string[]): TemplateResult {
  const meta = STATUS_TILES.find((tile) => tile.key === key);
  const drag = getDragHandlers(host);
  const name = meta
    ? localize(`editor.${meta.flag}`)
    : (host.entityOptions().find((entity) => entity.entity_id === key)?.name ?? key);
  // Without an alarm system there is nothing to switch on.
  const missingAlarm = key === 'alarm' && !host.config.alarm_entity;
  const move = (step: -1 | 1) => html`
    <button
      type="button"
      class="stack-move-button"
      ?disabled=${keys[index + step] === undefined}
      aria-label=${`${name}: ${localize(step === -1 ? 'editor.move_up' : 'editor.move_down')}`}
      @click=${() => moveTile(host, key, keys[index + step])}
    >
      <ha-icon icon=${step === -1 ? 'mdi:arrow-up' : 'mdi:arrow-down'}></ha-icon>
    </button>
  `;
  return html`
    <div
      class="section-order-item status-tile"
      data-tile-key=${key}
      draggable="true"
      @dragstart=${drag.onDragStart}
      @dragend=${drag.onDragEnd}
      @dragover=${drag.onDragOver}
      @dragleave=${drag.onDragLeave}
      @drop=${drag.onDrop}
    >
      <span class="drag-handle"><ha-icon icon="mdi:drag"></ha-icon></span>
      ${
        meta
          ? html`<ha-icon class="section-icon" icon=${meta.icon}></ha-icon>`
          : html`<ha-icon class="section-icon" icon="mdi:shape-outline"></ha-icon>`
      }
      ${
        meta
          ? host.checkbox(
              meta.flag.replace(/_/g, '-'),
              name,
              !missingAlarm && isOptionEnabled(host.config, meta.flag, meta.defaultOn),
              (checked) => host.toggle(meta.flag, checked, meta.defaultOn),
              missingAlarm
            )
          : html`
              <span class="section-label">${name}</span>
              <button
                type="button"
                class="btn-remove"
                aria-label=${`${name}: ${localize('editor.remove_entity')}`}
                @click=${() => removeEntity(host, key)}
              >
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
            `
      }
      <span class="status-tile-moves">${move(-1)}${move(1)}</span>
    </div>
  `;
}

export function renderSummariesPanel(host: OptionPanelHost): TemplateResult {
  const houseStatus = usesHouseStatus(host.config);
  const keys = visibleKeys(host);
  return html`
    <div class="section">
      <div class="description">${localize('editor.summaries_desc')}</div>
      <div class="section-order-list" id="status-tile-order" tabindex="-1">
        ${keys.map((key, index) => renderTile(host, key, index, keys))}
      </div>
      ${
        houseStatus
          ? html`
              ${
                host.config.alarm_entity
                  ? nothing
                  : html`<div class="description list-hint">${localize('editor.alarm_tile_hint')}</div>`
              }
              <div class="subsection-title">${localize('editor.status_tile_entities')}</div>
              ${renderEntityPicker(host, { key: 'status_tile_entities' })}
              <div class="description">${localize('editor.status_tile_entities_desc')}</div>
            `
          : html`
              <div class="subsection-title">${localize('editor.arrangement')}</div>
              ${selectRow(
                'summaries-columns',
                localize('editor.tiles_per_row'),
                String(host.config.summaries_columns || 2),
                [
                  { value: '2', label: '2' },
                  { value: '4', label: '4' },
                ],
                (value) =>
                  host.update((config) => {
                    if (value === '4') config.summaries_columns = 4;
                    else delete config.summaries_columns;
                  })
              )}
              ${toggleRow(host, 'compact_overview_summaries')}
            `
      }
    </div>
  `;
}
