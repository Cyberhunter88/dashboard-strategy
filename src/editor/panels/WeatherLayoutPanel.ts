import { html, type TemplateResult } from 'lit';
import type { CustomCard, CustomSection } from '../../types/strategy';
import { localize } from '../../utils/localize';
import { renderYamlStatus } from '../yaml-status';
import type { CustomContentController } from '../controllers/custom-content-controller';
import type { WeatherStartController } from '../controllers/weather-start-controller';
import { countNestedFixedGrids, getCustomCardEditorLabel } from '../weather-start-layout';
import { renderWeatherStartOrderPanel } from '../panels/WeatherStartPanel';

function renderWeatherStartCustomCardEditor(
  content: CustomContentController,
  card: CustomCard,
  index: number
): TemplateResult {
  const validationMsg = renderYamlStatus(card._yaml_error, Boolean(card.yaml));

  return html`
    <label class="form-row">
      <span class="form-label">${localize('editor.card_editor_title_label')}</span>
      <input
        type="text"
        style="flex: 1;"
        .value=${card.editor_title || ''}
        placeholder=${localize('editor.card_editor_title_placeholder')}
        @change=${(e: Event) =>
          content._updateCustomCardField(index, 'editor_title', (e.target as HTMLInputElement).value)}
      />
    </label>
    <div class="description">${localize('editor.card_editor_title_help')}</div>
    <label class="form-row">
      <span class="form-label">${localize('editor.card_dashboard_title_label')}</span>
      <input
        type="text"
        style="flex: 1;"
        .value=${card.title || ''}
        placeholder=${localize('editor.card_title_placeholder')}
        @change=${(e: Event) => content._updateCustomCardField(index, 'title', (e.target as HTMLInputElement).value)}
      />
    </label>
    <div class="description">${localize('editor.weather_start_card_yaml_desc')}</div>
    <textarea
      rows="8"
      style="width:100%;box-sizing:border-box;font-family:monospace;font-size:12px;resize:vertical;"
      placeholder=${localize('editor.yaml_placeholder')}
      .value=${card.yaml || ''}
      @change=${(e: Event) => content._updateCustomCardYaml(index, (e.target as HTMLTextAreaElement).value)}
    ></textarea>
    <button class="btn-primary" style="margin-top: 6px;" @click=${() => content._openCardEditorForCustomCard(index)}>
      ${localize('editor.edit_card_with_ha_editor')}
    </button>
    ${validationMsg}
  `;
}

function renderWeatherStartCustomSectionEditor(
  content: CustomContentController,
  section: CustomSection,
  sectionIndex: number
): TemplateResult {
  const cards = section.cards || [];

  return html`
    <div class="custom-item-row" style="margin-bottom: 8px;">
      <input
        type="text"
        .value=${section.title || ''}
        placeholder=${localize('editor.custom_section_title_placeholder')}
        style="flex: 2;"
        @change=${(e: Event) =>
          content._updateCustomSectionField(sectionIndex, 'title', (e.target as HTMLInputElement).value)}
      />
      <input
        type="text"
        .value=${section.icon || ''}
        placeholder=${localize('editor.custom_section_icon_placeholder')}
        style="flex: 1;"
        @change=${(e: Event) =>
          content._updateCustomSectionField(sectionIndex, 'icon', (e.target as HTMLInputElement).value)}
      />
    </div>
    <div class="description">${localize('editor.weather_start_section_cards_desc')}</div>
    ${
      cards.length === 0
        ? html`<div class="empty-state">${localize('editor.no_custom_cards')}</div>`
        : cards.map((card, cardIndex) => {
            const validationMsg = renderYamlStatus(card._yaml_error, Boolean(card.yaml));
            return html`
              <div class="custom-item" style="margin-bottom: 8px;">
                <div class="custom-item-header">
                  <strong>${getCustomCardEditorLabel(card, `${localize('editor.new_card')} ${cardIndex + 1}`)}</strong>
                  <button class="btn-remove" @click=${() => content._removeCardFromSection(sectionIndex, cardIndex)}>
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
                      content._updateSectionCardField(
                        sectionIndex,
                        cardIndex,
                        'editor_title',
                        (e.target as HTMLInputElement).value
                      )}
                  />
                  <div class="description">${localize('editor.card_editor_title_help')}</div>
                  <label>${localize('editor.card_dashboard_title_label')}</label>
                  <input
                    type="text"
                    .value=${card.title || ''}
                    placeholder=${localize('editor.card_title_placeholder')}
                    @change=${(e: Event) =>
                      content._updateSectionCardField(
                        sectionIndex,
                        cardIndex,
                        'title',
                        (e.target as HTMLInputElement).value
                      )}
                  />
                  <textarea
                    rows="5"
                    placeholder=${localize('editor.yaml_placeholder')}
                    .value=${card.yaml || ''}
                    style="width: 100%;"
                    @change=${(e: Event) =>
                      content._updateSectionCardYaml(sectionIndex, cardIndex, (e.target as HTMLTextAreaElement).value)}
                  ></textarea>
                  <button
                    class="btn-primary"
                    style="margin-top: 6px;"
                    @click=${() => content._openCardEditorForSectionCard(sectionIndex, cardIndex)}
                  >
                    ${localize('editor.edit_card_with_ha_editor')}
                  </button>
                  <div class="custom-item-validation">${validationMsg}</div>
                </div>
              </div>
            `;
          })
    }
    <button
      class="btn-primary"
      style="margin-top: 4px;"
      @click=${() => content._openCardPickerForSection(sectionIndex)}
    >
      ${localize('editor.add_card_to_section')}
    </button>
  `;
}

