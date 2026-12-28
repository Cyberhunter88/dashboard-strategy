// ====================================================================
// Custom content — own cards, sections and badges of the overview
// ====================================================================

import type { CustomBadge, CustomCard, CustomSection, Simon42StrategyConfig } from '../../types/strategy';
import { requireYaml, withParsedYaml, withYaml } from '../editor-yaml';
import type { CustomContentPanelHost } from '../panels/CustomContentPanel';
import { getEditableYamlCardConfig, type CardPickerController } from './card-picker-controller';
import type { CustomViewsController } from './custom-views-controller';
import { EditorController, type EditorCore } from './editor-controller';

export class CustomContentController extends EditorController implements CustomContentPanelHost {
  constructor(
    editor: EditorCore,
    readonly customViewsHost: CustomViewsController,
    private readonly picker: CardPickerController
  ) {
    super(editor);
  }

  // -- Custom cards -----------------------------------------------------

  _updateCustomCardField(index: number, field: string, value: string): void {
    const customCards: CustomCard[] = [...(this._config.custom_cards || [])];
    if (!customCards[index]) return;

    customCards[index] = { ...customCards[index], [field]: value };

    const newConfig: Simon42StrategyConfig = { ...this._config, custom_cards: customCards };
    this._applyConfig(newConfig);
  }

  _updateCustomCardYaml(index: number, yamlString: string): void {
    withYaml(() => {
      const customCards: CustomCard[] = [...(this._config.custom_cards || [])];
      if (!customCards[index]) return;
      customCards[index] = withParsedYaml(customCards[index], yamlString, 'YAML muss ein Objekt oder Array ergeben');
      this._applyYamlConfig({ ...this._config, custom_cards: customCards }, customCards[index]._yaml_error);
    });
  }

  _openCardEditorForCustomCard(index: number): void {
    withYaml(() => {
      const card = this._config.custom_cards?.[index];
      const initialConfig = getEditableYamlCardConfig(card);
      if (!initialConfig) return;

      this.picker.open((config) => {
        this._updateCustomCardYaml(index, requireYaml().dump(config).trim());
      }, initialConfig);
    });
  }

  // -- Custom sections --------------------------------------------------

  _updateCustomSectionField(sectionIndex: number, field: string, value: string): void {
    const customSections: CustomSection[] = [...(this._config.custom_sections || [])];
    if (!customSections[sectionIndex]) return;
    customSections[sectionIndex] = { ...customSections[sectionIndex], [field]: value };
    const newConfig: Simon42StrategyConfig = { ...this._config, custom_sections: customSections };
    this._applyConfig(newConfig);
  }

  _removeCardFromSection(sectionIndex: number, cardIndex: number): void {
    const customSections: CustomSection[] = [...(this._config.custom_sections || [])];
    if (!customSections[sectionIndex]) return;
    const section = { ...customSections[sectionIndex] };
    const cards = [...(section.cards || [])];
    cards.splice(cardIndex, 1);
    section.cards = cards;
    customSections[sectionIndex] = section;
    const newConfig: Simon42StrategyConfig = { ...this._config, custom_sections: customSections };
    this._applyConfig(newConfig);
  }

  _updateSectionCardField(sectionIndex: number, cardIndex: number, field: string, value: string): void {
    const customSections: CustomSection[] = [...(this._config.custom_sections || [])];
    if (!customSections[sectionIndex]) return;
    const section = { ...customSections[sectionIndex] };
    const cards = [...(section.cards || [])];
    if (!cards[cardIndex]) return;
    cards[cardIndex] = { ...cards[cardIndex], [field]: value };
    section.cards = cards;
    customSections[sectionIndex] = section;
    const newConfig: Simon42StrategyConfig = { ...this._config, custom_sections: customSections };
    this._applyConfig(newConfig);
  }

  _updateSectionCardYaml(sectionIndex: number, cardIndex: number, yamlString: string): void {
    withYaml(() => {
      const customSections: CustomSection[] = [...(this._config.custom_sections || [])];
      if (!customSections[sectionIndex]) return;
      const cards = [...(customSections[sectionIndex].cards || [])];
      if (!cards[cardIndex]) return;
      cards[cardIndex] = withParsedYaml(cards[cardIndex], yamlString, 'YAML muss ein Objekt oder Array ergeben');
      customSections[sectionIndex] = { ...customSections[sectionIndex], cards };
      this._applyYamlConfig({ ...this._config, custom_sections: customSections }, cards[cardIndex]._yaml_error);
    });
  }

  _openCardPickerForSection(sectionIndex: number): void {
    this.picker.open((config) => {
      const yamlStr = requireYaml().dump(config).trim();
      const customSections = [...(this._config.custom_sections || [])];
      if (!customSections[sectionIndex]) return;
      const section = { ...customSections[sectionIndex] };
      section.cards = [...(section.cards || []), { editor_title: '', yaml: yamlStr, parsed_config: config }];
      customSections[sectionIndex] = section;
      const newConfig = { ...this._config, custom_sections: customSections };
      this._applyConfig(newConfig);
    });
  }

  _openCardEditorForSectionCard(sectionIndex: number, cardIndex: number): void {
    withYaml(() => {
      const card = this._config.custom_sections?.[sectionIndex]?.cards?.[cardIndex];
      const initialConfig = getEditableYamlCardConfig(card);
      if (!initialConfig) return;

      this.picker.open((config) => {
        this._updateSectionCardYaml(sectionIndex, cardIndex, requireYaml().dump(config).trim());
      }, initialConfig);
    });
  }

  // -- Custom badges ----------------------------------------------------

  _addCustomBadge(): void {
    const customBadges: CustomBadge[] = [...(this._config.custom_badges || [])];
    customBadges.push({ yaml: '', parsed_config: undefined } as CustomBadge);

    const newConfig: Simon42StrategyConfig = { ...this._config, custom_badges: customBadges };
    this._applyConfig(newConfig);
  }

  _removeCustomBadge(index: number): void {
    const customBadges: CustomBadge[] = [...(this._config.custom_badges || [])];
    customBadges.splice(index, 1);

    const newConfig: Simon42StrategyConfig = { ...this._config };
    if (customBadges.length === 0) {
      delete newConfig.custom_badges;
    } else {
      newConfig.custom_badges = customBadges;
    }

    this._applyConfig(newConfig);
  }

  _updateCustomBadgeYaml(index: number, yamlString: string): void {
    withYaml(() => {
      const customBadges: CustomBadge[] = [...(this._config.custom_badges || [])];
      if (!customBadges[index]) return;
      customBadges[index] = withParsedYaml(customBadges[index], yamlString, 'YAML muss ein Objekt ergeben');
      this._applyConfig({ ...this._config, custom_badges: customBadges });
    });
  }
}
