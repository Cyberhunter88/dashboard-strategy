// ====================================================================
// Room options — entity groups of an area
// ====================================================================

import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import { localize } from '../../../utils/localize';
import { formatEntityDisplayName } from '../../../utils/name-utils';
import type { AreaEditorData } from '../../area-editor-data';
import { moveVisibleStack, presentStackKeys, renderRoomStackOrderPanel } from '../RoomStackOrderPanel';
import { renderAreaCustomCardsSection } from './AreaCustomCardsPanel';
import { renderBadgeGroup } from './BadgeGroupPanel';
import type { RoomsController } from '../../controllers/rooms-controller';

interface DomainGroup {
  key: string;
  label: string;
  icon: string;
}

function renderStackOrder(host: RoomsController, areaId: string, data: AreaEditorData): TemplateResult {
  const visible = presentStackKeys(data.groupedEntities, host._config);
  return renderRoomStackOrderPanel({
    areaId,
    order: host._getStacksOrder(areaId),
    visible,
    onMove: (key, direction) => {
      const order = host._getStacksOrder(areaId);
      const moved = moveVisibleStack(order, visible, key, direction);
      if (moved !== order) host._updateStacksOrder(areaId, moved);
    },
    ...host.stackDragSort,
  });
}

export function renderAreaEntities(host: RoomsController, areaId: string, data: AreaEditorData): TemplateResult {
  const {
    groupedEntities,
    hiddenEntities,
    badgeCandidates,
    additionalBadges,
    availableEntities,
    defaultShowNames,
    namesVisible,
    namesHidden,
  } = data;

  const hass = host._hass!;

  const domainGroups: DomainGroup[] = [
    { key: 'ups', label: localize('stacks.ups'), icon: 'mdi:power-plug-battery' },
    { key: 'lights', label: localize('editor.domain_lights'), icon: 'mdi:lightbulb' },
    { key: 'climate', label: localize('editor.domain_climate'), icon: 'mdi:thermostat' },
    { key: 'covers', label: localize('editor.domain_covers'), icon: 'mdi:window-shutter' },
    { key: 'covers_curtain', label: localize('editor.domain_covers_curtain'), icon: 'mdi:curtains' },
    { key: 'covers_window', label: localize('editor.domain_covers_window'), icon: 'mdi:window-open-variant' },
    { key: 'media_player', label: localize('editor.domain_media_player'), icon: 'mdi:speaker' },
    { key: 'scenes', label: localize('editor.domain_scenes'), icon: 'mdi:palette' },
    { key: 'vacuum', label: localize('editor.domain_vacuum'), icon: 'mdi:robot-vacuum' },
    { key: 'fan', label: localize('editor.domain_fan'), icon: 'mdi:fan' },
    { key: 'switches', label: localize('editor.domain_switches'), icon: 'mdi:light-switch' },
    { key: 'locks', label: localize('editor.domain_locks'), icon: 'mdi:lock' },
    { key: 'energy', label: localize('stacks.energy'), icon: 'mdi:lightning-bolt' },
    ...(host._config.show_helpers_section_in_rooms === true
      ? [{ key: 'helpers', label: localize('stacks.helpers'), icon: 'mdi:tune-variant' }]
      : []),
    ...(host._config.show_sensors_section_in_rooms === true
      ? [{ key: 'binary_sensors', label: localize('stacks.sensors'), icon: 'mdi:motion-sensor' }]
      : []),
  ];

  const hasEntities = domainGroups.some((g) => (groupedEntities[g.key]?.length ?? 0) > 0);
  const hasBadges = (badgeCandidates?.length ?? 0) > 0 || (additionalBadges?.length ?? 0) > 0;

  // Build a deduplicated entity list for the guided tile picker (all area entities)
  const areaPickerEntities: Array<{ entity_id: string; name: string }> = [];
  const seenPickerEntities = new Set<string>();
  const pushPickerEntity = (entityId: string): void => {
    if (!entityId || seenPickerEntities.has(entityId)) return;
    seenPickerEntities.add(entityId);
    const name = formatEntityDisplayName(entityId, hass);
    areaPickerEntities.push({ entity_id: entityId, name });
  };
  for (const group of domainGroups) {
    for (const entityId of (groupedEntities[group.key] as string[] | undefined) || []) {
      pushPickerEntity(entityId);
    }
  }
  for (const entityId of badgeCandidates || []) pushPickerEntity(entityId);
  for (const entityId of additionalBadges || []) pushPickerEntity(entityId);
  for (const e of availableEntities || []) pushPickerEntity(e.entity_id);
  areaPickerEntities.sort((a, b) => a.name.localeCompare(b.name));

  const customCardsSection = renderAreaCustomCardsSection(host.cards, areaId, areaPickerEntities);
  if (!hasEntities && !hasBadges) {
    return html`
      <div class="empty-state">${localize('editor.no_entities_in_area')}</div>
      ${renderStackOrder(host, areaId, data)} ${customCardsSection}
    `;
  }

  const expandedGroups = host._expandedGroups.get(areaId) || new Set<string>();

  return html`
    <div class="entity-groups">
      ${domainGroups.map((group) => {
        const entities = groupedEntities[group.key] as string[] | undefined;
        if (!entities || entities.length === 0) return nothing;

        const hiddenInGroup = (hiddenEntities[group.key] || []) as string[];
        const allHidden = entities.every((e) => hiddenInGroup.includes(e));
        const someHidden = entities.some((e) => hiddenInGroup.includes(e)) && !allHidden;
        const isGroupExpanded = expandedGroups.has(group.key);

        return html`
          <div class="entity-group" data-group=${group.key}>
            <div class="entity-group-header" @click=${() => host._toggleGroupExpand(areaId, group.key)}>
              <input
                type="checkbox"
                class="group-checkbox"
                data-area-id=${areaId}
                data-group=${group.key}
                ?checked=${!allHidden}
                .indeterminate=${someHidden}
                @click=${(e: Event) => e.stopPropagation()}
                @change=${(e: Event) => {
                  e.stopPropagation();
                  const checked = (e.target as HTMLInputElement).checked;
                  host._groupVisibilityChanged(areaId, group.key, checked, entities);
                }}
              />
              <ha-icon icon=${group.icon}></ha-icon>
              <span class="group-name">${group.label}</span>
              <span class="entity-count">${entities.length}</span>
              <button
                class="expand-button-small ${isGroupExpanded ? 'expanded' : ''}"
                @click=${(e: Event) => {
                  e.stopPropagation();
                  host._toggleGroupExpand(areaId, group.key);
                }}
              >
                <ha-icon class="expand-icon-small" icon="mdi:chevron-right"></ha-icon>
              </button>
            </div>
            ${
              isGroupExpanded
                ? html`
                    <div class="entity-list" data-area-id=${areaId} data-group=${group.key}>
                      ${entities.map((entityId) => {
                        const name = formatEntityDisplayName(entityId, hass);
                        const isEntityHidden = hiddenInGroup.includes(entityId);
                        return html`
                          <div class="entity-item">
                            <input
                              type="checkbox"
                              class="entity-checkbox"
                              ?checked=${!isEntityHidden}
                              @change=${(e: Event) =>
                                host._entityVisibilityChanged(
                                  areaId,
                                  group.key,
                                  entityId,
                                  (e.target as HTMLInputElement).checked
                                )}
                            />
                            <span class="entity-name">${name}</span>
                            <span class="entity-id">${entityId}</span>
                          </div>
                        `;
                      })}
                    </div>
                  `
                : nothing
            }
          </div>
        `;
      })}
      ${
        hasBadges
          ? renderBadgeGroup(
              host,
              areaId,
              badgeCandidates,
              additionalBadges,
              availableEntities,
              hiddenEntities,
              defaultShowNames,
              namesVisible,
              namesHidden,
              expandedGroups
            )
          : nothing
      }
      ${renderStackOrder(host, areaId, data)}
    </div>
    ${customCardsSection}
  `;
}
