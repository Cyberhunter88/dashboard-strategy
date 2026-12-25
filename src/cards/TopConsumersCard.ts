// ====================================================================
// TOP CONSUMERS CARD — live ranking of the highest power draws
// ====================================================================
// The values of the tiles are always live. The order follows with a short
// delay, because power readings change constantly and tiles that jump on
// every update cannot be read or tapped.
// ====================================================================

import { LitElement, css, html, type PropertyValues } from 'lit';
import type { HomeAssistant } from '../types/homeassistant';
import {
  createTileCardElement,
  placePooledCards,
  propagateHassToCards,
  prunePool,
  setPooledCardConfig,
  type LovelaceCardElement,
} from '../utils/card-element-utils';
import { trackHassUpdate } from '../utils/debug';
import { rankTopConsumers } from '../utils/power-utils';

interface TopConsumersCardConfig {
  /** Power sensors to rank. */
  entities: string[];
}

export const RANKING_INTERVAL_MS = 10_000;

class DashboardStrategyTopConsumersCard extends LitElement {
  static properties = {
    hass: { attribute: false },
  };

  public hass?: HomeAssistant;
  private _entities: string[] = [];
  private _ranking: string[] = [];
  private _rankedAt = 0;
  private _tileCards = new Map<string, LovelaceCardElement>();

  static styles = css`
    :host {
      display: block;
    }
    .tiles {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 8px;
    }
  `;

  setConfig(config: TopConsumersCardConfig): void {
    if (!Array.isArray(config?.entities)) throw new Error('Top consumers card: entities are required');
    this._entities = config.entities;
    if (this.hass) this._rank(this.hass);
    this.requestUpdate();
  }

  getCardSize(): number {
    return Math.max(1, Math.ceil(this._ranking.length / 2));
  }

  getGridOptions() {
    return { columns: 'full', rows: 'auto' } as const;
  }

  protected shouldUpdate(changedProps: PropertyValues): boolean {
    if (!this.hass || !changedProps.has('hass')) return true;
    trackHassUpdate('top-consumers-card');
    propagateHassToCards(this.hass, this._tileCards.values());
    if (this._ranking.length > 0 && Date.now() - this._rankedAt < RANKING_INTERVAL_MS) return !this.hasUpdated;
    return this._rank(this.hass) || !this.hasUpdated;
  }

  /** True when the displayed order changed. */
  private _rank(hass: HomeAssistant): boolean {
    const ranking = rankTopConsumers(hass, this._entities);
    const changed = ranking.join() !== this._ranking.join();
    this._ranking = ranking;
    this._rankedAt = Date.now();
    return changed;
  }

  protected render() {
    return html`<div class="tiles"></div>`;
  }

  protected updated(): void {
    if (!this.hass) return;
    const tiles = this._ranking.map((entity) => {
      let card = this._tileCards.get(entity);
      if (!card) {
        card = createTileCardElement();
        this._tileCards.set(entity, card);
      }
      setPooledCardConfig(card, { type: 'tile', entity, vertical: false, state_content: ['state', 'last_changed'] });
      card.hass = this.hass;
      return card;
    });
    placePooledCards(this.renderRoot.querySelector('.tiles'), tiles);
    prunePool(this._tileCards, new Set(this._ranking));
  }
}

customElements.define('dashboard-strategy-top-consumers-card', DashboardStrategyTopConsumersCard);
