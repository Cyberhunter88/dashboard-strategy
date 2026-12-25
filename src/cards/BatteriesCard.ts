// ====================================================================
// BATTERIES CARD — Reactive battery status overview with pooled tiles
// ====================================================================

import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import type { HomeAssistant } from '../types/homeassistant';
import type { Simon42StrategyConfig } from '../types/strategy';
import { Registry } from '../Registry';
import { trackHassUpdate } from '../utils/debug';
import { localize, onLanguageLoaded, setupLocalize } from '../utils/localize';
import { getBatteryEntities } from '../utils/entity-filter';
import { getBatteryStatus, type BatteryStatus } from '../utils/battery-utils';
import { getEntityDisplayName } from '../utils/name-utils';
import { groupEntityIdsByAreas } from '../utils/area-group-utils';
import { isRoomNavigationAvailable } from '../utils/room-visibility';
import { buildAdaptiveTileCardConfig } from '../utils/tile-card-utils';
import {
  createHeadingCardElement,
  createTileCardElement,
  haveEntityStatesChanged,
  hasHassPresentationChanged,
  haveEntityMembershipChanged,
  setPooledCardConfig,
  propagateHassToCards,
  type LovelaceCardElement,
} from '../utils/card-element-utils';

interface BatteriesCardConfig {
  config?: Simon42StrategyConfig;
}

type BatteryGroups = Record<BatteryStatus, string[]>;

interface BatteryAreaGroup {
  areaId: string | null;
  areaName: string;
  entities: string[];
}

type BatteryAreaGroups = Record<BatteryStatus, BatteryAreaGroup[]>;

const BATTERY_STATUSES: BatteryStatus[] = ['critical', 'low', 'good'];
const STATUS_EMOJI: Record<BatteryStatus, string> = {
  critical: '🔴',
  low: '🟡',
  good: '🟢',
};
const STATUS_COLOR: Record<BatteryStatus, string> = {
  critical: 'red',
  low: 'yellow',
  good: 'green',
};
const INACTIVE_COLOR_PROPERTY = '--state-inactive-color';

class DashboardStrategyBatteriesCard extends LitElement {
  private _unsubscribeLanguage?: () => void;

  override connectedCallback(): void {
    super.connectedCallback();
    // Translations other than English load on demand; refresh once they arrive.
    this._unsubscribeLanguage = onLanguageLoaded(() => {
      this._lastLayoutKey = '';
      this.requestUpdate();
    });
  }

  override disconnectedCallback(): void {
    this._unsubscribeLanguage?.();
    this._unsubscribeLanguage = undefined;
    super.disconnectedCallback();
  }

  static properties = {
    hass: { attribute: false },
  };

  public hass?: HomeAssistant;
  private _config: Simon42StrategyConfig = {};
  private _sourceIds: Set<string> | null = null;
  private _renderedGroups: BatteryGroups = this._emptyGroups();
  private _renderedAreaGroups: BatteryAreaGroups = this._emptyAreaGroups();
  private _lastLayoutKey = '';
  /** Membership result of the current update cycle (computed once in shouldUpdate). */
  private _pendingMembershipChanged: boolean | null = null;
  private _tileCards = new Map<string, LovelaceCardElement>();
  private _tileStatuses = new Map<string, BatteryStatus>();
  private _headingCards = new Map<BatteryStatus, LovelaceCardElement>();
  private _areaHeadingCards = new Map<string, LovelaceCardElement>();

  static styles = css`
    :host {
      display: block;
      width: 100%;
    }
    .groups {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 320px), 1fr));
      gap: 16px;
      align-items: start;
    }
    .group {
      display: flex;
      flex-direction: column;
      gap: 8px;
      min-width: 0;
    }
    .tiles {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
      gap: 8px;
    }
    .area-group {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
  `;

  setConfig(config: BatteriesCardConfig): void {
    if (config.config === this._config) return;
    this._config = config.config || {};
    this._sourceIds = null;
    this._lastLayoutKey = '';
    this._clearCardPool();
    this.requestUpdate();
  }

  getGridOptions() {
    return { columns: 'full', rows: 'auto' } as const;
  }

