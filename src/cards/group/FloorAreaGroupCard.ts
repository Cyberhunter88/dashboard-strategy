// ====================================================================
// FLOOR/AREA GROUP CARD — Shared base of the lights and covers groups
// ====================================================================
// Renders one flat grid or grids per floor and area. Headings and tiles
// are pooled, so frequent hass updates never rebuild the DOM.
// ====================================================================

import { LitElement, html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import type { HomeAssistant } from '../../types/homeassistant';
import type { LovelaceCardConfig } from '../../types/lovelace';
import type { Simon42StrategyConfig } from '../../types/strategy';
import { Registry } from '../../Registry';
import { groupEntityIdsByAreas, type EntityAreaGroup } from '../../utils/area-group-utils';
import {
  createHeadingCardElement,
  createTileCardElement,
  hasHassPresentationChanged,
  haveEntityMembershipChanged,
  haveEntityStatesChanged,
  placePooledCard,
  propagateHassToCards,
  prunePool,
  setPooledCardConfig,
  type LovelaceCardElement,
} from '../../utils/card-element-utils';
import { trackHassUpdate } from '../../utils/debug';
import { localize, onLanguageLoaded, setupLocalize } from '../../utils/localize';
import { isRoomNavigationAvailable } from '../../utils/room-visibility';
import { cancelTileSlots, takeTileSlot } from './tile-batches';

export interface FloorAreaGroupConfig {
  /** The full dashboard strategy config (registry, availability, sorting, navigation). */
  config?: Simon42StrategyConfig;
  group_by_floors?: boolean;
  group_by_areas?: boolean;
}

interface FloorGroup {
  floorId: string | null;
  floorName: string;
  floorIcon: string;
  entityIds: string[];
}

export abstract class FloorAreaGroupCard<Config extends FloorAreaGroupConfig> extends LitElement {
  static properties = {
    hass: { attribute: false },
  };

  public hass?: HomeAssistant;
  protected _config!: Config;
  private _sourceIds: Set<string> | null = null;
  private _areaForEntity = new Map<string, string | null>();
  private _placedKey = '';
  /** Some tiles wait for a later frame. */
  private _tilesMissing = false;
  private readonly _resumeTiles = (): void => this._placeCards();
  private _renderedIds: string[] = [];
  private _renderedKey = '';
  private _floorGroups: FloorGroup[] = [];
  private _areaGroups: EntityAreaGroup[] = [];

  // Reusable card pools
  protected readonly _tileCards = new Map<string, LovelaceCardElement>();
  private _headingCard: LovelaceCardElement | null = null;
  private readonly _floorHeadingCards = new Map<string, LovelaceCardElement>();
  private readonly _areaHeadingCards = new Map<string, LovelaceCardElement>();
  private _unsubscribeLanguage?: () => void;

  /** Entity domain; also names the CSS classes and the debug counter. */
  protected abstract readonly domain: 'light' | 'cover';

  /** All entities the card may show, regardless of their current state. */
  protected abstract getSourceIds(hass: HomeAssistant): string[];
  /** The source entities that match the group right now, in display order. */
  protected abstract getRelevantIds(hass: HomeAssistant, sourceIds: ReadonlySet<string>): string[];
  /** Changes only when headings or tiles have to be placed or configured again. */
  protected abstract getRenderKey(hass: HomeAssistant, entityIds: string[]): string;
  protected abstract buildHeadingConfig(entityIds: string[], label?: string, icon?: string): LovelaceCardConfig;
  protected abstract buildTileConfig(hass: HomeAssistant, entityId: string): LovelaceCardConfig;
  protected abstract renderGrid(grid: HTMLElement, entityIds: string[]): void;

  protected getMembershipCandidates(): Iterable<string> {
    return Registry.getVisibleCandidateIdsForDomain(this.domain);
  }

  protected pruneTiles(activeIds: Set<string>): void {
    prunePool(this._tileCards, activeIds);
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // Translations other than English load on demand; refresh once they arrive.
    this._unsubscribeLanguage = onLanguageLoaded(() => {
      this._placedKey = '';
      this.requestUpdate();
    });
    // Tiles still missing when the view was left are added now.
    if (this._tilesMissing) this._placeCards();
  }

  override disconnectedCallback(): void {
    this._unsubscribeLanguage?.();
    this._unsubscribeLanguage = undefined;
    cancelTileSlots(this._resumeTiles);
    super.disconnectedCallback();
  }

  setConfig(config: Config): void {
    this._config = config;
    this._resetSources();
    this._renderedIds = [];
    this._renderedKey = '';
    this._floorGroups = [];
    this._areaGroups = [];
    this.requestUpdate();
  }

  getCardSize(): number {
    return Math.ceil((this._sourceIds?.size ?? 0) / 3) + 1;
  }

  // -- Updates ----------------------------------------------------------

  private _resetSources(): void {
    this._sourceIds = null;
    this._areaForEntity.clear();
    this._placedKey = '';
  }

  /** True when registry data, membership or presentation changed, not only states. */
  private _haveSourcesChanged(oldHass: HomeAssistant | undefined, hass: HomeAssistant): boolean {
    return (
      hasHassPresentationChanged(oldHass, hass) ||
      haveEntityMembershipChanged(oldHass, hass, this.getMembershipCandidates()) ||
      !oldHass ||
      oldHass.entities !== hass.entities ||
      oldHass.devices !== hass.devices ||
      (this._config.group_by_floors === true && oldHass.floors !== hass.floors) ||
      (this._config.group_by_areas === true && oldHass.areas !== hass.areas)
    );
  }

  protected override shouldUpdate(changedProps: PropertyValues): boolean {
    if (!changedProps.has('hass') || !this.hass) return true;
    const oldHass = changedProps.get('hass') as HomeAssistant | undefined;
    if (!this._sourceIds || this._haveSourcesChanged(oldHass, this.hass)) return true;
    return haveEntityStatesChanged(oldHass, this.hass, this._sourceIds);
  }

  protected override willUpdate(changedProps: PropertyValues): void {
    if (!this.hass) return;
    trackHassUpdate(`${this.domain}s-group`);
    setupLocalize(this.hass);

    if (this._haveSourcesChanged(changedProps.get('hass') as HomeAssistant | undefined, this.hass)) {
      Registry.initialize(this.hass, this._config.config || {});
      this._resetSources();
    }
    if (!this._sourceIds) {
      if (!Registry.initialized) return;
      this._sourceIds = new Set(this.getSourceIds(this.hass));
    }
    propagateHassToCards(
      this.hass,
      this._headingCard,
      this._floorHeadingCards.values(),
      this._areaHeadingCards.values(),
      this._tileCards.values()
    );
  }

  // -- Grouping ---------------------------------------------------------

  private _getAreaForEntity(entityId: string): string | null {
    const cached = this._areaForEntity.get(entityId);
    if (cached !== undefined) return cached;
    const entity = Registry.getEntity(entityId);
    // Child devices inherit the area of their parent (same as room views).
    const areaId = entity?.area_id || (entity?.device_id ? Registry.getDeviceAreaId(entity.device_id) : null) || null;
    this._areaForEntity.set(entityId, areaId);
    return areaId;
  }

  private _groupByFloors(hass: HomeAssistant, entityIds: string[]): FloorGroup[] {
    const floorByArea = new Map(Registry.areas.map((area) => [area.area_id, area.floor_id ?? null]));
    const byFloor = new Map<string | null, string[]>();
    for (const entityId of entityIds) {
      const areaId = this._getAreaForEntity(entityId);
      const floorId = areaId ? (floorByArea.get(areaId) ?? null) : null;
      const group = byFloor.get(floorId);
      if (group) group.push(entityId);
      else byFloor.set(floorId, [entityId]);
    }

    // hass.floors keeps the user-defined order of HA's "Reorder areas and
    // floors" dialog; entities without a floor come last.
    return [...Object.keys(hass.floors), null].flatMap((floorId) => {
      const ids = byFloor.get(floorId);
      if (!ids) return [];
      const floor = floorId ? hass.floors[floorId] : null;
      return [
        {
          floorId,
          floorName: floor?.name || localize('lights.floor_other'),
          floorIcon: floor?.icon || 'mdi:home-outline',
          entityIds: ids,
        },
      ];
    });
  }

  private _groupByAreas(hass: HomeAssistant, entityIds: string[]): EntityAreaGroup[] {
    return groupEntityIdsByAreas(
      hass,
      this._config.config || {},
      entityIds,
      (entityId) => this._getAreaForEntity(entityId),
      localize(`${this.domain}s.no_area`)
    );
  }

  private _floorKey(floorId: string | null): string {
    return floorId ?? '_none';
  }

  private _areaKey(areaId: string | null, floorId?: string | null): string {
    return `${floorId ?? '_all'}__${areaId ?? '_none'}`;
  }

  // -- Rendering --------------------------------------------------------

  private _areaTemplates(groups: EntityAreaGroup[], floorId?: string | null): TemplateResult[] {
    return groups.map((group) => {
      const key = this._areaKey(group.areaId, floorId);
      return html`<div class="area-section">
        <div id=${`area-heading-${key}`}></div>
        <div class="${this.domain}-grid" id=${`area-grid-${key}`}></div>
      </div>`;
    });
  }

  private _bodyTemplate(hass: HomeAssistant): TemplateResult | TemplateResult[] {
    if (this._config.group_by_floors) {
      return this._floorGroups.map((group) => {
        const key = this._floorKey(group.floorId);
        return html`<div class="floor-section">
          <div id=${`floor-heading-${key}`}></div>
          ${
            this._config.group_by_areas
              ? this._areaTemplates(this._groupByAreas(hass, group.entityIds), group.floorId)
              : html`<div class="${this.domain}-grid" id=${`floor-grid-${key}`}></div>`
          }
        </div>`;
      });
    }
    if (this._config.group_by_areas) return this._areaTemplates(this._areaGroups);
    return html`<div class="${this.domain}-grid" id="grid"></div>`;
  }

  protected override render(): TemplateResult | typeof nothing {
    if (!this.hass || !this._sourceIds) return nothing;
    const { group_by_floors: byFloors, group_by_areas: byAreas } = this._config;
    const entityIds = this.getRelevantIds(this.hass, this._sourceIds);
    this._renderedIds = entityIds;
    this._renderedKey = this.getRenderKey(this.hass, entityIds);
    this._floorGroups = byFloors ? this._groupByFloors(this.hass, entityIds) : [];
    this._areaGroups = byAreas && !byFloors ? this._groupByAreas(this.hass, entityIds) : [];
    this.hidden = entityIds.length === 0;
    if (this.hidden) return nothing;

    return html`<div class="${this.domain}s-section">
      <div id="heading"></div>
      ${this._bodyTemplate(this.hass)}
    </div>`;
  }

  protected override updated(changedProps: PropertyValues): void {
    super.updated(changedProps);
    if (!this.hass || !this._sourceIds || this._placedKey === this._renderedKey) return;
    this._placedKey = this._renderedKey;
    this._placeCards();
  }

  private _placeCards(): void {
    const { hass } = this;
    this._tilesMissing = false;
    if (!hass || this._renderedIds.length === 0) return;

    this._headingCard ??= createHeadingCardElement();
    this._placeHeading('heading', this._headingCard, this.buildHeadingConfig(this._renderedIds));

    const floorKeys = new Set<string>();
    const areaKeys = new Set<string>();
    if (this._config.group_by_floors) {
      for (const group of this._floorGroups) {
        const key = this._floorKey(group.floorId);
        floorKeys.add(key);
        this._placeHeading(
          `floor-heading-${key}`,
          this._pooledHeading(this._floorHeadingCards, key),
          this._config.group_by_areas
            ? { type: 'heading', heading: group.floorName, heading_style: 'title', icon: group.floorIcon }
            : this.buildHeadingConfig(group.entityIds, group.floorName, group.floorIcon)
        );
        if (this._config.group_by_areas) {
          this._placeAreas(hass, this._groupByAreas(hass, group.entityIds), group.floorId, areaKeys);
        } else {
          this._placeGrid(`floor-grid-${key}`, group.entityIds);
        }
      }
    } else if (this._config.group_by_areas) {
      this._placeAreas(hass, this._areaGroups, undefined, areaKeys);
    } else {
      this._placeGrid('grid', this._renderedIds);
    }

    this.pruneTiles(new Set(this._renderedIds));
    prunePool(this._floorHeadingCards, floorKeys);
    prunePool(this._areaHeadingCards, areaKeys);
  }

  // -- Pooled cards -----------------------------------------------------

  /** Renders a pooled heading into its slot; unchanged configs are not set again. */
  private _placeHeading(slotId: string, card: LovelaceCardElement, config: LovelaceCardConfig): void {
    const slot = this.shadowRoot?.getElementById(slotId);
    if (!slot) return;
    setPooledCardConfig(card, config);
    card.hass = this.hass;
    placePooledCard(slot, card);
  }

  private _pooledHeading(pool: Map<string, LovelaceCardElement>, key: string): LovelaceCardElement {
    let card = pool.get(key);
    if (!card) {
      card = createHeadingCardElement();
      pool.set(key, card);
    }
    return card;
  }

  private _placeGrid(gridId: string, entityIds: string[]): void {
    const grid = this.shadowRoot?.getElementById(gridId);
    if (grid) this.renderGrid(grid, entityIds);
  }

  private _placeAreas(
    hass: HomeAssistant,
    groups: EntityAreaGroup[],
    floorId: string | null | undefined,
    activeKeys: Set<string>
  ): void {
    for (const group of groups) {
      const key = this._areaKey(group.areaId, floorId);
      activeKeys.add(key);
      this._placeHeading(`area-heading-${key}`, this._pooledHeading(this._areaHeadingCards, key), {
        type: 'heading',
        heading: group.areaName,
        heading_style: 'subtitle',
        ...(group.areaId && isRoomNavigationAvailable(this._config.config || {}, hass, group.areaId)
          ? { tap_action: { action: 'navigate', navigation_path: group.areaId } }
          : {}),
      });
      this._placeGrid(`area-grid-${key}`, group.entityIds);
    }
  }

  /** Undefined while a new tile has to wait for a later frame. */
  protected getTileCard(entityId: string): LovelaceCardElement | undefined {
    const pooled = this._tileCards.get(entityId);
    if (!pooled && !takeTileSlot(this._resumeTiles)) {
      this._tilesMissing = true;
      return undefined;
    }
    const card = pooled ?? createTileCardElement();
    card.hass = this.hass;
    setPooledCardConfig(card, this.buildTileConfig(this.hass!, entityId));
    this._tileCards.set(entityId, card);
    return card;
  }
}
