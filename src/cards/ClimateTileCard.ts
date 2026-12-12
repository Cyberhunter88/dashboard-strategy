// ====================================================================
// CLIMATE TILE CARD — native tile that shows when it is really heating
// ====================================================================
// Wraps the native tile, so controls, badges and actions stay Home
// Assistant's own. Only the icon color and a tint over the tile follow
// `hvac_action`; devices that do not report it keep the plain tile.
// ====================================================================

import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import type { HomeAssistant } from '../types/homeassistant';
import { getReportedClimateActivity, type ClimateActivity } from '../utils/climate-state-utils';
import { createTileCardElement, setPooledCardConfig, type LovelaceCardElement } from '../utils/card-element-utils';

interface ClimateTileCardConfig {
  entity: string;
  color?: string;
  [key: string]: unknown;
}

type NativeTile = LovelaceCardElement & {
  layout?: string;
  getCardSize?: () => number | Promise<number>;
  getGridOptions?: () => Record<string, unknown>;
};

const ACTIVITY_COLOR: Partial<Record<ClimateActivity, string>> = {
  heating: 'var(--state-climate-heat-color, #ff8100)',
  cooling: 'var(--state-climate-cool-color, #2b9af9)',
  // Without this the icon stays orange in heat mode even when nothing heats.
  idle: 'grey',
};

class DashboardStrategyClimateTileCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    layout: { attribute: false },
    _activity: { state: true },
  };

  public hass?: HomeAssistant;
  public layout?: string;
  private _activity?: ClimateActivity;
  private _config?: ClimateTileCardConfig;
  private _tile?: NativeTile;

  static styles = css`
    :host {
      display: block;
      position: relative;
      height: 100%;
    }
    hui-tile-card {
      display: block;
      height: 100%;
    }
    .tint {
      position: absolute;
      inset: 0;
      box-sizing: border-box;
      pointer-events: none;
      border-radius: var(--ha-card-border-radius, var(--ha-border-radius-lg, 12px));
      border: 1px solid var(--climate-activity-color);
    }
    .tint::before {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: inherit;
      background: var(--climate-activity-color);
      opacity: 0.14;
    }
    .heating {
      --climate-activity-color: var(--state-climate-heat-color, #ff8100);
    }
    .cooling {
      --climate-activity-color: var(--state-climate-cool-color, #2b9af9);
    }
  `;

  setConfig(config: ClimateTileCardConfig): void {
    if (!config?.entity) throw new Error('Climate tile: entity is required');
    this._config = config;
    this._tile ??= createTileCardElement() as NativeTile;
    this._activity = getReportedClimateActivity(this.hass?.states[config.entity]);
    this._configureTile();
    if (this.hass) this._tile.hass = this.hass;
    this.requestUpdate();
  }

  getCardSize(): number | Promise<number> {
    return this._tile?.getCardSize?.() ?? 1;
  }

  getGridOptions(): Record<string, unknown> {
    return this._tile?.getGridOptions?.() ?? { columns: 6, rows: 1 };
  }

  protected shouldUpdate(changedProps: PropertyValues): boolean {
    // The native tile decides itself whether a hass update is relevant to it.
    if (this._tile && changedProps.has('hass')) this._tile.hass = this.hass;
    if (this._tile && changedProps.has('layout')) this._tile.layout = this.layout;
    if (!this.hass || !this._config || !changedProps.has('hass')) return true;

    const activity = getReportedClimateActivity(this.hass.states[this._config.entity]);
    if (activity === this._activity) return changedProps.size > 1 || !this.hasUpdated;
    this._activity = activity;
    this._configureTile();
    return true;
  }

  protected render() {
    if (!this._tile) return nothing;
    const active = this._activity === 'heating' || this._activity === 'cooling';
    return html`${this._tile}${active ? html`<div class="tint ${this._activity}"></div>` : nothing}`;
  }

  private _configureTile(): void {
    if (!this._tile || !this._config) return;
    const color = this._config.color ?? (this._activity ? ACTIVITY_COLOR[this._activity] : undefined);
    setPooledCardConfig(this._tile, {
      ...this._config,
      type: 'tile',
      // hui-card already evaluates the visibility on this wrapper.
      visibility: undefined,
      ...(color ? { color } : {}),
    });
  }
}

customElements.define('dashboard-strategy-climate-tile-card', DashboardStrategyClimateTileCard);