  protected shouldUpdate(changedProps: PropertyValues): boolean {
    this._pendingMembershipChanged = null;
    if (!changedProps.has('hass') || !this.hass) return true;

    const oldHass = changedProps.get('hass') as HomeAssistant | undefined;
    if (hasHassPresentationChanged(oldHass, this.hass)) return true;
    this._pendingMembershipChanged = this._hasMembershipChanged(oldHass, this.hass);
    if (this._pendingMembershipChanged) return true;
    if (!oldHass || oldHass.entities !== this.hass.entities || oldHass.devices !== this.hass.devices) return true;
    if (this._config.group_batteries_by_areas === true && oldHass.areas !== this.hass.areas) return true;
    if (!this._sourceIds) return true;
    return haveEntityStatesChanged(oldHass, this.hass, this._sourceIds);
  }

  protected willUpdate(changedProps: PropertyValues): void {
    if (!this.hass) return;

    trackHassUpdate('batteries-card');
    const oldHass = changedProps.get('hass') as HomeAssistant | undefined;
    setupLocalize(this.hass);
    if (oldHass && this._config.group_batteries_by_areas === true && oldHass.areas !== this.hass.areas) {
      this._lastLayoutKey = '';
    }
    const membershipChanged = this._pendingMembershipChanged ?? this._hasMembershipChanged(oldHass, this.hass);
    this._pendingMembershipChanged = null;
    if (hasHassPresentationChanged(oldHass, this.hass) || membershipChanged) {
      Registry.initialize(this.hass, this._config);
      this._sourceIds = null;
      this._lastLayoutKey = '';
      this._tileStatuses.clear();
    }

    if (!this._sourceIds) {
      this._sourceIds = new Set(getBatteryEntities(this.hass, this._config));
    }

    propagateHassToCards(
      this.hass,
      this._headingCards.values(),
      this._areaHeadingCards.values(),
      this._tileCards.values()
    );
  }

  protected render() {
    if (!this.hass || !this._sourceIds) return nothing;

    this._renderedGroups = this._groupBatteries();
    this._renderedAreaGroups = this._groupBatteriesByAreas(this._renderedGroups);
    const visibleStatuses = BATTERY_STATUSES.filter((status) => this._renderedGroups[status].length > 0);
    if (visibleStatuses.length === 0) return nothing;

    return html`
      <div class="groups">
        ${visibleStatuses.map(
          (status) => html`
            <section class="group">
              <div id=${`heading-${status}`}></div>
              ${
                this._config.group_batteries_by_areas === true
                  ? this._renderedAreaGroups[status].map((group) => {
                      const key = this._areaKey(status, group.areaId);
                      return html`<div class="area-group">
                        <div id=${`area-heading-${key}`}></div>
                        <div class="tiles" id=${`tiles-${key}`}></div>
                      </div>`;
                    })
                  : html`<div class="tiles" id=${`tiles-${status}`}></div>`
              }
            </section>
          `
        )}
      </div>
    `;
  }

