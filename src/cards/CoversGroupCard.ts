// ====================================================================
// COVERS GROUP CARD — Reactive card for open/closed cover groups (LitElement)
// ====================================================================

import type { HomeAssistant } from '../types/homeassistant';
import type { LovelaceCardConfig } from '../types/lovelace';
import { Registry } from '../Registry';
import { isEntityCurrentlyAvailable } from '../utils/availability-utils';
import { reconcileChildren } from '../utils/card-element-utils';
import { isCoverRelevantForGroup } from '../utils/cover-state-utils';
import { createEntityRenderKey } from '../utils/entity-render-key';
import { localize } from '../utils/localize';
import { stripCoverType } from '../utils/name-utils';
import { buildAdaptiveTileCardConfig } from '../utils/tile-card-utils';
import { FloorAreaGroupCard, type FloorAreaGroupConfig } from './group/FloorAreaGroupCard';
import { groupCardStyles } from './group/group-card-styles';

interface CoversGroupConfig extends FloorAreaGroupConfig {
  group_type: 'open' | 'closed' | 'partially_open';
  show_partially_open?: boolean;
  device_classes?: string[];
  heading_open?: string;
  heading_closed?: string;
  heading_partial?: string;
  batch_open_text?: string;
  batch_close_text?: string;
}

const DEFAULT_DEVICE_CLASSES = ['awning', 'blind', 'curtain', 'shade', 'shutter', 'window'];

class Simon42CoversGroupCard extends FloorAreaGroupCard<CoversGroupConfig> {
  static styles = groupCardStyles;

  protected readonly domain = 'cover';

  protected override getSourceIds(hass: HomeAssistant): string[] {
    const deviceClasses = this._config.device_classes || DEFAULT_DEVICE_CLASSES;
    return Registry.getVisibleEntityIdsForDomain('cover').filter((id) => {
      const state = hass.states[id];
      if (!state) return false;
      const deviceClass = state.attributes?.device_class as string | undefined;
      // Covers without device_class only match the main group (multiple classes), not specialized groups like awnings/windows
      return deviceClass ? deviceClasses.includes(deviceClass) : deviceClasses.length > 1;
    });
  }

  protected override getRelevantIds(hass: HomeAssistant, sourceIds: ReadonlySet<string>): string[] {
    const { config, group_type: groupType, show_partially_open: showPartiallyOpen } = this._config;
    const relevant = [...sourceIds].filter((id) => {
      const state = hass.states[id];
      return (
        state !== undefined &&
        isEntityCurrentlyAvailable(hass, id, config) &&
        isCoverRelevantForGroup(state.state, state.attributes?.current_position, groupType, showPartiallyOpen === true)
      );
    });
    return relevant.sort((a, b) => {
      const lastA = hass.states[a]?.last_changed ?? '';
      const lastB = hass.states[b]?.last_changed ?? '';
      return lastB > lastA ? 1 : lastB < lastA ? -1 : 0;
    });
  }

  protected override getRenderKey(hass: HomeAssistant, entityIds: string[]): string {
    return createEntityRenderKey(entityIds, (id) => {
      const state = hass.states[id];
      if (!state) return null;
      // Structure only: tiles receive state and position through hass, so a
      // moving cover must not rebuild the whole group on every position report.
      return [state.attributes.friendly_name, state.attributes.supported_features, state.attributes.device_class];
    });
  }

  protected override buildHeadingConfig(covers: string[], floorLabel?: string, floorIcon?: string): LovelaceCardConfig {
    const groupType = this._config.group_type;
    const openText = this._config.batch_open_text || localize('covers.open_all');
    const closeText = this._config.batch_close_text || localize('covers.close_all');

    if (groupType === 'partially_open') {
      const headingLabel = floorLabel || this._config.heading_partial || localize('covers.partially_open');
      return {
        type: 'heading',
        heading: `${headingLabel} (${covers.length})`,
        icon: floorIcon || 'mdi:blinds-horizontal',
        badges: [
          {
            type: 'button',
            icon: 'mdi:arrow-up',
            text: openText,
            tap_action: {
              action: 'perform-action',
              perform_action: 'cover.open_cover',
              target: { entity_id: covers },
            },
          },
          {
            type: 'button',
            icon: 'mdi:arrow-down',
            text: closeText,
            tap_action: {
              action: 'perform-action',
              perform_action: 'cover.close_cover',
              target: { entity_id: covers },
            },
          },
        ],
      };
    }

    const isOpen = groupType === 'open';
    const headingLabel =
      floorLabel ||
      (isOpen
        ? this._config.heading_open || localize('covers.open')
        : this._config.heading_closed || localize('covers.closed'));
    return {
      type: 'heading',
      heading: `${headingLabel} (${covers.length})`,
      icon: floorIcon || (isOpen ? 'mdi:blinds-horizontal' : 'mdi:blinds'),
      badges: [
        {
          type: 'button',
          icon: isOpen ? 'mdi:arrow-down' : 'mdi:arrow-up',
          text: isOpen ? closeText : openText,
          tap_action: {
            action: 'perform-action',
            perform_action: isOpen ? 'cover.close_cover' : 'cover.open_cover',
            target: { entity_id: covers },
          },
        },
      ],
    };
  }

  protected override buildTileConfig(hass: HomeAssistant, entityId: string): LovelaceCardConfig {
    return buildAdaptiveTileCardConfig(hass, entityId, {
      name: stripCoverType(entityId, hass),
      vertical: false,
      state_content: ['current_position', 'last_changed'],
    });
  }

  protected override renderGrid(grid: HTMLElement, entityIds: string[]): void {
    reconcileChildren(
      grid,
      entityIds.flatMap((entityId) => this.getTileCard(entityId) ?? [])
    );
  }
}

customElements.define('dashboard-strategy-covers-group-card', Simon42CoversGroupCard);
