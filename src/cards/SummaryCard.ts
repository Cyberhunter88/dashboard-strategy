// ====================================================================
// SUMMARY CARD — Reactive summary tile for lights/covers/security/batteries (LitElement)
// ====================================================================

import { LitElement, html, type PropertyValues } from 'lit';
import type { HomeAssistant } from '../types/homeassistant';
import { Registry } from '../Registry';
import {
  haveEntityMembershipChanged,
  haveEntityStatesChanged,
  hasHassPresentationChanged,
} from '../utils/card-element-utils';
import { trackHassUpdate, debugLog, timeStart, timeEnd } from '../utils/debug';
import { onLanguageLoaded, setupLocalize } from '../utils/localize';
import { buildMaintenanceScan, type MaintenanceScan } from '../utils/maintenance-utils';
import { summaryCardStyles } from './summary/summary-card-styles';
import {
  collectSummaryEntities,
  countHeating,
  countOpenWindows,
  countSummaryEntities,
  hasUnsafeListedEntity,
  SUMMARY_CANDIDATE_DOMAINS,
  type SummaryCardConfig,
} from './summary/summary-data';
import { getSummaryDisplay, type SummaryDisplay } from './summary/summary-display';

class Simon42SummaryCard extends LitElement {
  private _unsubscribeLanguage?: () => void;

  override connectedCallback(): void {
    super.connectedCallback();
    // Translations other than English load on demand; refresh once they arrive.
    this._unsubscribeLanguage = onLanguageLoaded(() => {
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
    _count: { state: true },
  };

  public hass?: HomeAssistant;
  private _count = 0;
  private _config!: SummaryCardConfig;
  private _relevantEntityIds: Set<string> | null = null;
  private _maintenanceScan?: MaintenanceScan;
  /** Membership result of the current update cycle (computed once in shouldUpdate). */
  private _pendingMembershipChanged: boolean | null = null;

  static styles = summaryCardStyles;

  setConfig(config: SummaryCardConfig): void {
    this._config = config;
    this._relevantEntityIds = null;
    this.requestUpdate();
  }

  protected shouldUpdate(changedProps: PropertyValues): boolean {
    this._pendingMembershipChanged = null;
    if (!changedProps.has('hass') || !this.hass) return true;

    const oldHass = changedProps.get('hass') as HomeAssistant | undefined;
    if (hasHassPresentationChanged(oldHass, this.hass)) return true;
    this._pendingMembershipChanged = this._hasMembershipChanged(oldHass, this.hass);
    if (this._pendingMembershipChanged) return true;
    if (!oldHass || oldHass.entities !== this.hass.entities) return true;
    if (!this._relevantEntityIds) return true;
    return haveEntityStatesChanged(oldHass, this.hass, this._relevantEntityIds);
  }

  protected willUpdate(changedProps: PropertyValues): void {
    if (!this.hass) return;

    trackHassUpdate(`summary-${this._config.summary_type}`);
    const oldHass = changedProps.get('hass') as HomeAssistant | undefined;
    setupLocalize(this.hass);

    const presentationChanged = hasHassPresentationChanged(oldHass, this.hass);
    const membershipChanged = this._pendingMembershipChanged ?? this._hasMembershipChanged(oldHass, this.hass);
    this._pendingMembershipChanged = null;
    if (presentationChanged || membershipChanged) {
      if (Registry.initialized) Registry.initialize(this.hass, Registry.config);
      this._relevantEntityIds = null;
      debugLog(`summary-${this._config.summary_type}: cache invalidated (registry changed)`);
    }

    this._getRelevantEntities();
    if (
      oldHass &&
      !presentationChanged &&
      !membershipChanged &&
      this._relevantEntityIds &&
      !haveEntityStatesChanged(oldHass, this.hass, this._relevantEntityIds)
    ) {
      return;
    }

    const newCount = this._calculateCount();
    if (this._count !== newCount) {
      this._count = newCount;
    }
  }

  /** Checks the Registry's candidate lists in place; no per-update array copies. */
  private _hasMembershipChanged(oldHass: HomeAssistant | undefined, hass: HomeAssistant): boolean {
    const domains = SUMMARY_CANDIDATE_DOMAINS[this._config.summary_type] ?? [];
    return haveEntityMembershipChanged(
      oldHass,
      hass,
      ...domains.map((domain) => Registry.getVisibleCandidateIdsForDomain(domain))
    );
  }

  private _getRelevantEntities(): void {
    if (!this.hass || this._relevantEntityIds) return;
    if (!Registry.initialized) return;

    const type = this._config.summary_type;
    timeStart(`summary-getRelevant-${type}`);
    // The scan depends on registry data only, so it stays valid until the next reset.
    this._maintenanceScan = type === 'maintenance' ? buildMaintenanceScan(this.hass, Registry.config) : undefined;
    const result = collectSummaryEntities(this.hass, this._config, this._maintenanceScan);
    this._relevantEntityIds = new Set(result);
    debugLog(`summary-${type}: ${result.length} relevant entities`);
    timeEnd(`summary-getRelevant-${type}`);
  }

  private _calculateCount(): number {
    if (!this.hass) return 0;

    this._getRelevantEntities();
    if (!this._relevantEntityIds || this._relevantEntityIds.size === 0) return 0;

    return countSummaryEntities(this.hass, this._config, this._relevantEntityIds, this._maintenanceScan);
  }

  private _getDisplay(): SummaryDisplay {
    const heating =
      this._config.summary_type === 'climate' && this.hass ? countHeating(this.hass, this._relevantEntityIds) : 0;
    const security = this._config.summary_type === 'security' ? this.hass : undefined;
    return getSummaryDisplay(
      this._config.summary_type,
      this._count,
      heating,
      security ? countOpenWindows(security, this._config, this._relevantEntityIds) : 0,
      !!security && hasUnsafeListedEntity(security, this._config)
    );
  }

  private _handleClick(): void {
    if (!this.hass) return;
    const navigationPath = this._config.navigation_path ?? this._getDisplay().path;
    if (!navigationPath) return;
    this.dispatchEvent(
      new CustomEvent('hass-action', {
        bubbles: true,
        composed: true,
        detail: {
          config: {
            tap_action: {
              action: 'navigate',
              navigation_path: navigationPath,
            },
          },
          action: 'tap',
        },
      })
    );
  }

  protected render() {
    const display = this._getDisplay();

    return html`
      <ha-card
        class=${[
          this._config.compact ? 'compact' : '',
          this._config.slim ? 'slim' : '',
          this._config.alignment === 'center' ? 'center' : '',
        ]
          .filter(Boolean)
          .join(' ')}
        role="link"
        tabindex="0"
        aria-label=${display.name}
        @click=${() => this._handleClick()}
        @keydown=${(event: KeyboardEvent) => {
          if ((event.key === 'Enter' || event.key === ' ') && !event.repeat) {
            event.preventDefault();
            this._handleClick();
          }
        }}
      >
        <div class="icon-wrap" style="color: ${display.color}">
          <ha-icon class="icon" .icon=${display.icon}></ha-icon>
        </div>
        <div class="content">
          <div class="name">${display.name}</div>
        </div>
      </ha-card>
    `;
  }

  getCardSize(): number {
    return 1;
  }
}

customElements.define('dashboard-strategy-summary-card', Simon42SummaryCard);

// Deliberately not registered in the card picker: this card depends on the
// strategy lifecycle and will not work correctly as a standalone custom card.
