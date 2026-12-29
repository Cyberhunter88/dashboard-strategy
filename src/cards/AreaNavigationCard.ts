// ====================================================================
// AREA NAVIGATION CARD
// ====================================================================
// Thin wrapper around HA's native area card. The native card keeps all
// rendering/features, while this wrapper performs room navigation reliably.
// ====================================================================

import type { HomeAssistant } from '../types/homeassistant';
import type { LovelaceCardConfig } from '../types/lovelace';

/** Area sensors resolved by the strategy that differ from the HA area settings. */
export interface AreaSensorOverrides {
  temperature_entity_id?: string;
  humidity_entity_id?: string;
}

interface AreaNavigationCardConfig extends LovelaceCardConfig {
  navigation_path: string;
  area_sensor_overrides?: AreaSensorOverrides;
  /** The card glows while one of these lights is on. */
  light_entities?: string[];
}

type NativeAreaCard = HTMLElement & {
  hass?: HomeAssistant;
  setConfig?: (config: LovelaceCardConfig) => void;
  getCardSize?: () => number;
};

/** Keys of this wrapper that the native card must not receive. */
const WRAPPER_KEYS = new Set(['navigation_path', 'type', 'area_sensor_overrides', 'light_entities']);

const LIT_COLOR = 'var(--amber-color, #ffc107)';
const LIT_STYLES = {
  // ha-card reads both variables, so the glow needs no extra element.
  '--ha-card-background': `linear-gradient(100deg, color-mix(in srgb, ${LIT_COLOR} 34%, var(--card-background-color, #fff)), color-mix(in srgb, ${LIT_COLOR} 10%, var(--card-background-color, #fff)))`,
  '--ha-card-border-color': `color-mix(in srgb, ${LIT_COLOR} 60%, transparent)`,
};

interface LovelaceCardHelpers {
  createCardElement(config: LovelaceCardConfig): NativeAreaCard;
}

declare global {
  interface Window {
    loadCardHelpers?: () => Promise<LovelaceCardHelpers>;
  }
}

class DashboardStrategyAreaNavigationCard extends HTMLElement {
  private _hass?: HomeAssistant;
  private _config?: AreaNavigationCardConfig;
  private _card?: NativeAreaCard;
  private _renderToken = 0;
  private _areasSource?: HomeAssistant['areas'];
  private _areasOverride?: HomeAssistant['areas'];
  private _pending = false;
  private _lit = false;
  private _tapStart: { pointerId: number; x: number; y: number } | null = null;
  private _lastPointerNavigation = 0;
  private readonly _boundHandleClick = (ev: MouseEvent) => this._handleClick(ev);
  private readonly _boundHandlePointerDown = (ev: PointerEvent) => this._handlePointerDown(ev);
  private readonly _boundHandlePointerUp = (ev: PointerEvent) => this._handlePointerUp(ev);
  private readonly _boundHandleKeyDown = (ev: KeyboardEvent) => {
    if ((ev.key === 'Enter' || ev.key === ' ') && this._canNavigate(ev) && !ev.repeat) this._navigate(ev);
  };

  set hass(hass: HomeAssistant | undefined) {
    const statesChanged = this._hass?.states !== hass?.states;
    this._hass = hass;
    this._updateLabel();
    if (statesChanged && this._updateLit()) this._updateNativeCard();
    if (this._card) this._card.hass = this._nativeHass();
  }

  get hass(): HomeAssistant | undefined {
    return this._hass;
  }

  setConfig(config: AreaNavigationCardConfig): void {
    this._config = config;
    this._areasOverride = undefined;
    this._updateLabel();
    this._updateLit();
    this._ensureCard();
  }

  connectedCallback(): void {
    this.style.display = 'block';
    this.style.cursor = 'pointer';
    this.style.touchAction = 'manipulation';
    this.tabIndex = 0;
    this.setAttribute('role', 'link');
    this._updateLabel();
    this.addEventListener('keydown', this._boundHandleKeyDown);
    this.addEventListener('pointerdown', this._boundHandlePointerDown, { capture: true });
    this.addEventListener('pointerup', this._boundHandlePointerUp, { capture: true });
    this.addEventListener('click', this._boundHandleClick, { capture: true });
    this._ensureCard();
  }

  disconnectedCallback(): void {
    this._renderToken++;
    this._pending = false;
    this.removeEventListener('keydown', this._boundHandleKeyDown);
    this._tapStart = null;
    this.removeEventListener('pointerdown', this._boundHandlePointerDown, { capture: true });
    this.removeEventListener('pointerup', this._boundHandlePointerUp, { capture: true });
    this.removeEventListener('click', this._boundHandleClick, { capture: true });
  }

  private _ensureCard(): void {
    if (!this._config || !this.isConnected) return;

    if (this._card) {
      this._updateNativeCard();
      return;
    }

    if (this._pending) return;
    this._pending = true;

    const token = ++this._renderToken;
    const nativeConfig = this._createNativeConfig();

    void this._createNativeCard(nativeConfig)
      .then((card) => {
        if (token !== this._renderToken || !this.isConnected) return;
        this._pending = false;

        this._card = card;
        this._updateNativeCard();
        if (this._hass) this._card.hass = this._nativeHass();
        this.replaceChildren(this._card);
      })
      .catch(() => {
        if (token === this._renderToken) {
          this._card = undefined;
          this._pending = false;
        }
      });
  }