  protected updated(changedProps: PropertyValues): void {
    super.updated(changedProps);
    if (!this.hass || !this._sourceIds) return;

    // A state can change within its group (unavailable → off), so this must not depend on the layout key.
    for (const [entityId, card] of this._tileCards) this._applyInactiveColor(card, entityId);

    const layoutKey = `${this._config.group_batteries_by_areas === true}|${BATTERY_STATUSES.map(
      (status) =>
        `${status}:${JSON.stringify(this._renderedGroups[status].map((id) => [id, this._getTileName(id), this.hass?.states[id]?.attributes.supported_features]))}`
    ).join('|')}`;
    if (layoutKey === this._lastLayoutKey) return;
    this._lastLayoutKey = layoutKey;

    const activeIds = new Set<string>();
    const activeAreaKeys = new Set<string>();
    for (const status of BATTERY_STATUSES) {
      const entities = this._renderedGroups[status];
      if (entities.length === 0) continue;

      const headingSlot = this.shadowRoot?.getElementById(`heading-${status}`);
      if (headingSlot) {
        const heading = this._getOrCreateHeading(status);
        heading.hass = this.hass;
        heading.setConfig(this._buildHeadingConfig(status, entities.length));
        headingSlot.replaceChildren(heading);
      }

      if (this._config.group_batteries_by_areas === true) {
        for (const areaGroup of this._renderedAreaGroups[status]) {
          const key = this._areaKey(status, areaGroup.areaId);
          activeAreaKeys.add(key);
          const areaHeadingSlot = this.shadowRoot?.getElementById(`area-heading-${key}`);
          if (areaHeadingSlot) {
            const areaHeading = this._getOrCreateAreaHeading(key);
            areaHeading.hass = this.hass;
            areaHeading.setConfig({
              type: 'heading',
              heading: areaGroup.areaName,
              heading_style: 'subtitle',
              ...(areaGroup.areaId && isRoomNavigationAvailable(this._config, this.hass, areaGroup.areaId)
                ? { tap_action: { action: 'navigate', navigation_path: areaGroup.areaId } }
                : {}),
            });
            areaHeadingSlot.replaceChildren(areaHeading);
          }
          const tilesSlot = this.shadowRoot?.getElementById(`tiles-${key}`);
          if (!tilesSlot) continue;
          for (const entityId of areaGroup.entities) {
            activeIds.add(entityId);
            tilesSlot.appendChild(this._getOrCreateTile(entityId, status));
          }
        }
      } else {
        const tilesSlot = this.shadowRoot?.getElementById(`tiles-${status}`);
        if (!tilesSlot) continue;
        for (const entityId of entities) {
          activeIds.add(entityId);
          tilesSlot.appendChild(this._getOrCreateTile(entityId, status));
        }
      }
    }
    for (const [key, card] of this._areaHeadingCards) {
      if (activeAreaKeys.has(key)) continue;
      card.remove();
      this._areaHeadingCards.delete(key);
    }

    for (const [entityId, card] of this._tileCards) {
      if (activeIds.has(entityId)) continue;
      card.remove();
      this._tileCards.delete(entityId);
      this._tileStatuses.delete(entityId);
    }
  }

  private _emptyGroups(): BatteryGroups {
    return { critical: [], low: [], good: [] };
  }

  /** Checks the Registry's candidate lists in place; no per-update array copies. */
  private _hasMembershipChanged(oldHass: HomeAssistant | undefined, hass: HomeAssistant): boolean {
    return haveEntityMembershipChanged(
      oldHass,
      hass,
      Registry.getVisibleCandidateIdsForDomain('sensor'),
      Registry.getVisibleCandidateIdsForDomain('binary_sensor')
    );
  }

  private _emptyAreaGroups(): BatteryAreaGroups {
    return { critical: [], low: [], good: [] };
  }

  private _areaKey(status: BatteryStatus, areaId: string | null): string {
    return `${status}-${areaId ?? '_none'}`;
  }

  private _getAreaIdForEntity(entityId: string): string | null {
    const entity = Registry.getEntity(entityId);
    if (entity?.area_id) return entity.area_id;
    // Child devices inherit the area of their parent (same as room views).
    return entity?.device_id ? Registry.getDeviceAreaId(entity.device_id) : null;
  }

  private _groupBatteriesByAreas(groups: BatteryGroups): BatteryAreaGroups {
    const result = this._emptyAreaGroups();
    if (!this.hass || this._config.group_batteries_by_areas !== true) return result;
    for (const status of BATTERY_STATUSES) {
      result[status] = groupEntityIdsByAreas(
        this.hass,
        this._config,
        groups[status],
        (entityId) => this._getAreaIdForEntity(entityId),
        localize('batteries.no_area')
      ).map((group) => ({ areaId: group.areaId, areaName: group.areaName, entities: group.entityIds }));
    }
    return result;
  }

  private _groupBatteries(): BatteryGroups {
    const groups = this._emptyGroups();
    if (!this.hass || !this._sourceIds) return groups;

    for (const entityId of this._sourceIds) {
      const status = getBatteryStatus(this.hass, entityId, this._config);
      if (status) groups[status].push(entityId);
    }

    const sortByLevel = (a: string, b: string): number => {
      const valueA = parseFloat(this.hass!.states[a]?.state);
      const valueB = parseFloat(this.hass!.states[b]?.state);
      // Non-numeric states (binary sensors, unavailable) first; keep the
      // comparator consistent when both sides are non-numeric.
      if (Number.isNaN(valueA)) return Number.isNaN(valueB) ? 0 : -1;
      if (Number.isNaN(valueB)) return 1;
      return valueA - valueB;
    };
    for (const status of BATTERY_STATUSES) groups[status].sort(sortByLevel);
    return groups;
  }

