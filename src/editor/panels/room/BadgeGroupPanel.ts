// ====================================================================
// Room options — badge selection of an area
// ====================================================================

import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import { resolveShowName } from '../../../utils/badge-utils';
import { localize } from '../../../utils/localize';
import { formatEntityDisplayName } from '../../../utils/name-utils';
import type { RoomsController } from '../../controllers/rooms-controller';

export function renderBadgeGroup(
  host: RoomsController,
  areaId: string,
  badgeCandidates: string[],
  additionalBadges: string[],
  availableEntities: Array<{ entity_id: string; name: string }>,
  hiddenEntities: Record<string, string[]>,
  defaultShowNames: Set<string>,
  namesVisible: string[],
  namesHidden: string[],
  expandedGroups: Set<string>
): TemplateResult {
  const hass = host._hass!;
  const totalCount = badgeCandidates.length + additionalBadges.length;
  if (totalCount === 0) return html``;

  const hiddenInBadges = hiddenEntities['badges'] || [];
  const allHidden = badgeCandidates.length > 0 && badgeCandidates.every((e) => hiddenInBadges.includes(e));
  const someHidden = badgeCandidates.some((e) => hiddenInBadges.includes(e)) && !allHidden;

  const namesVisibleSet = new Set(namesVisible || []);
  const namesHiddenSet = new Set(namesHidden || []);

  const isNameShown = (entityId: string): boolean =>
    resolveShowName(entityId, defaultShowNames.has(entityId), namesVisibleSet, namesHiddenSet);

  const isGroupExpanded = expandedGroups.has('badges');

  return html`
    <div class="entity-group" data-group="badges">
      <div class="entity-group-header" @click=${() => host._toggleGroupExpand(areaId, 'badges')}>
        <input
          type="checkbox"
          class="group-checkbox"
          data-area-id=${areaId}
          data-group="badges"
          ?checked=${!allHidden}
          .indeterminate=${someHidden}
          @click=${(e: Event) => e.stopPropagation()}
          @change=${(e: Event) => {
            e.stopPropagation();
            const checked = (e.target as HTMLInputElement).checked;
            host._groupVisibilityChanged(areaId, 'badges', checked, badgeCandidates);
          }}
        />
        <ha-icon icon="mdi:checkbox-multiple-blank-circle"></ha-icon>
        <span class="group-name">${localize('editor.domain_badges')}</span>
        <span class="entity-count">${totalCount}</span>
        <button
          class="expand-button-small ${isGroupExpanded ? 'expanded' : ''}"
          @click=${(e: Event) => {
            e.stopPropagation();
            host._toggleGroupExpand(areaId, 'badges');
          }}
        >
          <ha-icon class="expand-icon-small" icon="mdi:chevron-right"></ha-icon>
        </button>
      </div>
      ${
        isGroupExpanded
          ? html`
              <div class="entity-list" data-area-id=${areaId} data-group="badges">
                ${badgeCandidates.map((entityId) => {
                  const name = formatEntityDisplayName(entityId, hass);
                  const isHidden = hiddenInBadges.includes(entityId);
                  const showName = isNameShown(entityId);

                  return html`
                    <div class="entity-item">
                      <input
                        type="checkbox"
                        class="entity-checkbox"
                        ?checked=${!isHidden}
                        @change=${(e: Event) =>
                          host._entityVisibilityChanged(
                            areaId,
                            'badges',
                            entityId,
                            (e.target as HTMLInputElement).checked
                          )}
                      />
                      <span class="entity-name">${name}</span>
                      <input
                        type="checkbox"
                        class="badge-name-checkbox"
                        ?checked=${showName}
                        title=${localize('editor.badges_show_name')}
                        @change=${(e: Event) =>
                          host._badgeShowNameChanged(areaId, entityId, (e.target as HTMLInputElement).checked)}
                      />
                      <span class="badge-name-label">${localize('editor.badges_name_short')}</span>
                      <span class="entity-id">${entityId}</span>
                    </div>
                  `;
                })}
                ${
                  additionalBadges.length > 0
                    ? html`
                        <div class="badge-separator">${localize('editor.badges_additional')}</div>
                        ${additionalBadges.map((entityId) => {
                          const name = formatEntityDisplayName(entityId, hass);
                          const showName = isNameShown(entityId);

                          return html`
                            <div class="entity-item badge-additional-item">
                              <span class="entity-name">${name}</span>
                              <input
                                type="checkbox"
                                class="badge-name-checkbox"
                                ?checked=${showName}
                                title=${localize('editor.badges_show_name')}
                                @change=${(e: Event) =>
                                  host._badgeShowNameChanged(areaId, entityId, (e.target as HTMLInputElement).checked)}
                              />
                              <span class="badge-name-label">${localize('editor.badges_name_short')}</span>
                              <span class="entity-id">${entityId}</span>
                              <button
                                class="badge-remove-btn"
                                title=${localize('editor.badges_remove')}
                                @click=${() => host._badgeAdditionalChanged(areaId, entityId, false)}
                              >
                                <ha-icon icon="mdi:close"></ha-icon>
                              </button>
                            </div>
                          `;
                        })}
                      `
                    : nothing
                }
                ${
                  availableEntities.length > 0
                    ? html`
                        <div class="badge-add-section">
                          <select class="badge-entity-picker" data-area-id=${areaId}>
                            <option value="">${localize('editor.badges_select_entity')}</option>
                            ${availableEntities.map(
                              (e) => html` <option value=${e.entity_id}>${e.name} (${e.entity_id})</option> `
                            )}
                          </select>
                          <button class="badge-add-button" @click=${(e: Event) => host._addBadgeFromPicker(e, areaId)}>
                            ${localize('editor.badges_add')}
                          </button>
                        </div>
                      `
                    : nothing
                }
              </div>
            `
          : nothing
      }
    </div>
  `;
}
