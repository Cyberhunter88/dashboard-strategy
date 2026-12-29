// ====================================================================
// Free overview layout — order, stacking and options of the blocks
// ====================================================================

import type { HomeAssistant } from '../../types/homeassistant';
import type { AreaRegistryEntry } from '../../types/registries';
import type { CustomCard, CustomSection, Simon42StrategyConfig, WeatherStartLayoutItem } from '../../types/strategy';
import { localize } from '../../utils/localize';
import { usesHouseStatus } from '../../utils/house-status-utils';
import { showsOnlySunTiles, withEnabledOptionalBlocks } from '../../utils/weather-start-defaults';
import { createDragSortHandlers, moveKey } from '../drag-sort';
import { requireYaml, withYaml } from '../editor-yaml';
import type { WeatherStartFloorOption } from '../panels/WeatherStartPanel';
import {
  buildLegacyWeatherStartLayoutItems,
  computeWeatherStartAreaOptions,
  computeWeatherStartFloorOptions,
  getCustomCardRef,
  getCustomSectionRef,
  getWeatherStartItemMeta,
  isWeatherStartItemDisabled,
  normalizeWeatherStartLayoutItems,
} from '../weather-start-layout';
import type { CardPickerController } from './card-picker-controller';
import type { CustomContentController } from './custom-content-controller';
import { EditorController, type EditorCore } from './editor-controller';

function createItemId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function withoutYaml(item: WeatherStartLayoutItem): WeatherStartLayoutItem {
  const updated = { ...item };
  delete updated.yaml;
  delete updated.parsed_config;
  delete updated._yaml_error;
  return updated;
}

function parseWeatherStartItemYaml(yamlString: string): Pick<WeatherStartLayoutItem, 'parsed_config' | '_yaml_error'> {
  try {
    const raw = requireYaml().load(yamlString.trim());
    if (Array.isArray(raw)) return { parsed_config: raw as Record<string, any>[] };
    if (raw && typeof raw === 'object') return { parsed_config: raw as Record<string, any> };
    return {
      parsed_config: undefined,
      _yaml_error: 'YAML must be a card, section, view with sections, or list of cards',
    };
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message.split('\n')[0] : 'Invalid YAML';
    return { parsed_config: undefined, _yaml_error: message || 'Invalid YAML' };
  }
}

export class WeatherStartController extends EditorController {
  _expandedWeatherBlocks = new Set<string>();
  private _weatherStartAreaOptionsCache: {
    areas: HomeAssistant['areas'];
    hiddenKey: string;
    orderKey: string;
    options: AreaRegistryEntry[];
  } | null = null;
  private _weatherStartFloorOptionsCache: {
    floors: HomeAssistant['floors'];
    areas: AreaRegistryEntry[];
    options: WeatherStartFloorOption[];
  } | null = null;

  constructor(
    editor: EditorCore,
    /** Edits of the custom cards and sections placed in the layout. */
    readonly content: CustomContentController,
    private readonly picker: CardPickerController
  ) {
    super(editor);
  }

  // -- Areas and floors (cached) ----------------------------------------

  invalidateOptions(): void {
    this._weatherStartAreaOptionsCache = null;
    this._weatherStartFloorOptionsCache = null;
  }

  _getWeatherStartAreaOptions(): AreaRegistryEntry[] {
    if (!this._hass) return [];
    const normalizedAreasDisplay = this.editor._getNormalizedAreasDisplay();
    const hiddenList = normalizedAreasDisplay?.hidden || [];
    const order = normalizedAreasDisplay?.order || [];
    const hiddenKey = hiddenList.join('\u0000');
    const orderKey = order.join('\u0000');
    if (
      this._weatherStartAreaOptionsCache &&
      this._weatherStartAreaOptionsCache.areas === this._hass.areas &&
      this._weatherStartAreaOptionsCache.hiddenKey === hiddenKey &&
      this._weatherStartAreaOptionsCache.orderKey === orderKey
    ) {
      return this._weatherStartAreaOptionsCache.options;
    }

    const options = computeWeatherStartAreaOptions(this._hass.areas, hiddenList, order);
    this._weatherStartAreaOptionsCache = {
      areas: this._hass.areas,
      hiddenKey,
      orderKey,
      options,
    };
    return options;
  }

  _getWeatherStartFloorOptions(): WeatherStartFloorOption[] {
    if (!this._hass) return [];
    const areas = this._getWeatherStartAreaOptions();
    if (
      this._weatherStartFloorOptionsCache &&
      this._weatherStartFloorOptionsCache.floors === this._hass.floors &&
      this._weatherStartFloorOptionsCache.areas === areas
    ) {
      return this._weatherStartFloorOptionsCache.options;
    }

    const floors = computeWeatherStartFloorOptions(this._hass.floors, areas);

    this._weatherStartFloorOptionsCache = {
      floors: this._hass.floors,
      areas,
      options: floors,
    };
    return floors;
  }

  // -- Layout items -----------------------------------------------------