  private _buildHeadingConfig(status: BatteryStatus, count: number): Record<string, unknown> {
    const criticalThreshold = this._config.battery_critical_threshold ?? 20;
    const lowThreshold = this._config.battery_low_threshold ?? 50;
    const rangeText =
      status === 'critical'
        ? `< ${criticalThreshold}%`
        : status === 'low'
          ? `${criticalThreshold}% - ${lowThreshold}%`
          : `> ${lowThreshold}%`;
    const batteryLabel = localize(count === 1 ? 'batteries.battery_one' : 'batteries.battery_many');

    return {
      type: 'heading',
      heading: `${STATUS_EMOJI[status]} ${localize(`batteries.${status}`)} (${rangeText}) - ${count} ${batteryLabel}`,
      heading_style: 'title',
    };
  }

  private _getAreaNameForEntity(entityId: string): string | null {
    const areaId = this._getAreaIdForEntity(entityId);
    if (!areaId) return null;
    return this.hass?.areas[areaId]?.name ?? null;
  }

  private _getTileName(entityId: string): string | undefined {
    if (this._config.group_batteries_by_areas === true || this._config.show_area_in_battery_view !== true || !this.hass)
      return undefined;

    const areaName = this._getAreaNameForEntity(entityId);
    if (!areaName) return undefined;

    return `${areaName} • ${getEntityDisplayName(entityId, this.hass)}`;
  }

  private _getOrCreateHeading(status: BatteryStatus): LovelaceCardElement {
    let heading = this._headingCards.get(status);
    if (!heading) {
      heading = createHeadingCardElement();
      this._headingCards.set(status, heading);
    }
    return heading;
  }

  private _getOrCreateAreaHeading(key: string): LovelaceCardElement {
    let heading = this._areaHeadingCards.get(key);
    if (!heading) {
      heading = createHeadingCardElement();
      this._areaHeadingCards.set(key, heading);
    }
    return heading;
  }

  private _getOrCreateTile(entityId: string, status: BatteryStatus): LovelaceCardElement {
    let card = this._tileCards.get(entityId);
    if (!card) {
      card = createTileCardElement();
      this._tileCards.set(entityId, card);
    }

    if (this.hass) {
      setPooledCardConfig(
        card,
        buildAdaptiveTileCardConfig(this.hass!, entityId, {
          vertical: false,
          state_content: ['state', 'last_changed'],
          color: STATUS_COLOR[status],
          name: this._getTileName(entityId),
        })
      );
      this._tileStatuses.set(entityId, status);
    }
    this._applyInactiveColor(card, entityId);
    card.hass = this.hass;
    return card;
  }

  /**
   * The native tile ignores `color` for inactive states, so a binary battery
   * sensor reporting "off" (battery is fine) would stay grey in the good group.
   */
  private _applyInactiveColor(card: LovelaceCardElement, entityId: string): void {
    const isGoodBinary = entityId.startsWith('binary_sensor.') && this.hass?.states[entityId]?.state === 'off';
    if (isGoodBinary) card.style.setProperty(INACTIVE_COLOR_PROPERTY, `var(--${STATUS_COLOR.good}-color)`);
    else card.style.removeProperty(INACTIVE_COLOR_PROPERTY);
  }

  private _clearCardPool(): void {
    for (const card of this._tileCards.values()) card.remove();
    for (const heading of this._headingCards.values()) heading.remove();
    for (const heading of this._areaHeadingCards.values()) heading.remove();
    this._tileCards.clear();
    this._tileStatuses.clear();
    this._headingCards.clear();
    this._areaHeadingCards.clear();
  }
}

customElements.define('dashboard-strategy-batteries-card', DashboardStrategyBatteriesCard);
