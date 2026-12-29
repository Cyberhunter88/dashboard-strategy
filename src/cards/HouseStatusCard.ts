// ====================================================================
// HOUSE STATUS CARD — greeting, time, weather, persons and power
// ====================================================================
// Static colors and one timer per minute: no animation, no history and no
// service calls. Tapping weather, a person or the power opens more-info.
// ====================================================================

import { LitElement, css, html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import type { HassEntity, HomeAssistant } from '../types/homeassistant';
import { hasHassPresentationChanged, haveEntityStatesChanged } from '../utils/card-element-utils';
import { localize, onLanguageLoaded, setupLocalize } from '../utils/localize';

interface HouseStatusCardConfig {
  weather_entity?: string;
  person_entities?: string[];
  power_entity?: string;
}

const MINUTE = 60_000;

/** Time and date follow the format and time zone of the Home Assistant profile. */
export function formatHouseStatusTime(now: Date, hass: HomeAssistant): { time: string; date: string } {
  const locale = hass.locale;
  const language = locale?.language || hass.language || 'en';
  const timeZone = locale?.time_zone === 'server' ? hass.config?.time_zone : undefined;
  const format = locale?.time_format;
  const time: Intl.DateTimeFormatOptions = { hour: 'numeric', minute: '2-digit', timeZone };
  if (format === '12') time.hour12 = true;
  if (format === '24') time.hourCycle = 'h23';
  return {
    time: new Intl.DateTimeFormat(format === 'system' ? undefined : language, time).format(now),
    date: new Intl.DateTimeFormat(language, { weekday: 'long', day: 'numeric', month: 'long', timeZone }).format(now),
  };
}

class DashboardStrategyHouseStatusCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    _now: { state: true },
  };

  public hass?: HomeAssistant;
  private _now = new Date();
  private _config: HouseStatusCardConfig = {};
  private _entityIds: string[] = [];
  private _timer?: number;
  private _unsubscribeLanguage?: () => void;

  static styles = css`
    :host {
      display: block;
    }
    ha-card {
      container-type: inline-size;
      box-sizing: border-box;
      padding: 20px 22px;
      border: none;
      color: #fff;
      background: var(--dashboard-strategy-status-background, linear-gradient(135deg, #1c4c9c 0%, #2d74bb 100%));
    }
    .greeting {
      font-size: 16px;
      font-weight: 600;
    }
    .main,
    .details {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
    }
    .time {
      font-size: clamp(44px, 18cqi, 76px);
      font-weight: 200;
      line-height: 1.15;
      letter-spacing: -0.03em;
      white-space: nowrap;
      font-variant-numeric: tabular-nums;
    }
    .details {
      align-items: baseline;
      font-size: 15px;
    }
    .details > :last-child:not(:first-child) {
      text-align: end;
    }
    button {
      font: inherit;
      color: inherit;
      background: none;
      border: none;
      margin: 0;
      padding: 0;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }
    button:focus-visible {
      outline: 2px solid #fff;
      outline-offset: 2px;
    }
    .weather {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
      border-radius: 12px;
      font-size: clamp(22px, 8cqi, 34px);
      font-weight: 300;
      white-space: nowrap;
      --mdc-icon-size: clamp(32px, 12cqi, 52px);
    }
    .chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 14px;
    }
    .chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      max-width: 100%;
      box-sizing: border-box;
      min-height: 34px;
      padding: 4px 13px 4px 11px;
      border-radius: 17px;
      background: rgba(0, 0, 0, 0.24);
      font-size: 14px;
      font-weight: 500;
      --mdc-icon-size: 18px;
    }
  `;

  override connectedCallback(): void {
    super.connectedCallback();
    this._unsubscribeLanguage = onLanguageLoaded(() => this.requestUpdate());
    this._tick();
  }

  override disconnectedCallback(): void {
    window.clearTimeout(this._timer);
    this._unsubscribeLanguage?.();
    this._unsubscribeLanguage = undefined;
    super.disconnectedCallback();
  }

  setConfig(config: HouseStatusCardConfig): void {
    this._config = config || {};
    const { weather_entity, person_entities = [], power_entity } = this._config;
    this._entityIds = [weather_entity, ...person_entities, power_entity].filter((id): id is string => !!id);
    this.requestUpdate();
  }

  getCardSize(): number {
    return 4;
  }

  getGridOptions() {
    return { columns: 'full', rows: 'auto' } as const;
  }

  protected shouldUpdate(changedProps: PropertyValues): boolean {
    if (!this.hass || changedProps.size !== 1 || !changedProps.has('hass')) return true;
    const oldHass = changedProps.get('hass') as HomeAssistant | undefined;
    return (
      hasHassPresentationChanged(oldHass, this.hass) ||
      oldHass?.user !== this.hass.user ||
      haveEntityStatesChanged(oldHass, this.hass, this._entityIds)
    );
  }

  protected render() {
    if (!this.hass) return nothing;
    setupLocalize(this.hass);
    const { time, date } = formatHouseStatusTime(this._now, this.hass);
    const firstName = this.hass.user?.name?.trim().split(/\s+/)[0];
    const weather = this._state(this._config.weather_entity);
    const chips = this._chips();
    return html`
      <ha-card>
        <div class="greeting">${localize('house_status.hello')}${firstName ? `, ${firstName}` : ''}</div>
        <div class="main">
          <div class="time">${time}</div>
          ${weather ? this._weather(weather) : nothing}
        </div>
        <div class="details">
          <span>${date}</span>
          ${weather ? html`<span>${this.hass.formatEntityState(weather)}</span>` : nothing}
        </div>
        ${chips.length > 0 ? html`<div class="chips">${chips}</div>` : nothing}
      </ha-card>
    `;
  }

  private _weather(state: HassEntity): TemplateResult {
    const hasTemperature = state.attributes.temperature != null;
    return html`
      <button
        class="weather"
        aria-label=${`${localize('sections.weather')}: ${this.hass!.formatEntityState(state)}`}
        @click=${() => this._moreInfo(state.entity_id)}
      >
        <ha-state-icon .hass=${this.hass} .stateObj=${state}></ha-state-icon>
        ${hasTemperature ? this.hass!.formatEntityAttributeValue(state, 'temperature') : nothing}
      </button>
    `;
  }

  private _chips(): TemplateResult[] {
    const hass = this.hass!;
    const chips: TemplateResult[] = [];
    for (const id of this._config.person_entities ?? []) {
      const state = this._state(id);
      if (!state) continue;
      const name = String(state.attributes.friendly_name || id.split('.')[1]).split(' ')[0];
      const icon = state.state === 'home' ? 'mdi:home-account' : 'mdi:account-arrow-right';
      chips.push(this._chip(id, icon, name, `${name}: ${hass.formatEntityState(state)}`));
    }
    const power = this._state(this._config.power_entity);
    if (power) {
      const value = hass.formatEntityState(power);
      const name = String(power.attributes.friendly_name || power.entity_id);
      chips.push(this._chip(power.entity_id, 'mdi:flash', value, `${name}: ${value}`));
    }
    return chips;
  }

  private _chip(entityId: string, icon: string, text: string, label: string): TemplateResult {
    return html`
      <button class="chip" title=${label} aria-label=${label} @click=${() => this._moreInfo(entityId)}>
        <ha-icon .icon=${icon}></ha-icon>${text}
      </button>
    `;
  }

  private _state(entityId: string | undefined): HassEntity | undefined {
    return entityId ? this.hass?.states[entityId] : undefined;
  }

  private _moreInfo(entityId: string): void {
    this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId } }));
  }

  /** Re-render at every full minute; browsers pause this in background tabs. */
  private _tick(): void {
    window.clearTimeout(this._timer);
    this._now = new Date();
    this._timer = window.setTimeout(() => this._tick(), MINUTE - (this._now.getTime() % MINUTE) + 50);
  }
}

customElements.define('dashboard-strategy-house-status-card', DashboardStrategyHouseStatusCard);
