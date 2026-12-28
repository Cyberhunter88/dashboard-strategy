// ====================================================================
// Rooms — area list, room options, entity and badge selection
// ====================================================================

import type { AreaDisplayType, StackKey } from '../../types/strategy';
import { DEFAULT_STACKS_ORDER } from '../../types/strategy';
import { isDefaultShowName } from '../../utils/badge-utils';
import { mergeStacksOrder } from '../../utils/name-utils';
import { setAreaDisplayTypeOverride, setGlobalAreaDisplayType } from '../area-display-options';
import { loadAreaEditorData, type AreaEditorData } from '../area-editor-data';
import {
  setAreaNavPinned,
  setAreaOrder,
  setAreaVisible,
  setBadgeAdditional,
  setBadgeShowName,
  setGroupEntitiesVisible,
  setGroupEntityVisible,
  updateAreaOptions,
} from '../area-options-config';
import { resolveAreaOrder } from '../area-order';
import { createDragSortHandlers, moveKey } from '../drag-sort';
import type { AreaCardsController } from './area-cards-controller';
import { EditorController, type EditorCore } from './editor-controller';

export class RoomsController extends EditorController {
  _expandedAreas = new Set<string>();
  _expandedGroups = new Map<string, Set<string>>();
  /** Loaded area entities; avoids collecting them again on every render. */
  readonly _areaEntitiesCache = new Map<string, AreaEditorData>();

  constructor(
    editor: EditorCore,
    readonly cards: AreaCardsController,
    /** Called when area visibility or order changes. */
    private readonly onAreasChanged: () => void,
    /** Jumps to the editor section of a config path. */
    readonly openLocation: (path: string) => Promise<void>
  ) {
    super(editor);
  }

  // -- Area data --------------------------------------------------------

  _loadAreaEntities(areaId: string): void {
    if (!this._hass) return;
    this._areaEntitiesCache.set(areaId, loadAreaEditorData(areaId, this._hass, this._config));
    this.requestUpdate();
  }

  /** Re-read the options of a loaded area; its entity groups stay in place. */
  private _refreshAreaCache(areaId: string): void {
    const loaded = this._areaEntitiesCache.get(areaId);
    if (!this._hass || !loaded) return;
    this._areaEntitiesCache.set(areaId, loadAreaEditorData(areaId, this._hass, this._config, loaded.groupedEntities));
  }

  /** Registry data changed: reload every open area. */
  reloadExpanded(): void {
    this._areaEntitiesCache.clear();
    for (const areaId of this._expandedAreas) this._loadAreaEntities(areaId);
  }

  expandArea(areaId: string): void {
    this._expandedAreas = new Set([...this._expandedAreas, areaId]);
    if (!this._areaEntitiesCache.has(areaId)) this._loadAreaEntities(areaId);
  }

  // -- Areas ------------------------------------------------------------

  _areaVisibilityChanged(areaId: string, isVisible: boolean): void {
    if (!this._hass) return;
    if (!isVisible) {
      // Collapse area when hidden
      this._expandedAreas.delete(areaId);
      this._expandedGroups.delete(areaId);
      this._areaEntitiesCache.delete(areaId);
    }
    this.onAreasChanged();
    this._applyConfig(setAreaVisible(this._config, areaId, isVisible));
  }

  _areaNavPinChanged(areaId: string, isPinned: boolean): void {
    this._applyConfig(setAreaNavPinned(this._config, areaId, isPinned));
  }

  _globalAreaDisplayTypeChanged(displayType: AreaDisplayType): void {
    const newConfig = setGlobalAreaDisplayType(this._config, displayType);
    this._applyConfig(newConfig);
  }

  _areaDisplayTypeOverrideChanged(areaId: string, displayType: AreaDisplayType | ''): void {
    const newConfig = setAreaDisplayTypeOverride(this._config, areaId, displayType || undefined);
    this._applyConfig(newConfig);
  }

  _toggleAreaExpand(e: Event, areaId: string): void {
    e.stopPropagation();

    const newExpandedAreas = new Set(this._expandedAreas);

    if (newExpandedAreas.has(areaId)) {
      newExpandedAreas.delete(areaId);
      const newExpandedGroups = new Map(this._expandedGroups);
      newExpandedGroups.delete(areaId);
      this._expandedGroups = newExpandedGroups;
    } else {
      newExpandedAreas.add(areaId);
      // Load entities if not cached
      if (!this._areaEntitiesCache.has(areaId)) {
        this._loadAreaEntities(areaId);
      }
    }

    this._expandedAreas = newExpandedAreas;
    this.requestUpdate();
  }

