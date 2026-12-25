// ====================================================================
// MAINTENANCE CARD — live lists of what needs attention
// ====================================================================
// Critical batteries and unavailable devices change between two dashboard
// generations, so the lists and their counters are built here and not in
// the view strategy. Shows an all-clear message while nothing is wrong.
// ====================================================================

import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import type { HomeAssistant } from '../types/homeassistant';
import type { LovelaceCardConfig } from '../types/lovelace';
import type { Simon42StrategyConfig } from '../types/strategy';
import { Registry } from '../Registry';
import { shouldHideUnavailableEntities } from '../utils/availability-utils';
import {
  createHeadingCardElement,
  createTileCardElement,
  hasHassPresentationChanged,
  placePooledCards,
  propagateHassToCards,
  prunePool,
  setPooledCardConfig,
  type LovelaceCardElement,
} from '../utils/card-element-utils';
import { trackHassUpdate } from '../utils/debug';
import { localize, onLanguageLoaded, setupLocalize } from '../utils/localize';
import {
  buildMaintenanceScan,
  buildUpdateTile,
  countUnavailable,
  listCriticalBatteries,
  listUnavailableBlocks,
  pendingUpdateIds,
  type MaintenanceScan,
} from '../utils/maintenance-utils';
import { isUtilityViewEnabled } from '../utils/summary-view-utils';

interface MaintenanceCardConfig {
  config?: Simon42StrategyConfig;
  /** List pending updates too; only needed without Home Assistant's own updates card. */
  show_updates?: boolean;
}

type MaintenanceGroup = 'updates' | 'batteries' | 'unavailable';

const GROUPS: readonly { key: MaintenanceGroup; labelKey: string; icon: string }[] = [
  { key: 'updates', labelKey: 'maintenance.updates', icon: 'mdi:update' },
  { key: 'batteries', labelKey: 'maintenance.batteries_critical', icon: 'mdi:battery-alert' },
  { key: 'unavailable', labelKey: 'maintenance.unavailable', icon: 'mdi:lan-disconnect' },
];

type MaintenanceTiles = Record<MaintenanceGroup, LovelaceCardConfig[]>;

class DashboardStrategyMaintenanceCard extends LitElement {
  static properties = {
    hass: { attribute: false },
  };

