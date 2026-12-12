// ====================================================================
// SUMMARY CARD — Reactive summary tile for lights/covers/security/batteries (LitElement)
// ====================================================================

import { LitElement, html, css, type PropertyValues } from 'lit';
import type { HomeAssistant, HassEntity } from '../types/homeassistant';
import { Registry } from '../Registry';
import { trackHassUpdate, debugLog, timeStart, timeEnd } from '../utils/debug';
import { localize, onLanguageLoaded, setupLocalize } from '../utils/localize';
import { getBatteryEntities, SECURITY_EXCLUDED_PLATFORMS } from '../utils/entity-filter';
import type { SummaryType } from '../types/strategy';
import { isEntityCurrentlyAvailable } from '../utils/availability-utils';
import {
  haveEntityStatesChanged,
  hasHassPresentationChanged,
  haveEntityMembershipChanged,
} from '../utils/card-element-utils';
import { getBatteryStatus } from '../utils/battery-utils';
import { countOpenCoverEntities } from '../utils/cover-state-utils';
import { countActiveClimateEntities } from '../utils/summary-view-utils';
import { getReportedClimateActivity } from '../utils/climate-state-utils';

interface SummaryCardConfig {
  summary_type: SummaryType;
  hide_mobile_app_batteries?: boolean;
  hide_battery_notes_entities?: boolean;
  battery_critical_threshold?: number;
  unavailable_batteries_bucket?: 'critical' | 'good';
  hide_unavailable_entities?: boolean;
  compact?: boolean;
  slim?: boolean;
  alignment?: 'start' | 'center';
  /** Overrides the default target view; an empty string disables navigation. */
  navigation_path?: string;
}

interface DisplayConfig {
  icon: string;
  name: string;
  color: string;
  path: string;
}

const COVER_DEVICE_CLASSES = new Set(['awning', 'blind', 'curtain', 'shade', 'shutter', 'window']);

const SECURITY_COVER_CLASSES = new Set(['door', 'garage', 'gate', 'window']);
const SECURITY_BINARY_SENSOR_CLASSES = new Set(['door', 'window', 'garage_door', 'opening', 'smoke', 'gas']);

/** Domains whose state metadata decides which entities a summary counts. */
const SUMMARY_CANDIDATE_DOMAINS: Record<SummaryType, readonly string[]> = {
  lights: ['light'],
  covers: ['cover'],
  security: ['lock', 'cover', 'binary_sensor'],
  batteries: ['sensor', 'binary_sensor'],
  climate: ['climate'],
  windows: ['binary_sensor', 'cover'],
};