  private _normalizeWeatherStartLayoutItems(items: WeatherStartLayoutItem[]): WeatherStartLayoutItem[] {
    return normalizeWeatherStartLayoutItems(
      items,
      this._config,
      this._getWeatherStartAreaOptions(),
      this._getWeatherStartFloorOptions()
    );
  }

  _getWeatherStartLayoutItems(): WeatherStartLayoutItem[] {
    const items = this._config.weather_start_layout_items?.length
      ? this._config.weather_start_layout_items.map((item) => ({ ...item }))
      : buildLegacyWeatherStartLayoutItems(
          this._config,
          this._getWeatherStartAreaOptions(),
          this._getWeatherStartFloorOptions()
        );

    return this._normalizeWeatherStartLayoutItems(withEnabledOptionalBlocks(items, this._config));
  }

  private _saveWeatherStartLayoutItems(items: WeatherStartLayoutItem[]): void {
    this._applyConfig({
      ...this._config,
      weather_start_layout_items: this._normalizeWeatherStartLayoutItems(items),
    });
  }

  /** Replace one layout item; the others stay unchanged. */
  private _updateItem(itemId: string, update: (item: WeatherStartLayoutItem) => WeatherStartLayoutItem): void {
    this._saveWeatherStartLayoutItems(
      this._getWeatherStartLayoutItems().map((item) => (item.id === itemId ? update({ ...item }) : item))
    );
  }

  private _expandBlock(key: string): void {
    this._expandedWeatherBlocks = new Set([...this._expandedWeatherBlocks, key]);
    this.requestUpdate();
  }

  _toggleWeatherBlockExpanded(key: string): void {
    const expanded = new Set(this._expandedWeatherBlocks);
    if (!expanded.delete(key)) expanded.add(key);
    this._expandedWeatherBlocks = expanded;
    this.requestUpdate();
  }

  _updateWeatherStartItemYaml(itemId: string, yamlString: string): void {
    withYaml(() => {
      let yamlError: string | undefined;
      const items = this._getWeatherStartLayoutItems().map((item) => {
        if (item.id !== itemId) return item;
        if (!yamlString.trim()) return withoutYaml(item);
        const parsed = parseWeatherStartItemYaml(yamlString);
        yamlError = parsed._yaml_error;
        return { ...item, yaml: yamlString, parsed_config: parsed.parsed_config, _yaml_error: parsed._yaml_error };
      });
      if (yamlError) this._applyYamlConfig({ ...this._config, weather_start_layout_items: items }, yamlError);
      else this._saveWeatherStartLayoutItems(items);
    });
  }

  _resetWeatherStartItemYaml(itemId: string): void {
    this._updateItem(itemId, withoutYaml);
  }

  _getWeatherStartCustomCardIndex(
    item: WeatherStartLayoutItem,
    customCards: CustomCard[] = this._config.custom_cards || []
  ): number {
    if (item.type !== 'custom_card') return -1;
    return customCards.findIndex((entry, index) => getCustomCardRef(entry, index) === item.custom_card_id);
  }

  _getWeatherStartCustomSectionIndex(
    item: WeatherStartLayoutItem,
    customSections: CustomSection[] = this._config.custom_sections || []
  ): number {
    if (item.type !== 'custom_section') return -1;
    return customSections.findIndex((entry, index) => getCustomSectionRef(entry, index) === item.custom_section_id);
  }

  /** The house status takes the place of the clock and is switched off in its own panel. */
  _isHouseStatusItem(item: WeatherStartLayoutItem): boolean {
    return item.type === 'clock' && usesHouseStatus(this._config);
  }

  _getWeatherStartItemMeta(
    item: WeatherStartLayoutItem,
    areas: AreaRegistryEntry[],
    customCards: CustomCard[],
    customSections: CustomSection[]
  ): { icon: string; label: string } {
    if (this._isHouseStatusItem(item)) {
      return { icon: 'mdi:home-account', label: localize('sections.house_status') };
    }
    if (item.type === 'weather_current' && !item.parsed_config && showsOnlySunTiles(this._config)) {
      return { icon: 'mdi:weather-sunset', label: localize('sections.sun') };
    }
    return getWeatherStartItemMeta(item, areas, this._getWeatherStartFloorOptions(), customCards, customSections);
  }

  _isWeatherStartItemDisabled(
    item: WeatherStartLayoutItem,
    customCards: CustomCard[],
    customSections: CustomSection[]
  ): boolean {
    return isWeatherStartItemDisabled(
      item,
      this._config,
      this._getWeatherStartAreaOptions(),
      customCards,
      customSections
    );
  }