  public hass?: HomeAssistant;
  private _config: MaintenanceCardConfig = {};
  private _scan?: MaintenanceScan;
  private _tiles: MaintenanceTiles = { updates: [], batteries: [], unavailable: [] };
  private _allClear = false;
  private _contentKey = '';
  private _tileCards = new Map<string, LovelaceCardElement>();
  private _headingCards = new Map<string, LovelaceCardElement>();
  private _unsubscribeLanguage?: () => void;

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
    .all-clear {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 16px;
    }
    .all-clear ha-icon {
      flex: none;
      color: var(--green-color, #4caf50);
    }
  `;

  override connectedCallback(): void {
    super.connectedCallback();
    // Translations other than English load on demand; refresh once they arrive.
    this._unsubscribeLanguage = onLanguageLoaded(() => this.requestUpdate());
  }

  override disconnectedCallback(): void {
    this._unsubscribeLanguage?.();
    this._unsubscribeLanguage = undefined;
    super.disconnectedCallback();
  }

  setConfig(config: MaintenanceCardConfig): void {
    this._config = config;
    this._scan = undefined;
    if (this.hass) this._refresh(this.hass);
    this.requestUpdate();
  }

  getCardSize(): number {
    return Math.max(
      1,
      GROUPS.reduce((size, { key }) => size + this._tiles[key].length, 0)
    );
  }

  getGridOptions() {
    return { columns: 'full', rows: 'auto' } as const;
  }

  protected shouldUpdate(changedProps: PropertyValues): boolean {
    if (!this.hass || !changedProps.has('hass')) return true;
    trackHassUpdate('maintenance-card');
    const oldHass = changedProps.get('hass') as HomeAssistant | undefined;
    const presentationChanged = hasHassPresentationChanged(oldHass, this.hass);
    if (presentationChanged) {
      setupLocalize(this.hass);
      this._scan = undefined;
    }
    propagateHassToCards(this.hass, this._headingCards.values(), this._tileCards.values());
    // Nearly every state update touches some device; only a changed list needs rendering.
    return this._refresh(this.hass) || presentationChanged || !this.hasUpdated;
  }

  /** Recomputes the lists; true when the rendered content changed. */
  private _refresh(hass: HomeAssistant): boolean {
    const config = this._config.config ?? {};
    if (!this._scan) {
      Registry.initialize(hass, config);
      this._scan = buildMaintenanceScan(hass, config);
    }
    const scan = this._scan;
    const hideUnavailable = shouldHideUnavailableEntities(config);

    this._tiles = {
      updates: this._config.show_updates === true ? pendingUpdateIds(hass, scan).map(buildUpdateTile) : [],
      batteries: listCriticalBatteries(hass, scan, config).map((entity) => ({
        type: 'tile',
        entity,
        vertical: false,
        state_content: ['state', 'last_changed'],
        color: 'red',
      })),
      unavailable: hideUnavailable
        ? []
        : listUnavailableBlocks(hass, scan).map((block) => ({
            type: 'tile',
            entity: block.representativeId,
            name: block.areaName ? `${block.areaName} • ${block.name}` : block.name,
            vertical: false,
            state_content: 'last_changed',
          })),
    };
    this._allClear =
      GROUPS.every(({ key }) => this._tiles[key].length === 0) &&
      (!hideUnavailable || countUnavailable(hass, scan) === 0);

    const key = JSON.stringify([this._tiles, this._allClear]);
    const changed = key !== this._contentKey;
    this._contentKey = key;
    return changed;
  }

  protected render() {
    if (!this.hass) return nothing;
    if (this._allClear) {
      return html`<ha-card class="all-clear">
        <ha-icon icon="mdi:check-circle"></ha-icon>
        <span>${localize('maintenance.all_ok')}</span>
      </ha-card>`;
    }
    return html`
      <div class="groups">
        ${GROUPS.filter(({ key }) => this._tiles[key].length > 0).map(
          ({ key }) => html`
            <section class="group" data-group=${key}>
              <div class="heading"></div>
              <div class="tiles"></div>
            </section>
          `
        )}
      </div>
    `;
  }

  protected updated(): void {
    if (!this.hass) return;
    const activeTiles = new Set<string>();
    for (const { key, labelKey, icon } of GROUPS) {
      const section = this.renderRoot.querySelector(`[data-group="${key}"]`);
      if (!section) continue;
      const tiles = this._tiles[key];

      const heading = this._pooled(this._headingCards, key, createHeadingCardElement, {
        type: 'heading',
        heading: `${localize(labelKey)} (${tiles.length})`,
        heading_style: 'title',
        icon,
        ...(key === 'batteries' && isUtilityViewEnabled(this._config.config ?? {}, 'batteries')
          ? { tap_action: { action: 'navigate', navigation_path: 'batteries' } }
          : {}),
      });
      placePooledCards(section.querySelector('.heading'), [heading]);
      placePooledCards(
        section.querySelector('.tiles'),
        tiles.map((tile) => {
          const tileKey = `${key}:${tile.entity}`;
          activeTiles.add(tileKey);
          return this._pooled(this._tileCards, tileKey, createTileCardElement, tile);
        })
      );
    }
    prunePool(this._tileCards, activeTiles);
  }

  private _pooled(
    pool: Map<string, LovelaceCardElement>,
    key: string,
    create: () => LovelaceCardElement,
    config: Record<string, unknown>
  ): LovelaceCardElement {
    let card = pool.get(key);
    if (!card) {
      card = create();
      pool.set(key, card);
    }
    setPooledCardConfig(card, config);
    card.hass = this.hass;
    return card;
  }
}

customElements.define('dashboard-strategy-maintenance-card', DashboardStrategyMaintenanceCard);