const COLOR_MAP: Record<string, string> = {
  orange: 'var(--orange-color, #ff9800)',
  purple: 'var(--purple-color, #9c27b0)',
  yellow: 'var(--yellow-color, #ffc107)',
  red: 'var(--red-color, #f44336)',
  blue: 'var(--blue-color, #2196f3)',
  grey: 'var(--disabled-color, #bdbdbd)',
};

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
  /** Membership result of the current update cycle (computed once in shouldUpdate). */
  private _pendingMembershipChanged: boolean | null = null;

  static styles = css`
    :host {
      display: block;
      cursor: pointer;
    }
    ha-card {
      padding: 12px 16px;
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: flex-start;
      text-align: left;
      gap: 16px;
      height: 100%;
      min-height: 72px;
      box-sizing: border-box;
      background: var(--ha-card-background, var(--card-background-color));
      border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--divider-color));
      border-radius: var(--ha-card-border-radius, 12px);
      box-shadow: var(--ha-card-box-shadow, none);
      overflow: hidden;
    }
    ha-card:active {
      transform: scale(0.97);
      transition: transform 0.1s;
    }
    ha-card:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
    .icon-wrap {
      display: flex;
      align-items: center;
      justify-content: center;
      flex: 0 0 40px;
      width: 40px;
      height: 40px;
      color: var(--state-icon-color);
    }
    .icon {
      --mdc-icon-size: 28px;
      transition: color 0.3s;
    }
    .content {
      min-width: 0;
      flex: 1;
    }
    .name {
      font-size: 14px;
      font-weight: 500;
      line-height: 20px;
      color: var(--primary-text-color);
      overflow: hidden;
      text-overflow: ellipsis;
      overflow-wrap: anywhere;
    }
    ha-card.compact {
      padding: 8px 12px;
      gap: 10px;
      min-height: 52px;
    }
    ha-card.compact .icon-wrap {
      flex-basis: 32px;
      width: 32px;
      height: 32px;
    }
    ha-card.compact .icon {
      --mdc-icon-size: 22px;
    }
    ha-card.compact .name {
      font-size: 13px;
      line-height: 18px;
    }
    ha-card.slim {
      min-height: 42px;
      padding: 5px 10px;
      gap: 8px;
    }
    ha-card.slim .icon-wrap {
      flex-basis: 26px;
      width: 26px;
      height: 26px;
    }
    ha-card.slim .icon {
      --mdc-icon-size: 20px;
    }
    ha-card.slim .name {
      font-size: 12px;
      line-height: 16px;
    }
    ha-card.center {
      justify-content: center;
      text-align: center;
    }
    ha-card.center .content {
      flex: 0 1 auto;
    }
  `;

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

  private _isEntityRelevant(id: string, _state: HassEntity): boolean {
    return !Registry.isEntityExcludedWithStateCategory(id);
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
    const hass = this.hass;
    let result: string[];

    switch (this._config.summary_type) {
      case 'lights':
        result = Registry.getVisibleEntityIdsForDomain('light').filter(
          (id) => hass.states[id] && this._isEntityRelevant(id, hass.states[id])
        );
        break;

      case 'covers':
        result = Registry.getVisibleEntityIdsForDomain('cover').filter((id) => {
          const state = hass.states[id];
          if (!state) return false;
          if (!this._isEntityRelevant(id, state)) return false;
          const coverDeviceClass = state.attributes?.device_class;
          if (coverDeviceClass && !COVER_DEVICE_CLASSES.has(coverDeviceClass)) return false;
          return true;
        });
        break;

      case 'security': {
        const lockIds = Registry.getVisibleEntityIdsForDomain('lock');
        const coverIds = Registry.getVisibleEntityIdsForDomain('cover');
        const binarySensorIds = Registry.getVisibleEntityIdsForDomain('binary_sensor');

        result = [];
        for (const id of lockIds) {
          if (hass.states[id] && this._isEntityRelevant(id, hass.states[id])) {
            result.push(id);
          }
        }
        for (const id of coverIds) {
          const state = hass.states[id];
          if (!state || !this._isEntityRelevant(id, state)) continue;
          const deviceClass = state.attributes?.device_class;
          if (deviceClass !== undefined && SECURITY_COVER_CLASSES.has(deviceClass)) {
            result.push(id);
          }
        }
        for (const id of binarySensorIds) {
          const state = hass.states[id];
          if (!state || !this._isEntityRelevant(id, state)) continue;
          const entry = Registry.getEntity(id);
          if (entry?.platform && SECURITY_EXCLUDED_PLATFORMS.has(entry.platform)) continue;
          const deviceClass = state.attributes?.device_class;
          if (deviceClass !== undefined && SECURITY_BINARY_SENSOR_CLASSES.has(deviceClass)) {
            result.push(id);
          }
        }
        break;
      }

      case 'batteries': {
        result = getBatteryEntities(hass, this._config);
        break;
      }

      case 'climate':
        result = Registry.getVisibleEntityIdsForDomain('climate').filter(
          (id) => hass.states[id] && this._isEntityRelevant(id, hass.states[id])
        );
        break;

      case 'windows':
        // Window contacts and motorized windows only; doors stay in the security summary.
        result = [
          ...Registry.getVisibleEntityIdsForDomain('binary_sensor'),
          ...Registry.getVisibleEntityIdsForDomain('cover'),
        ].filter((id) => {
          const state = hass.states[id];
          if (!state || !this._isEntityRelevant(id, state)) return false;
          const platform = Registry.getEntity(id)?.platform;
          if (platform && SECURITY_EXCLUDED_PLATFORMS.has(platform)) return false;
          return state.attributes?.device_class === 'window';
        });
        break;

      default:
        result = [];
    }

    this._relevantEntityIds = new Set(result);
    debugLog(`summary-${type}: ${result.length} relevant entities`);
    timeEnd(`summary-getRelevant-${type}`);
  }

  /** Thermostats that report active heating; devices without `hvac_action` never count. */
  private _countHeating(): number {
    const hass = this.hass;
    if (!hass || !this._relevantEntityIds) return 0;
    let count = 0;
    for (const id of this._relevantEntityIds) {
      if (getReportedClimateActivity(hass.states[id]) === 'heating') count++;
    }
    return count;
  }

  private _calculateCount(): number {
    if (!this.hass) return 0;

    this._getRelevantEntities();
    if (!this._relevantEntityIds || this._relevantEntityIds.size === 0) return 0;

    const hass = this.hass;
    let count = 0;

    switch (this._config.summary_type) {
      case 'lights':
        for (const id of this._relevantEntityIds) {
          if (!isEntityCurrentlyAvailable(hass, id, this._config)) continue;
          if (hass.states[id]?.state === 'on') count++;
        }
        return count;

      case 'covers':
        return countOpenCoverEntities(hass, this._relevantEntityIds, this._config);

      case 'security':
        for (const id of this._relevantEntityIds) {
          if (!isEntityCurrentlyAvailable(hass, id, this._config)) continue;
          const state = hass.states[id];
          if (!state) continue;
          if (id.startsWith('lock.') && state.state === 'unlocked') count++;
          else if (id.startsWith('cover.') && state.state === 'open') count++;
          else if (id.startsWith('binary_sensor.') && state.state === 'on') count++;
        }
        return count;

      case 'batteries': {
        for (const id of this._relevantEntityIds) {
          if (getBatteryStatus(hass, id, this._config) === 'critical') count++;
        }
        return count;
      }

      case 'climate':
        return countActiveClimateEntities(hass, this._relevantEntityIds, this._config);

      case 'windows':
        for (const id of this._relevantEntityIds) {
          if (!isEntityCurrentlyAvailable(hass, id, this._config)) continue;
          const state = hass.states[id]?.state;
          if (id.startsWith('cover.') ? state === 'open' || state === 'opening' : state === 'on') count++;
        }
        return count;

      default:
        return 0;
    }
  }

  private _getDisplayConfig(): DisplayConfig {
    const count = this._count;
    const hasItems = count > 0;
    switch (this._config.summary_type) {
      case 'lights':
        return {
          icon: 'mdi:lamps',
          name: hasItems
            ? `${count} ${count === 1 ? localize('summary.lights_on_one') : localize('summary.lights_on_many')}`
            : localize('summary.lights_off'),
          color: hasItems ? 'orange' : 'grey',
          path: 'lights',
        };
      case 'covers':
        return {
          icon: 'mdi:blinds-horizontal',
          name: hasItems
            ? `${count} ${count === 1 ? localize('summary.covers_open_one') : localize('summary.covers_open_many')}`
            : localize('summary.covers_closed'),
          color: hasItems ? 'purple' : 'grey',
          path: 'covers',
        };
      case 'security':
        return {
          icon: 'mdi:security',
          name: hasItems ? `${count} ${localize('summary.security_unsafe')}` : localize('summary.security_safe'),
          color: hasItems ? 'yellow' : 'grey',
          path: 'security',
        };
      case 'batteries':
        return {
          icon: hasItems ? 'mdi:battery-alert' : 'mdi:battery-charging',
          name: hasItems
            ? `${count} ${count === 1 ? localize('summary.batteries_critical_one') : localize('summary.batteries_critical_many')}`
            : localize('summary.batteries_ok'),
          color: hasItems ? 'red' : 'grey',
          path: 'batteries',
        };
      case 'climate': {
        const heating = this._countHeating();
        if (heating > 0) {
          return {
            icon: 'mdi:fire',
            name: `${heating} ${localize(heating === 1 ? 'summary.climate_heating_one' : 'summary.climate_heating_many')}`,
            color: 'orange',
            path: 'climate',
          };
        }
        return {
          icon: 'mdi:thermostat',
          name: hasItems
            ? `${count} ${count === 1 ? localize('summary.climate_active_one') : localize('summary.climate_active_many')}`
            : localize('summary.climate_off'),
          color: hasItems ? 'orange' : 'grey',
          path: 'climate',
        };
      }
      case 'windows':
        return {
          icon: hasItems ? 'mdi:window-open-variant' : 'mdi:window-closed-variant',
          name: hasItems
            ? `${count} ${count === 1 ? localize('summary.windows_open_one') : localize('summary.windows_open_many')}`
            : localize('summary.windows_closed'),
          color: hasItems ? 'blue' : 'grey',
          path: 'security',
        };
    }
  }

  private _handleClick(): void {
    if (!this.hass) return;
    const navigationPath = this._config.navigation_path ?? this._getDisplayConfig().path;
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
    const display = this._getDisplayConfig();
    const colorCss = COLOR_MAP[display.color] || COLOR_MAP.grey;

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
        <div class="icon-wrap">
          <ha-icon class="icon" .icon=${display.icon} style="color: ${colorCss}"></ha-icon>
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
