// ====================================================================
// ALERTS CARD — tiles for what needs attention now
// ====================================================================
// Hides itself while there is nothing to report. Home Assistant follows the
// `hidden` property of a card and also hides a section without visible cards.
// ====================================================================

import { LitElement, css, html, nothing, type PropertyValues, type TemplateResult } from 'lit';
import { Registry } from '../Registry';
import type { HomeAssistant } from '../types/homeassistant';
import {
  ALERT_CANDIDATE_DOMAINS,
  alertEntityIds,
  buildAlerts,
  collectAlertSources,
  type Alert,
  type AlertsConfig,
  type AlertSources,
} from '../utils/alert-utils';
import {
  hasHassPresentationChanged,
  haveEntityMembershipChanged,
  haveEntityStatesChanged,
} from '../utils/card-element-utils';
import { onLanguageLoaded, setupLocalize } from '../utils/localize';

const MINUTE = 60_000;

class DashboardStrategyAlertsCard extends LitElement {
  static properties = {
    hass: { attribute: false },
    _minute: { state: true },
  };

  public hass?: HomeAssistant;
  /** Newer Home Assistant versions keep the hidden card in the page, so its timer goes on. */
  readonly connectedWhileHidden = true;
  private _minute = 0;
  private _config: AlertsConfig = {};
  private _sources?: AlertSources;
  private _entityIds = new Set<string>();
  private _alerts: Alert[] = [];
  private _timer?: number;
  private _unsubscribeLanguage?: () => void;

  static styles = css`
    :host {
      display: block;
    }
    :host([hidden]) {
      display: none;
    }
    .alerts {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
      gap: var(--ha-section-grid-column-gap, 8px);
    }
    ha-card {
      display: flex;
      align-items: center;
      gap: 10px;
      box-sizing: border-box;
      min-height: 56px;
      padding: 8px 10px;
      cursor: pointer;
      overflow: hidden;
      -webkit-tap-highlight-color: transparent;
    }
    ha-card.urgent {
      background: color-mix(
        in srgb,
        var(--red-color, #f44336) 22%,
        var(--ha-card-background, var(--card-background-color))
      );
    }
    ha-card:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
    .icon {
      display: flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 36px;
      height: 36px;
      border-radius: var(--ha-tile-icon-border-radius, 50%);
      background: color-mix(in srgb, currentColor 20%, transparent);
      --mdc-icon-size: 24px;
    }
    .text {
      flex: 1;
      min-width: 0;
      color: var(--primary-text-color);
    }
    .title,
    .detail {
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .title {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      font-size: 14px;
      font-weight: 500;
      line-height: 20px;
    }
    .detail {
      font-size: 12px;
      line-height: 16px;
      white-space: nowrap;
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

  setConfig(config: AlertsConfig): void {
    this._config = config || {};
    this._sources = undefined;
    this.requestUpdate();
  }

  getCardSize(): number {
    return Math.max(1, this._alerts.length);
  }

  getGridOptions() {
    return { columns: 'full', rows: 'auto' } as const;
  }

  protected shouldUpdate(changedProps: PropertyValues): boolean {
    if (!this.hass || !this._sources || changedProps.size !== 1 || !changedProps.has('hass')) return true;
    const oldHass = changedProps.get('hass') as HomeAssistant | undefined;
    if (
      hasHassPresentationChanged(oldHass, this.hass) ||
      haveEntityMembershipChanged(
        oldHass,
        this.hass,
        ...ALERT_CANDIDATE_DOMAINS.map((domain) => Registry.getVisibleCandidateIdsForDomain(domain))
      )
    ) {
      this._sources = undefined;
      return true;
    }
    // Older versions detach a hidden card; then state updates replace its timer.
    return (
      this._minute !== Math.floor(Date.now() / MINUTE) || haveEntityStatesChanged(oldHass, this.hass, this._entityIds)
    );
  }

  protected willUpdate(): void {
    if (!this.hass || !Registry.initialized) return;
    setupLocalize(this.hass);
    if (!this._sources) {
      Registry.initialize(this.hass, Registry.config);
      this._sources = collectAlertSources(this.hass, this._config);
      this._entityIds = alertEntityIds(this._sources);
    }
    const now = new Date();
    this._minute = Math.floor(now.getTime() / MINUTE);
    this._alerts = buildAlerts(this.hass, this._sources, this._config, now);
  }

  protected updated(): void {
    const empty = this._alerts.length === 0;
    if (this.hidden === empty) return;
    this.hidden = empty;
    this.dispatchEvent(
      new CustomEvent('card-visibility-changed', { bubbles: true, composed: true, detail: { value: !empty } })
    );
  }

  protected render() {
    if (this._alerts.length === 0) return nothing;
    return html`<div class="alerts">${this._alerts.map((alert) => this._renderAlert(alert))}</div>`;
  }

  private _renderAlert(alert: Alert): TemplateResult {
    return html`
      <ha-card
        class=${alert.urgent ? 'urgent' : ''}
        role="button"
        tabindex="0"
        @click=${() => this._open(alert)}
        @keydown=${(event: KeyboardEvent) => {
          if ((event.key !== 'Enter' && event.key !== ' ') || event.repeat) return;
          event.preventDefault();
          this._open(alert);
        }}
      >
        <div class="icon" style="color: ${alert.color}"><ha-icon .icon=${alert.icon}></ha-icon></div>
        <div class="text">
          <div class="title">${alert.title}</div>
          ${alert.detail ? html`<div class="detail">${alert.detail}</div>` : nothing}
        </div>
      </ha-card>
    `;
  }

  private _open({ entityId, path }: Alert): void {
    const event = path
      ? new CustomEvent('hass-action', {
          bubbles: true,
          composed: true,
          detail: { config: { tap_action: { action: 'navigate', navigation_path: path } }, action: 'tap' },
        })
      : new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId } });
    this.dispatchEvent(event);
  }

  private _tick(): void {
    window.clearTimeout(this._timer);
    const now = Date.now();
    this._minute = Math.floor(now / MINUTE);
    this._timer = window.setTimeout(() => this._tick(), MINUTE - (now % MINUTE) + 50);
  }
}

customElements.define('dashboard-strategy-alerts-card', DashboardStrategyAlertsCard);