  _removeWeatherStartItem(itemId: string): void {
    const items = this._getWeatherStartLayoutItems();
    const item = items.find((entry) => entry.id === itemId);
    const remainingItems = items.filter((entry) => entry.id !== itemId);

    if (!item) {
      this._saveWeatherStartLayoutItems(remainingItems);
      return;
    }

    if (item.type === 'custom_card') {
      const customCards = [...(this._config.custom_cards || [])];
      const cardIndex = this._getWeatherStartCustomCardIndex(item, customCards);
      if (cardIndex >= 0) customCards.splice(cardIndex, 1);
      const newConfig: Simon42StrategyConfig = { ...this._config, weather_start_layout_items: remainingItems };
      if (customCards.length > 0) newConfig.custom_cards = customCards;
      else delete newConfig.custom_cards;
      this._applyConfig(newConfig);
      return;
    }

    if (item.type === 'custom_section') {
      const customSections = [...(this._config.custom_sections || [])];
      const sectionIndex = this._getWeatherStartCustomSectionIndex(item, customSections);
      if (sectionIndex >= 0) customSections.splice(sectionIndex, 1);
      const newConfig: Simon42StrategyConfig = { ...this._config, weather_start_layout_items: remainingItems };
      if (customSections.length > 0) newConfig.custom_sections = customSections;
      else delete newConfig.custom_sections;
      this._applyConfig(newConfig);
      return;
    }

    this._saveWeatherStartLayoutItems(remainingItems);
  }

  // -- Adding blocks ----------------------------------------------------

  _addWeatherStartSummaries(): void {
    const items = this._getWeatherStartLayoutItems();
    if (items.some((item) => item.type === 'summaries')) return;
    items.push({ id: createItemId('summaries'), type: 'summaries', summary_size: 'mini' });
    this._saveWeatherStartLayoutItems(items);
    this._expandBlock(items[items.length - 1].id);
  }

  _addWeatherStartArea(e: Event): void {
    const areaId = (e.target as HTMLSelectElement).value;
    if (!areaId) return;
    const items = this._getWeatherStartLayoutItems();
    items.push({ id: createItemId(`area-${areaId}`), type: 'area', area_id: areaId });
    this._saveWeatherStartLayoutItems(items);
    (e.target as HTMLSelectElement).value = '';
  }

  _addWeatherStartFloor(e: Event): void {
    const value = (e.target as HTMLSelectElement).value;
    if (!value) return;
    const floorId = value === '__none__' ? null : value;
    const floor = this._getWeatherStartFloorOptions().find((entry) => entry.floor_id === floorId);
    const items = this._getWeatherStartLayoutItems();
    items.push({
      id: createItemId(`floor-${floorId || 'none'}`),
      type: 'floor',
      floor_id: floorId,
      title: floor?.name,
    });
    this._saveWeatherStartLayoutItems(items);
    (e.target as HTMLSelectElement).value = '';
  }

  _addWeatherStartSection(): void {
    const id = createItemId('section');
    const customSections: CustomSection[] = [
      ...(this._config.custom_sections || []),
      { id, title: '', icon: '', cards: [] },
    ];
    const items = [
      ...this._getWeatherStartLayoutItems(),
      { id: `custom-section-${id}`, type: 'custom_section', custom_section_id: id } as WeatherStartLayoutItem,
    ];
    const newConfig: Simon42StrategyConfig = {
      ...this._config,
      custom_sections: customSections,
      weather_start_layout_items: items,
    };
    this._applyConfig(newConfig);
    this._expandBlock(`custom-section-${id}`);
  }

  _openCardPickerForWeatherStartCard = (): void => {
    this.picker.open((config) => {
      const id = createItemId('card');
      const yamlStr = requireYaml().dump(config).trim();
      const customCards: CustomCard[] = [
        ...(this._config.custom_cards || []),
        { id, editor_title: '', yaml: yamlStr, parsed_config: config },
      ];
      const items = [
        ...this._getWeatherStartLayoutItems(),
        { id: `custom-card-${id}`, type: 'custom_card', custom_card_id: id } as WeatherStartLayoutItem,
      ];
      const newConfig: Simon42StrategyConfig = {
        ...this._config,
        custom_cards: customCards,
        weather_start_layout_items: items,
      };
      this._applyConfig(newConfig);
      this._expandBlock(`custom-card-${id}`);
    });
  };

  // -- Block options ----------------------------------------------------

  _toggleWeatherStartItemStack(itemId: string, stackWithPrevious: boolean): void {
    this._updateItem(itemId, (item) => {
      if (stackWithPrevious) item.stack_with_previous = true;
      else delete item.stack_with_previous;
      return item;
    });
  }

  _weatherStartTitleChanged(itemId: string, title: string): void {
    const trimmed = title.trim();
    this._updateItem(itemId, (item) => {
      if (trimmed) item.title = trimmed;
      else delete item.title;
      return item;
    });
  }

  _weatherStartSummarySizeChanged(itemId: string, size: 'mini' | 'normal'): void {
    this._updateItem(itemId, (item) => ({ ...item, summary_size: size }));
  }

  readonly dragSort = createDragSortHandlers({
    itemSelector: '.section-order-item',
    keyOf: (item) => item.dataset.wsId,
    clearScope: () => this.editor.shadowRoot?.querySelector('#weather-start-order-list'),
    onReorder: (draggedId, dropId) => {
      const newOrder = moveKey(this._getWeatherStartLayoutItems(), (item) => item.id, draggedId, dropId);
      if (newOrder) this._saveWeatherStartLayoutItems(newOrder);
    },
  });
}