export function renderWeatherLayout(host: WeatherStartController): TemplateResult {
  const items = host._getWeatherStartLayoutItems();
  const areas = host._getWeatherStartAreaOptions();
  const floors = host._getWeatherStartFloorOptions();
  const customCards = host._config.custom_cards || [];
  const customSections = host._config.custom_sections || [];
  const hasSummariesBlock = items.some((item) => item.type === 'summaries');
  const placedAreaIds = new Set(
    items.filter((item) => item.type === 'area' && item.area_id).map((item) => item.area_id as string)
  );
  for (const item of items) {
    if (item.type !== 'floor') continue;
    for (const area of areas) {
      if (item.floor_id ? area.floor_id === item.floor_id : !area.floor_id) placedAreaIds.add(area.area_id);
    }
  }
  const unplacedAreas = areas.filter((area) => !placedAreaIds.has(area.area_id));
  let stackRun = 0;
  const hasLongStackChain = items.some((item) => {
    stackRun = item.stack_with_previous ? stackRun + 1 : 0;
    return stackRun >= 2;
  });
  const panelItems = items.map((item) => {
    const meta = host._getWeatherStartItemMeta(item, areas, customCards, customSections);
    const customCardIndex = host._getWeatherStartCustomCardIndex(item, customCards);
    const customSectionIndex = host._getWeatherStartCustomSectionIndex(item, customSections);
    return {
      item,
      ...meta,
      disabled: host._isWeatherStartItemDisabled(item, customCards, customSections),
      expanded: host._expandedWeatherBlocks.has(item.id),
      customCard: customCardIndex >= 0 ? customCards[customCardIndex] : undefined,
      customCardIndex,
      customSection: customSectionIndex >= 0 ? customSections[customSectionIndex] : undefined,
      customSectionIndex,
      permanent: host._isHouseStatusItem(item),
      fixedGridCount: countNestedFixedGrids(item.parsed_config),
    };
  });

  return renderWeatherStartOrderPanel({
    items: panelItems,
    areas,
    floors,
    unplacedAreas,
    hasSummariesBlock,
    hasLongStackChain,
    renderCustomCardEditor: (card, index) => renderWeatherStartCustomCardEditor(host.content, card, index),
    renderCustomSectionEditor: (section, index) => renderWeatherStartCustomSectionEditor(host.content, section, index),
    ...host.dragSort,
    onToggleExpanded: (itemId) => host._toggleWeatherBlockExpanded(itemId),
    onRemove: (itemId) => host._removeWeatherStartItem(itemId),
    onSummarySizeChanged: (itemId, size) => host._weatherStartSummarySizeChanged(itemId, size),
    onStackChanged: (itemId, checked) => host._toggleWeatherStartItemStack(itemId, checked),
    onTitleChanged: (itemId, title) => host._weatherStartTitleChanged(itemId, title),
    onYamlChanged: (itemId, value) => host._updateWeatherStartItemYaml(itemId, value),
    onResetYaml: (itemId) => host._resetWeatherStartItemYaml(itemId),
    onAddCard: host._openCardPickerForWeatherStartCard,
    onAddSummaries: () => host._addWeatherStartSummaries(),
    onAddSection: () => host._addWeatherStartSection(),
    onAddArea: (event) => host._addWeatherStartArea(event),
    onAddFloor: (event) => host._addWeatherStartFloor(event),
  });
}
