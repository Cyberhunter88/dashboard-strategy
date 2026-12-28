// ====================================================================
// Room options — custom cards of an area
// ====================================================================

import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import type { AreaCustomCard } from '../../../types/strategy';
import { localize } from '../../../utils/localize';
import { getCustomCardEditorLabel } from '../../weather-start-layout';
import { renderYamlStatus } from '../../yaml-status';
import type { AreaCardsController } from '../../controllers/area-cards-controller';

function renderAreaCustomCardItem(
  host: AreaCardsController,
  areaId: string,
  card: AreaCustomCard,
  index: number,
  availableEntities: Array<{ entity_id: string; name: string }>
): TemplateResult {
  const mode = card.mode || 'yaml';
  const position = card.position || 'bottom';

  const validationMsg = renderYamlStatus(card._yaml_error, Boolean(card.yaml));

  return html`
    <div class="custom-item" data-index=${index}>
      <div class="custom-item-header">
        <strong>${getCustomCardEditorLabel(card, localize('editor.area_custom_card_new'))}</strong>
        <button class="btn-remove" @click=${() => host._removeAreaCustomCard(areaId, index)}>
          <ha-icon icon="mdi:close"></ha-icon>
        </button>
      </div>
      <div class="custom-item-fields">
        <label>${localize('editor.card_editor_title_label')}</label>
        <input
          type="text"
          .value=${card.editor_title || ''}
          placeholder=${localize('editor.card_editor_title_placeholder')}
          @change=${(e: Event) =>
            host._updateAreaCustomCardField(areaId, index, 'editor_title', (e.target as HTMLInputElement).value)}
        />
        <div class="description">${localize('editor.card_editor_title_help')}</div>
        <label>${localize('editor.card_dashboard_title_label')}</label>
        <input
          type="text"
          .value=${card.title || ''}
          placeholder=${localize('editor.card_title_placeholder')}
          @change=${(e: Event) =>
            host._updateAreaCustomCardField(areaId, index, 'title', (e.target as HTMLInputElement).value)}
        />
        <div class="custom-card-target">
          <label>${localize('editor.area_custom_card_position')}:</label>
          <select
            @change=${(e: Event) =>
              host._updateAreaCustomCardField(areaId, index, 'position', (e.target as HTMLSelectElement).value)}
          >
            <option value="top" ?selected=${position === 'top'}>
              ${localize('editor.area_custom_card_position_top')}
            </option>
            <option value="bottom" ?selected=${position === 'bottom'}>
              ${localize('editor.area_custom_card_position_bottom')}
            </option>
          </select>
        </div>
        <div class="custom-card-target">
          <label>${localize('editor.area_custom_card_mode')}:</label>
          <select
            @change=${(e: Event) =>
              host._updateAreaCustomCardField(areaId, index, 'mode', (e.target as HTMLSelectElement).value)}
          >
            <option value="yaml" ?selected=${mode === 'yaml'}>${localize('editor.area_custom_card_mode_yaml')}</option>
            <option value="tile" ?selected=${mode === 'tile'}>${localize('editor.area_custom_card_mode_tile')}</option>
            <option value="section" ?selected=${mode === 'section'}>
              ${localize('editor.area_custom_card_mode_section')}
            </option>
          </select>
        </div>
        ${
          mode === 'tile'
            ? html`
                <div class="custom-card-target">
                  <label>${localize('editor.area_custom_card_entity')}:</label>
                  <select
                    @change=${(e: Event) =>
                      host._updateAreaCustomCardField(areaId, index, 'entity', (e.target as HTMLSelectElement).value)}
                  >
                    <option value="">${localize('editor.area_custom_card_entity_select')}</option>
                    ${availableEntities.map(
                      (e) => html`
                        <option value=${e.entity_id} ?selected=${card.entity === e.entity_id}>
                          ${e.name} (${e.entity_id})
                        </option>
                      `
                    )}
                  </select>
                </div>
              `
            : html`
                <textarea
                  rows="6"
                  placeholder=${localize('editor.yaml_placeholder')}
                  .value=${card.yaml || ''}
                  style="width: 100%;"
                  @change=${(e: Event) =>
                    host._updateAreaCustomCardYaml(areaId, index, (e.target as HTMLTextAreaElement).value)}
                ></textarea>
                <button
                  class="btn-primary"
                  style="margin-top: 6px;"
                  @click=${() => host._openCardEditorForAreaCustomCard(areaId, index)}
                >
                  ${localize('editor.edit_card_with_ha_editor')}
                </button>
                <div class="custom-item-validation">${validationMsg}</div>
              `
        }
      </div>
    </div>
  `;
}

export function renderAreaCustomCardsSection(
  host: AreaCardsController,
  areaId: string,
  availableEntities: Array<{ entity_id: string; name: string }>
): TemplateResult {
  const cards = host._getAreaCustomCards(areaId);

  return html`
    <div class="area-custom-cards">
      <div class="area-custom-cards-header">
        <ha-icon icon="mdi:card-plus-outline"></ha-icon>
        <span class="group-name">${localize('editor.area_custom_cards_title')}</span>
      </div>
      <div class="description">${localize('editor.area_custom_cards_help')}</div>
      ${
        cards.length === 0
          ? nothing
          : cards.map((card, index) => renderAreaCustomCardItem(host, areaId, card, index, availableEntities))
      }
      <div class="area-custom-card-actions">
        <button class="btn-primary" @click=${() => host._addAreaCustomCard(areaId)}>
          ${localize('editor.area_custom_card_add_yaml')}
        </button>
        <button class="btn-primary" @click=${() => host._openCardPickerForAreaCustomCard(areaId)}>
          ${localize('editor.area_custom_card_add_picker')}
        </button>
      </div>
    </div>
  `;
}
