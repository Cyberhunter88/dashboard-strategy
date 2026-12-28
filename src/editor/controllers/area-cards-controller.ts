// ====================================================================
// Area cards — custom cards inside a room view
// ====================================================================

import type { AreaCustomCard } from '../../types/strategy';
import { updateAreaOptions } from '../area-options-config';
import { requireYaml, withYaml } from '../editor-yaml';
import { getEditableAreaCardConfig, type CardPickerController } from './card-picker-controller';
import { EditorController, type EditorCore } from './editor-controller';

export class AreaCardsController extends EditorController {
  constructor(
    editor: EditorCore,
    private readonly picker: CardPickerController
  ) {
    super(editor);
  }

  /** Liest die custom_cards-Liste einer Area (immer eine neue Kopie). */
  _getAreaCustomCards(areaId: string): AreaCustomCard[] {
    return [...(this._config.areas_options?.[areaId]?.custom_cards || [])];
  }

  /**
   * Schreibt die custom_cards-Liste einer Area zurück in die Config.
   * Räumt leere Verschachtelungen auf (Delete-when-empty), damit die
   * gespeicherte Config minimal bleibt (siehe updateAreaOptions).
   */
  private _writeAreaCustomCards(areaId: string, cards: AreaCustomCard[]): void {
    this._applyConfig(
      updateAreaOptions(this._config, areaId, (options) => {
        if (cards.length === 0) delete options.custom_cards;
        else options.custom_cards = cards;
        return options;
      })
    );
  }

  _addAreaCustomCard(areaId: string): void {
    const cards = this._getAreaCustomCards(areaId);
    cards.push({
      mode: 'yaml',
      position: 'bottom',
      editor_title: '',
      yaml: '',
      parsed_config: undefined,
    } as AreaCustomCard);
    this._writeAreaCustomCards(areaId, cards);
  }

  _removeAreaCustomCard(areaId: string, index: number): void {
    const cards = this._getAreaCustomCards(areaId);
    if (index < 0 || index >= cards.length) return;
    cards.splice(index, 1);
    this._writeAreaCustomCards(areaId, cards);
  }

  _updateAreaCustomCardField(areaId: string, index: number, field: string, value: string): void {
    withYaml(() => {
      const cards = this._getAreaCustomCards(areaId);
      if (!cards[index]) return;
      const updated: AreaCustomCard = { ...cards[index], [field]: value };
      if (field === 'mode' && value !== 'tile') {
        this._parseAreaCustomCardYamlConfig(updated, updated.yaml || '');
      }
      if (field === 'mode' && value === 'tile') {
        delete updated._yaml_error;
      }
      cards[index] = updated;
      this._writeAreaCustomCards(areaId, cards);
    });
  }

  private _parseAreaCustomCardYamlConfig(updated: AreaCustomCard, yamlString: string): void {
    updated.yaml = yamlString;
    delete updated._yaml_error;

    if (yamlString.trim()) {
      try {
        const parsed = requireYaml().load(yamlString);
        if (parsed && typeof parsed === 'object') {
          if (updated.mode === 'section') {
            const sections = Array.isArray(parsed) ? parsed : [parsed];
            const hasOnlySections = sections.every(
              (section) =>
                section && typeof section === 'object' && Array.isArray((section as Record<string, any>).cards)
            );
            if (!hasOnlySections) {
              updated._yaml_error = 'Section-YAML muss ein Objekt oder Array mit cards enthalten';
              updated.parsed_config = undefined;
              return;
            }
          }
          updated.parsed_config = parsed as Record<string, any> | Record<string, any>[];
        } else {
          updated._yaml_error = 'YAML muss ein Objekt oder Array ergeben';
          updated.parsed_config = undefined;
        }
      } catch (e: unknown) {
        const message = e instanceof Error ? e.message.split('\n')[0] : 'Ungültiges YAML';
        updated._yaml_error = message || 'Ungültiges YAML';
        updated.parsed_config = undefined;
      }
    } else {
      updated.parsed_config = undefined;
    }
  }

  _updateAreaCustomCardYaml(areaId: string, index: number, yamlString: string): void {
    withYaml(() => {
      const cards = this._getAreaCustomCards(areaId);
      if (!cards[index]) return;

      const updated: AreaCustomCard = { ...cards[index] };
      this._parseAreaCustomCardYamlConfig(updated, yamlString);

      cards[index] = updated;
      this._writeAreaCustomCards(areaId, cards);
    });
  }

  _openCardPickerForAreaCustomCard(areaId: string): void {
    this.picker.open((config) => {
      const yamlStr = requireYaml().dump(config).trim();
      const cards = this._getAreaCustomCards(areaId);
      cards.push({
        mode: 'yaml',
        position: 'bottom',
        editor_title: '',
        yaml: yamlStr,
        parsed_config: config,
      } as AreaCustomCard);
      this._writeAreaCustomCards(areaId, cards);
    });
  }

  _openCardEditorForAreaCustomCard(areaId: string, index: number): void {
    withYaml(() => {
      const card = this._getAreaCustomCards(areaId)[index];
      const initialConfig = getEditableAreaCardConfig(card);
      if (!initialConfig) return;

      this.picker.open((config) => {
        const cards = this._getAreaCustomCards(areaId);
        if (!cards[index]) return;
        const updated: AreaCustomCard = {
          ...cards[index],
          mode: 'yaml',
          yaml: requireYaml().dump(config).trim(),
          parsed_config: config,
        };
        delete updated._yaml_error;
        cards[index] = updated;
        this._writeAreaCustomCards(areaId, cards);
      }, initialConfig);
    });
  }
}
