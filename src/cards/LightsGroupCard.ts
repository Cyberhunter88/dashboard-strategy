// ====================================================================
// LIGHTS GROUP CARD — Reactive card for on/off light groups (LitElement)
// ====================================================================

import type { HomeAssistant } from '../types/homeassistant';
import type { LovelaceCardConfig } from '../types/lovelace';
import type { AreaRegistryEntry } from '../types/registries';
import { Registry } from '../Registry';
import { isEntityCurrentlyAvailable } from '../utils/availability-utils';
import { prunePool, reconcileChildren, type LovelaceCardElement } from '../utils/card-element-utils';
import { createEntityRenderKey } from '../utils/entity-render-key';
import { localize } from '../utils/localize';
import { sortLights, stripAreaName } from '../utils/name-utils';
import { buildAdaptiveTileCardConfig } from '../utils/tile-card-utils';
import { FloorAreaGroupCard, type FloorAreaGroupConfig } from './group/FloorAreaGroupCard';
import { groupCardStyles, lightGroupBlockStyles } from './group/group-card-styles';
import { buildLightHierarchy, getGroupMembers, type LightHierarchy } from './group/light-hierarchy';

interface LightsGroupConfig extends FloorAreaGroupConfig {
  entities?: string[];
  group_type: 'on' | 'off' | 'all';
  nested_groups?: boolean;
  heading_label?: string;
  heading_icon?: string;
  area?: AreaRegistryEntry;
  default_expanded?: boolean;
  /** `entities` carries a configured order; do not sort them again. */
  keep_order?: boolean;
}

class Simon42LightsGroupCard extends FloorAreaGroupCard<LightsGroupConfig> {
  static styles = [groupCardStyles, lightGroupBlockStyles];

  protected readonly domain = 'light';
  private readonly _groupContainers = new Map<string, HTMLElement>();
  private readonly _groupExpansion = new Map<string, boolean>();

  override setConfig(config: LightsGroupConfig): void {
    if (!['on', 'off', 'all'].includes(config.group_type)) {
      throw new Error('You need to define group_type (on/off/all)');
    }
    super.setConfig(config);
  }

  // -- Entities ---------------------------------------------------------

  protected override getMembershipCandidates(): Iterable<string> {
    return this._config.entities ?? super.getMembershipCandidates();
  }

  protected override getSourceIds(hass: HomeAssistant): string[] {
    const { entities } = this._config;
    const candidates =
      Array.isArray(entities) && entities.length > 0
        ? entities.filter((id) => id.startsWith('light.'))
        : Registry.getVisibleEntityIdsForDomain('light');
    return candidates.filter((id) => hass.states[id] !== undefined);
  }

  protected override getRelevantIds(hass: HomeAssistant, sourceIds: ReadonlySet<string>): string[] {
    const { config, group_type: groupType, keep_order: keepOrder } = this._config;
    const lights = [...sourceIds].filter(
      (id) =>
        isEntityCurrentlyAvailable(hass, id, config) && (groupType === 'all' || hass.states[id]?.state === groupType)
    );
    if (keepOrder === true) return lights;
    return lights.sort((a, b) =>
      sortLights(a, b, hass, config?.lights_sort_by, (entityId) => this._getDisplayName(hass, entityId))
    );
  }

  protected override getRenderKey(hass: HomeAssistant, entityIds: string[]): string {
    return createEntityRenderKey(entityIds, (entityId) => {
      const attributes = hass.states[entityId]?.attributes;
      return [
        this._getDisplayName(hass, entityId),
        attributes?.supported_features,
        attributes?.supported_color_modes,
        this._config.nested_groups === true ? getGroupMembers(attributes) : null,
      ];
    });
  }

  /** Inside a room, lights are named without the room name. */
  private _getDisplayName(hass: HomeAssistant, entityId: string): string | undefined {
    const { area } = this._config;
    return area ? stripAreaName(entityId, hass.areas[area.area_id] ?? area, hass) : undefined;
  }

  // -- Cards ------------------------------------------------------------

  protected override buildHeadingConfig(lights: string[], label?: string, icon?: string): LovelaceCardConfig {
    const isOn = this._config.group_type === 'on';
    const isAll = this._config.group_type === 'all';
    const heading = label
      ? `${label} (${lights.length})`
      : `${isAll ? this._config.heading_label || localize('room.lighting') : isOn ? localize('lights.on') : localize('lights.off')} (${lights.length})`;

    const badges =
      lights.length === 0
        ? []
        : [
            {
              type: 'button',
              icon: 'mdi:lightbulb-on',
              text: localize('lights.all_on'),
              tap_action: {
                action: 'perform-action',
                perform_action: 'light.turn_on',
                target: { entity_id: lights },
              },
              visibility: [
                { condition: 'or', conditions: lights.map((entity) => ({ condition: 'state', entity, state: 'off' })) },
              ],
            },
            {
              type: 'button',
              icon: 'mdi:lightbulb-off',
              text: localize('lights.all_off'),
              tap_action: {
                action: 'perform-action',
                perform_action: 'light.turn_off',
                target: { entity_id: lights },
              },
              visibility: [
                { condition: 'or', conditions: lights.map((entity) => ({ condition: 'state', entity, state: 'on' })) },
              ],
            },
          ];

    return {
      type: 'heading',
      heading,
      icon:
        icon ||
        this._config.heading_icon ||
        (isAll ? 'mdi:lightbulb-group' : isOn ? 'mdi:lightbulb-group' : 'mdi:lightbulb-group-off'),
      badges,
    };
  }