  _toggleGroupExpand(areaId: string, groupKey: string): void {
    const newExpandedGroups = new Map(this._expandedGroups);
    const areaGroups = new Set(newExpandedGroups.get(areaId) || []);

    if (areaGroups.has(groupKey)) {
      areaGroups.delete(groupKey);
    } else {
      areaGroups.add(groupKey);
    }

    if (areaGroups.size > 0) {
      newExpandedGroups.set(areaId, areaGroups);
    } else {
      newExpandedGroups.delete(areaId);
    }

    this._expandedGroups = newExpandedGroups;
    this.requestUpdate();
  }

  // -- Entities and badges ----------------------------------------------

  _groupVisibilityChanged(areaId: string, group: string, isVisible: boolean, entities: string[]): void {
    if (!this._hass) return;
    this._applyConfig(setGroupEntitiesVisible(this._config, areaId, group, entities, isVisible));
    this._refreshAreaCache(areaId);
  }

  _entityVisibilityChanged(areaId: string, group: string, entityId: string, isVisible: boolean): void {
    if (!this._hass) return;

    // Handle badge additional entities
    if (group === 'badges_additional') {
      this._badgeAdditionalChanged(areaId, entityId, isVisible);
      return;
    }

    // Handle badge show_name toggle
    if (group === 'badges_show_name') {
      this._badgeShowNameChanged(areaId, entityId, isVisible);
      return;
    }

    this._applyConfig(setGroupEntityVisible(this._config, areaId, group, entityId, isVisible));
    this._refreshAreaCache(areaId);
  }

  _badgeAdditionalChanged(areaId: string, entityId: string, isAdd: boolean): void {
    if (!this._config) return;
    this._applyConfig(setBadgeAdditional(this._config, areaId, entityId, isAdd));
    this._refreshAreaCache(areaId);
  }

  _badgeShowNameChanged(areaId: string, entityId: string, showName: boolean): void {
    if (!this._config || !this._hass) return;
    const deviceClass = this._hass.states[entityId]?.attributes?.device_class as string | undefined;
    this._applyConfig(setBadgeShowName(this._config, areaId, entityId, showName, isDefaultShowName(deviceClass)));
    this._refreshAreaCache(areaId);
  }

  _addBadgeFromPicker(e: Event, areaId: string): void {
    e.stopPropagation();
    const picker = this.editor.shadowRoot!.querySelector(
      `.badge-entity-picker[data-area-id="${areaId}"]`
    ) as HTMLSelectElement | null;
    if (!picker || !picker.value) return;

    const entityId = picker.value;
    this._badgeAdditionalChanged(areaId, entityId, true);
    picker.value = '';
  }

  // -- Sorting ----------------------------------------------------------

  _getStacksOrder(areaId: string): StackKey[] {
    return mergeStacksOrder(this._config.areas_options?.[areaId]?.stacks_order);
  }

  _updateStacksOrder(areaId: string, newOrder: StackKey[]): void {
    const isDefault = newOrder.join('|') === DEFAULT_STACKS_ORDER.join('|');
    this._applyConfig(
      updateAreaOptions(this._config, areaId, (options) => {
        if (isDefault) delete options.stacks_order;
        else options.stacks_order = newOrder;
        return options;
      })
    );
  }

  private _getAreaOrder(): string[] {
    if (!this._hass) return [];
    return resolveAreaOrder(
      Object.values(this._hass.areas || {}),
      this.editor._getNormalizedAreasDisplay()?.order ?? []
    );
  }

  private _updateAreaOrder(newOrder: string[]): void {
    this.onAreasChanged();
    this._applyConfig(setAreaOrder(this._config, newOrder));
  }

  readonly areaDragSort = createDragSortHandlers({
    itemSelector: '.area-item',
    keyOf: (item) => item.dataset.areaId,
    clearScope: () => this.editor.shadowRoot?.querySelector('#area-list'),
    // The new order comes from the config state, never from the DOM.
    onReorder: (draggedAreaId, dropAreaId) => {
      const newOrder = moveKey(this._getAreaOrder(), (id) => id, draggedAreaId, dropAreaId);
      if (newOrder) this._updateAreaOrder(newOrder);
    },
  });

  readonly stackDragSort = createDragSortHandlers({
    itemSelector: '.section-order-item',
    keyOf: (item) => item.dataset.stackKey,
    clearScope: () => this.editor.shadowRoot,
    onReorder: (draggedKey, dropKey, dropTarget) => {
      const areaId = dropTarget.dataset.areaId;
      if (!areaId) return;
      const newOrder = moveKey(this._getStacksOrder(areaId), (key) => key, draggedKey, dropKey);
      if (newOrder) this._updateStacksOrder(areaId, newOrder);
    },
  });
}