  private async _createNativeCard(config: LovelaceCardConfig): Promise<NativeAreaCard> {
    if (window.loadCardHelpers) {
      const helpers = await window.loadCardHelpers();
      const card = helpers.createCardElement(config);
      // HA may return an unregistered element while its native card chunk loads.
      // Keep one pending element instead of recreating it in a microtask loop.
      if (typeof card.setConfig !== 'function') {
        await customElements.whenDefined(card.localName);
        customElements.upgrade(card);
      }
      return card;
    }

    await customElements.whenDefined('hui-area-card');
    const card = document.createElement('hui-area-card') as NativeAreaCard;
    card.setConfig?.(config);
    return card;
  }

  /**
   * The native card reads temperature/humidity from the area settings. When
   * the strategy replaced an assigned sensor (no_dboard, hidden, no state),
   * hand the native card an area entry pointing at the replacement. The
   * areas object is rebuilt only when Home Assistant's areas change.
   */
  private _nativeHass(): HomeAssistant | undefined {
    const hass = this._hass;
    const overrides = this._config?.area_sensor_overrides;
    const areaId = this._config?.area as string | undefined;
    if (!hass || !overrides || !areaId || !hass.areas?.[areaId]) return hass;
    if (this._areasSource !== hass.areas || !this._areasOverride) {
      this._areasSource = hass.areas;
      this._areasOverride = { ...hass.areas, [areaId]: { ...hass.areas[areaId], ...overrides } };
    }
    return { ...hass, areas: this._areasOverride };
  }

  private _createNativeConfig(): LovelaceCardConfig {
    if (!this._config) return { type: 'area' };
    const areaConfig: LovelaceCardConfig = Object.fromEntries(
      Object.entries(this._config).filter(([key]) => !WRAPPER_KEYS.has(key))
    ) as LovelaceCardConfig;

    return {
      // Tints the area icon; an explicit color wins.
      ...(this._lit ? { color: 'amber' } : {}),
      ...areaConfig,
      type: 'area',
      tap_action: { action: 'none' },
    };
  }

  private _isControlEvent(ev: Event): boolean {
    const path = ev.composedPath();
    for (const node of path) {
      if (!(node instanceof HTMLElement)) continue;
      if (node === this || node === this._card) continue;

      const tagName = node.tagName.toLowerCase();
      if (
        node.matches('a, button, input, select, textarea, mwc-button, ha-icon-button, ha-control-button') ||
        tagName.includes('control') ||
        tagName.includes('button')
      ) {
        return true;
      }
    }

    return false;
  }

  private _canNavigate(ev: Event): boolean {
    return !!this._config?.navigation_path && !ev.defaultPrevented && !this._isControlEvent(ev);
  }

  private _navigate(ev: Event): void {
    if (!this._config?.navigation_path) return;
    ev.preventDefault();
    ev.stopPropagation();
    window.history.pushState(null, '', this._config.navigation_path);
    window.dispatchEvent(new Event('location-changed'));
  }

  private _handlePointerDown(ev: PointerEvent): void {
    if (ev.pointerType === 'mouse' || !this._canNavigate(ev)) {
      this._tapStart = null;
      return;
    }

    this._tapStart = {
      pointerId: ev.pointerId,
      x: ev.clientX,
      y: ev.clientY,
    };
  }

  private _handlePointerUp(ev: PointerEvent): void {
    if (
      ev.pointerType === 'mouse' ||
      !this._tapStart ||
      this._tapStart.pointerId !== ev.pointerId ||
      !this._canNavigate(ev)
    ) {
      this._tapStart = null;
      return;
    }

    const dx = Math.abs(ev.clientX - this._tapStart.x);
    const dy = Math.abs(ev.clientY - this._tapStart.y);
    this._tapStart = null;

    if (dx > 12 || dy > 12) return;

    this._lastPointerNavigation = Date.now();
    this._navigate(ev);
  }

  private _handleClick(ev: MouseEvent): void {
    if (Date.now() - this._lastPointerNavigation < 750) {
      ev.preventDefault();
      ev.stopPropagation();
      return;
    }

    if (!this._canNavigate(ev)) return;
    this._navigate(ev);
  }

  private _updateNativeCard(): void {
    if (!this._card || !this._config) return;

    const nativeConfig = this._createNativeConfig();
    if (typeof this._card.setConfig === 'function') {
      this._card.setConfig(nativeConfig);
      if (this._hass) this._card.hass = this._nativeHass();
      return;
    }

    // A helper-provided placeholder must never trigger repeated creation.
  }

  getCardSize(): number {
    return this._card?.getCardSize?.() ?? 1;
  }

  /** Returns whether the lit state changed. */
  private _updateLit(): boolean {
    const lit = (this._config?.light_entities ?? []).some((id) => this._hass?.states[id]?.state === 'on');
    if (lit === this._lit) return false;
    this._lit = lit;
    for (const [property, value] of Object.entries(LIT_STYLES)) {
      if (lit) this.style.setProperty(property, value);
      else this.style.removeProperty(property);
    }
    return true;
  }

  private _updateLabel(): void {
    const label = String(
      this._config?.name ?? this._hass?.areas[String(this._config?.area)]?.name ?? this._config?.area ?? ''
    );
    // Runs on every hass update; only touch the DOM when the name changed.
    if (this.getAttribute('aria-label') !== label) this.setAttribute('aria-label', label);
  }
}

customElements.define('dashboard-strategy-area-card', DashboardStrategyAreaNavigationCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: 'dashboard-strategy-area-card',
  name: 'Dashboard Strategy Area Card',
  description: 'Native area card with reliable dashboard strategy navigation',
});
