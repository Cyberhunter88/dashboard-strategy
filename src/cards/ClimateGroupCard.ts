// ====================================================================
// CLIMATE GROUP CARD — thermostats grouped live by activity
// ====================================================================
// The strategy only regenerates on registry changes, so grouping by
// "is heating" must happen here and not in the view strategy.
// ====================================================================

import { LitElement, css, html, nothing, type PropertyValues } from 'lit';
import type { HomeAssistant } from '../types/homeassistant';
import type { Simon42StrategyConfig } from '../types/strategy';
import { Registry } from '../Registry';
import { trackHassUpdate } from '../utils/debug';
import { isEntityCurrentlyAvailable } from '../utils/availability-utils';
import { getClimateActivity, type ClimateActivity } from '../utils/climate-state-utils';
import { localize, onLanguageLoaded, setupLocalize } from '../utils/localize';
import { buildClimateTileCardConfig, CLIMATE_TILE_CARD_TYPE } from '../utils/tile-card-utils';
import {
  createHeadingCardElement,
  createTileCardElement,
  hasHassPresentationChanged,
  haveEntityMembershipChanged,
  haveEntityStatesChanged,
  propagateHassToCards,
  setPooledCardConfig,
  type LovelaceCardElement,
} from '../utils/card-element-utils';

const GROUPS: readonly { activity: ClimateActivity; icon: string }[] = [
  { activity: 'heating', icon: 'mdi:fire' },
  { activity: 'cooling', icon: 'mdi:snowflake' },
  { activity: 'idle', icon: 'mdi:thermostat' },
  { activity: 'off', icon: 'mdi:power-off' },
];

type ClimateGroups = Record<ClimateActivity, string[]>;

class DashboardStrategyClimateGroupCard extends LitElement {
  static properties = {
    hass: { attribute: false },
  };

  public hass?: HomeAssistant;
  private _config: Simon42StrategyConfig = {};
  private _sourceIds: string[] | null = null;
  private _groups: ClimateGroups = { heating: [], cooling: [], idle: [], off: [] };
  private _tiles = new Map<string, LovelaceCardElement>();
  private _headings = new Map<ClimateActivity, LovelaceCardElement>();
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
    .group,
    .tiles {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 8px;
      min-width: 0;
    }
  `;

  override connectedCallback(): void {
    super.connectedCallback();
    this._unsubscribeLanguage = onLanguageLoaded(() => this.requestUpdate());
  }

  override disconnectedCallback(): void {
    this._unsubscribeLanguage?.();
    this._unsubscribeLanguage = undefined;
    super.disconnectedCallback();
  }

  setConfig(config: { config?: Simon42StrategyConfig }): void {
    this._config = config.config || {};
    this._sourceIds = null;
    this._tiles.clear();
    this.requestUpdate();
  }

  getCardSize(): number {
    return Math.max(1, this._sourceIds?.length ?? 1);
  }

  getGridOptions() {
    return { columns: 'full', rows: 'auto' } as const;
  }

  protected shouldUpdate(changedProps: PropertyValues): boolean {
    if (!this.hass || !changedProps.has('hass')) return true;
    const oldHass = changedProps.get('hass') as HomeAssistant | undefined;
    if (
      !this._sourceIds ||
      hasHassPresentationChanged(oldHass, this.hass) ||
      haveEntityMembershipChanged(oldHass, this.hass, Registry.getVisibleCandidateIdsForDomain('climate'))
    ) {
      this._sourceIds = null;
      return true;
    }
    return haveEntityStatesChanged(oldHass, this.hass, this._sourceIds);
  }

  protected willUpdate(): void {
    if (!this.hass) return;
    trackHassUpdate('climate-group-card');
    setupLocalize(this.hass);
    if (!this._sourceIds) {
      Registry.initialize(this.hass, this._config);
      this._sourceIds = Registry.getVisibleEntityIdsForDomain('climate').filter((id) => this.hass!.states[id]);
    }

    const groups: ClimateGroups = { heating: [], cooling: [], idle: [], off: [] };
    for (const id of this._sourceIds) {
      if (isEntityCurrentlyAvailable(this.hass, id, this._config))
        groups[getClimateActivity(this.hass.states[id])].push(id);
    }
    this._groups = groups;
    propagateHassToCards(this.hass, this._headings.values(), this._tiles.values());
  }

  protected render() {
    if (!this.hass) return nothing;
    return html`
      <div class="groups">
        ${GROUPS.filter(({ activity }) => this._groups[activity].length > 0).map(
          ({ activity }) => html`
            <section class="group" data-activity=${activity}>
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
    const rendered = new Set<string>();
    for (const { activity, icon } of GROUPS) {
      const ids = this._groups[activity];
      const section = this.renderRoot.querySelector(`[data-activity="${activity}"]`);
      if (!section) continue;

      const heading = this._heading(activity);
      setPooledCardConfig(heading, {
        type: 'heading',
        heading: `${localize(`climate.${activity}`)} (${ids.length})`,
        heading_style: 'title',
        icon,
      });
      this._place(section.querySelector('.heading')!, [heading]);
      this._place(
        section.querySelector('.tiles')!,
        ids.map((id) => this._tile(id))
      );
      for (const id of ids) rendered.add(id);
    }
    for (const id of this._tiles.keys()) if (!rendered.has(id)) this._tiles.delete(id);
  }

  /** Moves pooled cards only when the order changed, so an open control keeps its state. */
  private _place(slot: Element, cards: LovelaceCardElement[]): void {
    if (slot.children.length === cards.length && cards.every((card, index) => slot.children[index] === card)) return;
    slot.replaceChildren(...cards);
  }

  private _heading(activity: ClimateActivity): LovelaceCardElement {
    let heading = this._headings.get(activity);
    if (!heading) {
      heading = createHeadingCardElement();
      this._headings.set(activity, heading);
      heading.hass = this.hass;
    }
    return heading;
  }

  private _tile(entityId: string): LovelaceCardElement {
    const config = buildClimateTileCardConfig(this.hass!, entityId, this._config, {
      vertical: false,
      // Current next to target temperature makes the gap visible at a glance.
      state_content: ['hvac_action', 'current_temperature', 'temperature'],
      extendedControls: this._config.extended_tile_controls === true,
    });
    let tile = this._tiles.get(entityId);
    if (!tile) {
      tile =
        config.type === CLIMATE_TILE_CARD_TYPE
          ? (document.createElement('dashboard-strategy-climate-tile-card') as LovelaceCardElement)
          : createTileCardElement();
      this._tiles.set(entityId, tile);
    }
    setPooledCardConfig(tile, config);
    tile.hass = this.hass;
    return tile;
  }
}

customElements.define('dashboard-strategy-climate-group-card', DashboardStrategyClimateGroupCard);