  protected override buildTileConfig(hass: HomeAssistant, entityId: string): LovelaceCardConfig {
    const cardConfig = buildAdaptiveTileCardConfig(hass, entityId, {
      vertical: false,
      state_content: 'last_changed',
      extendedControls: this._config.config?.extended_tile_controls === true,
    });
    const displayName = this._getDisplayName(hass, entityId);
    if (displayName) cardConfig.name = displayName;
    if (this._config.group_type === 'off') {
      delete cardConfig.features;
      delete cardConfig.features_position;
    }
    return cardConfig;
  }

  protected override getTileCard(entityId: string): LovelaceCardElement | undefined {
    const card = super.getTileCard(entityId);
    if (card) card.dataset.entityId = entityId;
    return card;
  }

  // -- Nested light groups ----------------------------------------------

  protected override renderGrid(grid: HTMLElement, entityIds: string[]): void {
    if (!this.hass) return;
    const hierarchy: LightHierarchy =
      this._config.nested_groups === true
        ? buildLightHierarchy(this.hass, entityIds)
        : { topLevelIds: entityIds, children: new Map() };
    this._renderHierarchy(grid, hierarchy.topLevelIds, hierarchy.children);
  }

  private _renderHierarchy(container: HTMLElement, entityIds: string[], children: Map<string, string[]>): void {
    reconcileChildren(
      container,
      entityIds.flatMap(
        (entityId) =>
          (children.get(entityId)?.length ? this._getOrCreateGroupContainer(entityId) : this.getTileCard(entityId)) ??
          []
      )
    );
    for (const entityId of entityIds) {
      const childIds = children.get(entityId);
      if (childIds?.length) this._syncGroupContainer(entityId, childIds, children);
    }
  }

  private _syncGroupContainer(entityId: string, childIds: string[], children: Map<string, string[]>): void {
    const container = this._getOrCreateGroupContainer(entityId);
    const cardSlot = container.querySelector('.group-card-slot') as HTMLElement;
    const childContainer = container.querySelector('.group-children') as HTMLElement;
    const card = this.getTileCard(entityId);
    if (card && card.parentNode !== cardSlot) cardSlot.replaceChildren(card);

    const expanded = this._isExpanded(entityId);
    container.querySelector('.group-toggle')?.setAttribute('aria-expanded', String(expanded));
    childContainer.hidden = !expanded;
    this._renderHierarchy(childContainer, childIds, children);
  }

  private _isExpanded(entityId: string): boolean {
    return this._groupExpansion.get(entityId) ?? this._config.default_expanded === true;
  }

  private _getOrCreateGroupContainer(entityId: string): HTMLElement {
    let container = this._groupContainers.get(entityId);
    if (container) return container;

    container = document.createElement('div');
    container.className = 'group-block';
    container.dataset.entityId = entityId;
    const groupHeader = document.createElement('div');
    groupHeader.className = 'group-header';

    const toggleButton = document.createElement('button');
    toggleButton.className = 'group-toggle';
    toggleButton.type = 'button';
    toggleButton.setAttribute('aria-expanded', 'false');

    const toggleIcon = document.createElement('ha-icon');
    toggleIcon.setAttribute('icon', 'mdi:chevron-right');
    toggleButton.appendChild(toggleIcon);

    const groupCardHost = document.createElement('div');
    groupCardHost.className = 'group-card-slot';

    groupHeader.append(toggleButton, groupCardHost);

    const childContainer = document.createElement('div');
    childContainer.className = 'group-children';
    childContainer.hidden = true;

    container.append(groupHeader, childContainer);

    toggleButton.addEventListener('click', () => {
      const expanded = !this._isExpanded(entityId);
      this._groupExpansion.set(entityId, expanded);
      toggleButton.setAttribute('aria-expanded', String(expanded));
      childContainer.hidden = !expanded;
    });

    this._groupContainers.set(entityId, container);
    return container;
  }

  protected override pruneTiles(activeIds: Set<string>): void {
    super.pruneTiles(activeIds);
    prunePool(this._groupContainers, activeIds);
  }
}

customElements.define('dashboard-strategy-lights-group-card', Simon42LightsGroupCard);
