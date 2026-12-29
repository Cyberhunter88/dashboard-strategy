// ====================================================================
// HOUSE STATUS CARD — greeting, time, weather and live status chips
// ====================================================================
// Static colors and one timer per minute: no animation, no history and no
// service calls. Chips open more-info, or the view when several entities count.
// ====================================================================

import { LitElement, css, html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import type { HassEntity, HomeAssistant } from '../types/homeassistant';
import { hasHassPresentationChanged, haveEntityStatesChanged } from '../utils/card-element-utils';
import { isEntityCurrentlyAvailable } from '../utils/availability-utils';
import { formatEntityDisplayName } from '../utils/name-utils';
import { isSecurityStateActive } from '../utils/security-utils';
import { localize, onLanguageLoaded, setupLocalize } from '../utils/localize';

interface HouseStatusCardConfig {
  weather_entity?: string;
  person_entities?: string[];
  power_entity?: string;
  window_entities?: string[];
  lock_entities?: string[];
  alarm_entity?: string;
  light_entities?: string[];
  security_path?: string;
  lights_path?: string;
  hide_unavailable_entities?: boolean;
}

interface Chip {
  icon: string;
  text: string;
  label: string;
  /** Highlighted: something is open, unlocked or triggered. */
  attention?: boolean;
  open: () => void;
}

const ALARM_ATTENTION = new Set(['triggered', 'pending']);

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
    .chip span {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .chip.attention {
      background: #ffc46b;
      color: #2b1a00;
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
    const { weather_entity, person_entities = [], power_entity, alarm_entity } = this._config;
    const { window_entities = [], lock_entities = [], light_entities = [] } = this._config;
    this._entityIds = [
      weather_entity,
      ...person_entities,
      ...window_entities,
      ...lock_entities,
      alarm_entity,
      ...light_entities,
      power_entity,
    ].filter((id): id is string => !!id);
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
        ${chips.length > 0 ? html`<div class="chips">${chips.map((chip) => this._renderChip(chip))}</div>` : nothing}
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

  private _chips(): Chip[] {
    const { window_entities, light_entities, security_path, lights_path } = this._config;
    return [
      ...this._personChips(),
      ...this._countChip(window_entities, 'mdi:window-open-variant', 'summary.windows_open', true, security_path),
      ...this._lockChips(),
      ...this._alarmChip(),
      ...this._countChip(light_entities, 'mdi:lightbulb-group', 'summary.lights_on', false, lights_path),
      ...this._powerChip(),
    ];
  }

  private _personChips(): Chip[] {
    return this._states(this._config.person_entities).map((state) => {
      const name = String(state.attributes.friendly_name || state.entity_id.split('.')[1]).split(' ')[0];
      return this._entityChip(state, state.state === 'home' ? 'mdi:home-account' : 'mdi:account-arrow-right', name);
    });
  }

  /** Only visible while at least one entity is on or open. */
  private _countChip(
    entityIds: string[] | undefined,
    icon: string,
    labelKey: string,
    attention: boolean,
    path: string | undefined
  ): Chip[] {
    const active = this._states(entityIds).filter(({ entity_id, state }) =>
      entity_id.startsWith('cover.') ? state === 'open' || state === 'opening' : state === 'on'
    );
    if (active.length === 0) return [];
    const text = `${active.length} ${localize(`${labelKey}_${active.length === 1 ? 'one' : 'many'}`)}`;
    const names = active.map(({ entity_id }) => formatEntityDisplayName(entity_id, this.hass!)).join(', ');
    return [
      {
        icon,
        text,
        label: `${text}: ${names}`,
        attention,
        // A single entity is quicker to reach directly than through the view.
        open: () => (path && active.length > 1 ? this._navigate(path) : this._moreInfo(active[0].entity_id)),
      },
    ];
  }

  /** One calm chip while everything is locked; otherwise each lock that is not. */
  private _lockChips(): Chip[] {
    const locks = this._states(this._config.lock_entities).filter(({ entity_id }) =>
      isEntityCurrentlyAvailable(this.hass!, entity_id, this._config)
    );
    const open = locks.filter(({ state }) => state !== 'locked');
    if (open.length === 0) return locks.slice(0, 1).map((state) => this._entityChip(state, 'mdi:lock'));
    return open.map((state) => ({
      ...this._entityChip(state, 'mdi:lock-open-variant'),
      text: `${formatEntityDisplayName(state.entity_id, this.hass!)}: ${this.hass!.formatEntityState(state)}`,
      attention: isSecurityStateActive(state.entity_id, state.state),
    }));
  }

  private _alarmChip(): Chip[] {
    return this._states([this._config.alarm_entity]).map((state) => {
      const attention = ALARM_ATTENTION.has(state.state);
      const icon = attention ? 'mdi:bell-ring' : state.state.startsWith('arm') ? 'mdi:shield-lock' : 'mdi:shield-off';
      // "Disarmed" alone does not say what is disarmed.
      const text = `${localize('house_status.alarm')}: ${this.hass!.formatEntityState(state)}`;
      return { ...this._entityChip(state, icon), text, attention };
    });
  }

  private _powerChip(): Chip[] {
    return this._states([this._config.power_entity]).map((state) => this._entityChip(state, 'mdi:flash'));
  }

  private _entityChip(state: HassEntity, icon: string, text?: string): Chip {
    const value = this.hass!.formatEntityState(state);
    const name = text ?? formatEntityDisplayName(state.entity_id, this.hass!);
    return { icon, text: text ?? value, label: `${name}: ${value}`, open: () => this._moreInfo(state.entity_id) };
  }

  private _renderChip({ icon, text, label, attention, open }: Chip): TemplateResult {
    return html`
      <button class=${attention ? 'chip attention' : 'chip'} title=${label} aria-label=${label} @click=${open}>
        <ha-icon .icon=${icon}></ha-icon><span>${text}</span>
      </button>
    `;
  }

  private _states(entityIds: (string | undefined)[] = []): HassEntity[] {
    return entityIds.map((id) => this._state(id)).filter((state): state is HassEntity => !!state);
  }

  private _state(entityId: string | undefined): HassEntity | undefined {
    return entityId ? this.hass?.states[entityId] : undefined;
  }

  private _moreInfo(entityId: string): void {
    this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId } }));
  }

  private _navigate(path: string): void {
    this.dispatchEvent(
      new CustomEvent('hass-action', {
        bubbles: true,
        composed: true,
        detail: { config: { tap_action: { action: 'navigate', navigation_path: path } }, action: 'tap' },
      })
    );
  }

  /** Re-render at every full minute; browsers pause this in background tabs. */
  private _tick(): void {
    window.clearTimeout(this._timer);
    this._now = new Date();
    this._timer = window.setTimeout(() => this._tick(), MINUTE - (this._now.getTime() % MINUTE) + 50);
  }
}

customElements.define('dashboard-strategy-house-status-card', DashboardStrategyHouseStatusCard);
