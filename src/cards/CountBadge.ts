// ====================================================================
// COUNT BADGE — live number of pending updates or unavailable devices
// ====================================================================
// The strategy only regenerates on registry changes, so a count baked into
// a native badge goes stale. This badge counts on state updates and hides
// itself at zero; `hui-badge` honors the `hidden` property.
// ====================================================================

import type { HomeAssistant } from '../types/homeassistant';
import { Registry } from '../Registry';
import { hasHassPresentationChanged, haveEntityStatesChanged } from '../utils/card-element-utils';
import { localize, onLanguageLoaded, setupLocalize } from '../utils/localize';
import {
  buildMaintenanceScan,
  countUnavailable,
  pendingUpdateIds,
  type MaintenanceScan,
} from '../utils/maintenance-utils';

type CountKind = 'updates' | 'unavailable';

interface CountBadgeConfig {
  count: CountKind;
  /** Without a path the badge is informational. */
  navigation_path?: string;
}

const APPEARANCE: Record<CountKind, { icon: string; color: string; labelKey: string }> = {
  updates: { icon: 'mdi:update', color: 'var(--orange-color, #ff9800)', labelKey: 'maintenance.updates' },
  unavailable: {
    icon: 'mdi:alert-circle-outline',
    color: 'var(--red-color, #f44336)',
    labelKey: 'maintenance.unavailable',
  },
};

class DashboardStrategyCountBadge extends HTMLElement {
  private _hass?: HomeAssistant;
  private _config?: CountBadgeConfig;
  private _scan?: MaintenanceScan;
  private _count = 0;
  private _unsubscribeLanguage?: () => void;

  setConfig(config: CountBadgeConfig): void {
    if (config?.count !== 'updates' && config?.count !== 'unavailable') throw new Error('Count badge: unknown count');
    this._config = config;
    this._scan = undefined;
    this._count = 0;
    // Not in the constructor: custom elements must not set attributes there.
    this.hidden = true;
    if (this._hass) this._update();
  }

  set hass(hass: HomeAssistant) {
    const previous = this._hass;
    this._hass = hass;
    if (hasHassPresentationChanged(previous, hass)) {
      setupLocalize(hass);
      if (Registry.initialized) Registry.initialize(hass, Registry.config);
      this._scan = undefined;
    } else if (previous?.states === hass.states) {
      return;
    }
    if (
      this._scan &&
      this._config?.count === 'updates' &&
      !haveEntityStatesChanged(previous, hass, this._scan.updateIds)
    ) {
      return;
    }
    this._update();
  }

  connectedCallback(): void {
    // Translations other than English load on demand; refresh once they arrive.
    this._unsubscribeLanguage = onLanguageLoaded(() => this._render());
  }

  disconnectedCallback(): void {
    this._unsubscribeLanguage?.();
    this._unsubscribeLanguage = undefined;
  }

  private _update(): void {
    if (!this._hass || !this._config || !Registry.initialized) return;
    const rescanned = !this._scan;
    this._scan ??= buildMaintenanceScan(this._hass, Registry.config);
    const count =
      this._config.count === 'updates'
        ? pendingUpdateIds(this._hass, this._scan).length
        : countUnavailable(this._hass, this._scan);
    if (count === this._count && !rescanned) return;
    this._count = count;
    this.hidden = count === 0;
    this._render();
  }

  private _render(): void {
    if (!this._config || this._count === 0) return;
    const { icon, color, labelKey } = APPEARANCE[this._config.count];
    const path = this._config.navigation_path;

    const style = document.createElement('style');
    style.textContent = ':host { display: inline-block; } :host([hidden]) { display: none; }';

    const iconElement = document.createElement('ha-icon');
    iconElement.slot = 'icon';
    iconElement.setAttribute('icon', icon);

    const badge = document.createElement('ha-badge');
    badge.style.setProperty('--badge-color', color);
    badge.setAttribute('type', path ? 'button' : 'badge');
    badge.setAttribute('label', localize(labelKey));
    badge.append(iconElement, String(this._count));
    if (path) {
      badge.addEventListener('click', () => this._navigate(path));
      badge.addEventListener('keydown', (event) => {
        if ((event.key !== 'Enter' && event.key !== ' ') || event.repeat) return;
        event.preventDefault();
        this._navigate(path);
      });
    }

    (this.shadowRoot ?? this.attachShadow({ mode: 'open' })).replaceChildren(style, badge);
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
}

customElements.define('dashboard-strategy-count-badge', DashboardStrategyCountBadge);
