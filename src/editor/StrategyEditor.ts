// ====================================================================
// SIMON42 DASHBOARD STRATEGY - EDITOR (LitElement)
// The editor element owns config, hass and config events. Feature state and
// edits live in ./controllers, rendering in ./panels.
// ====================================================================

import { html, LitElement, nothing, type TemplateResult } from 'lit';
import { repeat } from 'lit/directives/repeat.js';

import type { HomeAssistant } from '../types/homeassistant';
import type { AreaRegistryEntry } from '../types/registries';
import type { AreasDisplay, Simon42StrategyConfig } from '../types/strategy';
import { hasHassPresentationChanged } from '../utils/card-element-utils';
import { timeEnd, timeStart } from '../utils/debug';
import { loadLanguage, onLanguageLoaded } from '../utils/localize';
import { normalizeAreasDisplay } from '../utils/name-utils';
import { getOptionDefault } from '../utils/option-metadata';
import { normalizeStrategyConfig } from '../utils/strategy-config';
import { ConfigDiagnostics } from './config-diagnostics';
import { AreaCardsController } from './controllers/area-cards-controller';
import { CardPickerController } from './controllers/card-picker-controller';
import { CustomContentController } from './controllers/custom-content-controller';
import { CustomViewsController } from './controllers/custom-views-controller';
import type { EditorCore } from './controllers/editor-controller';
import { RoomsController } from './controllers/rooms-controller';
import { WeatherStartController } from './controllers/weather-start-controller';
import { buildPersistentConfig } from './editor-config-utils';
import { dispatchStrategyConfigChanged } from './editor-host';
import {
  EDITOR_NAV_GROUPS,
  editorGroupOf,
  editorPanelMeta,
  type EditorGroupKey,
  type EditorPanelKey,
} from './editor-panel-registry';
import { strategyEditorStyles } from './editor-styles';
import './editor-translations';
import { preloadYaml, withYaml } from './editor-yaml';
import { EntitySelectOptions } from './entity-select-options';
import { panelForConfigPath } from './option-search';
import { renderAreaCardsPanel, renderAreaOptionsPanel } from './panels/AreaOptionsPanel';
import { renderCardPickerOverlay } from './panels/CardPickerPanel';
import { renderCustomContentPanel } from './panels/CustomContentPanel';
import { renderDiagnosticsPanel } from './panels/DiagnosticsPanel';
import { renderFavoritesSection, renderRoomPinsSection } from './panels/EntityListPanel';
import { renderOptionSearch, type OptionSearchHost } from './panels/OptionSearchPanel';
import { renderDesignPanel, renderHeaderPanel, renderOverviewSectionsPanel } from './panels/OverviewPanel';
import {
  renderBatteryPagePanel,
  renderClimatePagePanel,
  renderCoversPagePanel,
  renderLightsPagePanel,
  renderNavigationPanel,
  renderSecurityPagePanel,
} from './panels/PagePanels';
import { renderAreasListSection } from './panels/RoomOptionsPanel';
import { renderPresets } from './panels/PresetPanel';
import { renderSummariesPanel } from './panels/SummariesPanel';
import { renderVisibilityPanel } from './panels/VisibilityPanels';
import { renderWeatherLayout } from './panels/WeatherLayoutPanel';
import { toggleRow, type EntityListState, type OptionPanelHost } from './panels/option-panel-host';
import { loadExpandedPanels, openPanel, renderCollapsiblePanel, renderEditorTabs } from './panels/panel-shell';

// -- Supporting types for the editor ------------------------------------

declare global {
  interface Window {
    customCards?: Array<{ type: string; name: string; description: string }>;
    cardTools?: unknown;
  }
}

// ====================================================================
// Editor Class
// ====================================================================

class Simon42DashboardStrategyEditor extends LitElement implements EditorCore {
  static properties = {
    _config: { state: true },
    _optionSearch: { state: true },
    _showChangedOnly: { state: true },
    _showAllThemes: { state: true },
    _activeGroup: { state: true },
  };

  // hass is set externally by HA — use a setter, not a Lit property
  _hass: HomeAssistant | null = null;
  private _isUpdatingConfig = false;

  _config: Simon42StrategyConfig = {};

  // Entity list search/drag state (NOT @state — panels call requestUpdate manually)
  private readonly _entityListState: EntityListState = { search: {}, draggedId: null };
  _expandedPanels = loadExpandedPanels();
  private _diagnosticsChecked = false;
  private _optionSearch = '';
  _showAllThemes = false;
  _activeGroup: EditorGroupKey = 'start';
  private _showChangedOnly = false;
  private readonly _diagnostics = new ConfigDiagnostics();
  private _openingMeasured = false;
  private readonly _entityOptions = new EntitySelectOptions(this._diagnostics);

  // Feature controllers: each owns the state and edits of its panels.
  readonly cardPicker = new CardPickerController(this);
  readonly customViews = new CustomViewsController(this);
  readonly customContent = new CustomContentController(this, this.customViews, this.cardPicker);
  readonly weatherStart = new WeatherStartController(this, this.customContent, this.cardPicker);
  readonly rooms = new RoomsController(
    this,
    new AreaCardsController(this, this.cardPicker),
    () => this.weatherStart.invalidateOptions(),
    (path) => this._openDiagnosticLocation(path)
  );
  private _sortedAreasCache: {
    areas: HomeAssistant['areas'];
    options: AreaRegistryEntry[];
  } | null = null;

  // -- Lifecycle --------------------------------------------------------

  private _unsubscribeLanguage?: () => void;

  override connectedCallback(): void {
    super.connectedCallback();
    timeStart('editor-open');
    this._openingMeasured = false;
    this._unsubscribeLanguage = onLanguageLoaded(() => this.requestUpdate());
    // js-yaml is its own chunk; fetch it in the background so YAML actions run instantly.
    void preloadYaml().catch(() => undefined);
  }

  override disconnectedCallback(): void {
    this._unsubscribeLanguage?.();
    this._unsubscribeLanguage = undefined;
    super.disconnectedCallback();
  }

  set hass(hass: HomeAssistant) {
    const oldHass = this._hass;
    this._hass = hass;
    if (!oldHass || oldHass.language !== hass.language || oldHass.locale !== hass.locale) void loadLanguage(hass);
    if (
      oldHass &&
      (oldHass.entities !== hass.entities ||
        oldHass.devices !== hass.devices ||
        oldHass.language !== hass.language ||
        oldHass.locale !== hass.locale)
    ) {
      this._entityOptions.invalidate();
    }
    if (oldHass && (oldHass.areas !== hass.areas || oldHass.floors !== hass.floors)) {
      this.weatherStart.invalidateOptions();
      this._sortedAreasCache = null;
    }
    if (oldHass && hasHassPresentationChanged(oldHass, hass)) this.rooms.reloadExpanded();
    this.cardPicker.updateHass(hass);
    if (hasHassPresentationChanged(oldHass ?? undefined, hass) || this._expandedPanels.has('diagnostics'))
      this.requestUpdate();
  }

  setConfig(config: Simon42StrategyConfig): void {
    if (this._isUpdatingConfig) return;
    config = normalizeStrategyConfig(config);
    if (
      this._config.areas_display?.hidden !== config.areas_display?.hidden ||
      this._config.areas_display?.order !== config.areas_display?.order ||
      this._config.areas_display?.nav_items !== config.areas_display?.nav_items
    ) {
      this.weatherStart.invalidateOptions();
    }
    this._config = config;
    this._entityOptions.invalidate();
  }

  // -- Entity helpers ---------------------------------------------------

  _getSortedAreas(): AreaRegistryEntry[] {
    if (!this._hass) return [];
    if (this._sortedAreasCache?.areas === this._hass.areas) {
      return this._sortedAreasCache.options;
    }

    const options = Object.values(this._hass.areas).sort((a, b) => a.name.localeCompare(b.name));
    this._sortedAreasCache = { areas: this._hass.areas, options };
    return options;
  }

  _getNormalizedAreasDisplay(): AreasDisplay | undefined {
    if (!this._hass) return this._config.areas_display;
    return normalizeAreasDisplay(Object.values(this._hass.areas), this._config.areas_display);
  }

  // -- Styles -----------------------------------------------------------

  static styles = strategyEditorStyles;

  // -- Main render ------------------------------------------------------

  protected render() {
    if (!this._hass) return nothing;
    // Results replace the menu, so there is only one list to look at.
    const searching = this._optionSearch.trim() !== '' || this._showChangedOnly;
    return html`
      <div class="card-config">
        ${renderOptionSearch(this._optionSearchHost)} ${searching ? nothing : this._renderActiveGroup()}
      </div>
      ${this.cardPicker.isOpen ? renderCardPickerOverlay(this.cardPicker) : nothing}
    `;
  }

  private _renderActiveGroup(): TemplateResult {
    const group = EDITOR_NAV_GROUPS.find(({ key }) => key === this._activeGroup)!;
    return html`
      ${renderEditorTabs(EDITOR_NAV_GROUPS, this._activeGroup, (key) => {
        this._activeGroup = key;
      })}
      ${group.key === 'start' ? renderPresets(this._optionPanelHost) : nothing}
      <div class="panel-group" id="editor-tab-panel" role="tabpanel" aria-labelledby=${`editor-tab-${group.key}`}>
        ${repeat(
          group.panels,
          (key) => key,
          (key) => renderCollapsiblePanel(this, editorPanelMeta(key), () => this._renderPanelBody(key))
        )}
      </div>
    `;
  }

  private _renderPanelBody(key: EditorPanelKey): TemplateResult {
    const options = this._optionPanelHost;
    switch (key) {
      case 'header':
        return renderHeaderPanel(options);
      case 'summaries':
        return renderSummariesPanel(options);
      case 'overviewSections':
        return renderOverviewSectionsPanel(options);
      case 'favorites':
        return renderFavoritesSection(options);
      case 'sectionOrder':
        return renderWeatherLayout(this.weatherStart);
      case 'areas':
        return html`${renderAreasListSection(this.rooms, this._getSortedAreas(), this._getNormalizedAreasDisplay())}
        ${toggleRow(options, 'use_default_area_sort')}`;
      case 'areaCards':
        return renderAreaCardsPanel(options, (displayType) => this.rooms._globalAreaDisplayTypeChanged(displayType));
      case 'areaOptions':
        return renderAreaOptionsPanel(options);
      case 'roomPins':
        return renderRoomPinsSection(options);
      case 'navigation':
        return renderNavigationPanel(options);
      case 'lightsPage':
        return renderLightsPagePanel(options);
      case 'coversPage':
        return renderCoversPagePanel(options);
      case 'securityPage':
        return renderSecurityPagePanel(options);
      case 'climatePage':
        return renderClimatePagePanel(options);
      case 'batteryPage':
        return renderBatteryPagePanel(options);
      case 'design':
        return renderDesignPanel(options);
      case 'visibility':
        return renderVisibilityPanel(this);
      case 'customContent':
        return renderCustomContentPanel(this.customContent);
      case 'diagnostics':
        return this._renderDiagnostics();
    }
  }

  private _renderDiagnostics(): TemplateResult {
    const issues = this._diagnosticsChecked && this._hass ? this._diagnostics.inspect(this._config, this._hass) : null;
    return renderDiagnosticsPanel(
      issues,
      () =>
        // The check also reads entity references inside YAML blocks.
        withYaml(() => {
          this._diagnosticsChecked = true;
          this.requestUpdate();
        }),
      (path) => void this._openDiagnosticLocation(path)
    );
  }

  // -- Navigation -------------------------------------------------------

  /** Opens the tab and panel; the search would hide them. */
  private _showPanel(key: EditorPanelKey): void {
    this._optionSearch = '';
    this._showChangedOnly = false;
    this._activeGroup = editorGroupOf(key);
    openPanel(this, key);
  }

  /** Jumps to the option itself, or to the panel while the option is not shown. */
  private async _jumpToOption(key: EditorPanelKey, option: string): Promise<void> {
    this._showPanel(key);
    await this.updateComplete;
    const control =
      this.shadowRoot?.getElementById(option.replace(/_/g, '-')) ??
      this.shadowRoot?.querySelector<HTMLElement>(`[data-options~="${option}"] select`);
    const target = control ?? this.shadowRoot?.querySelector<HTMLElement>(`[data-panel-key="${key}"] .panel-header`);
    target?.scrollIntoView({ block: control ? 'center' : 'start', behavior: 'smooth' });
    target?.focus({ preventScroll: true });
    control
      ?.closest('.form-row')
      ?.animate?.([{ background: 'color-mix(in srgb, var(--primary-color) 24%, transparent)' }, {}], 1600);
  }

  private async _openDiagnosticLocation(path: string): Promise<void> {
    const key = panelForConfigPath(path);
    this._showPanel(key);
    const areaId = path.startsWith('areas_options.') ? path.split('.')[1] : undefined;
    if (areaId) this.rooms.expandArea(areaId);
    this.requestUpdate();
    await this.updateComplete;
    const header = this.shadowRoot?.querySelector(`[data-panel-key="${key}"] .panel-header`);
    const area = areaId
      ? [...(this.shadowRoot?.querySelectorAll<HTMLElement>('.area-item') ?? [])].find(
          (element) => element.dataset.areaId === areaId
        )
      : undefined;
    (area ?? header)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    if (areaId && path.includes('view_override')) area?.querySelector('textarea')?.focus();
  }

  // ====================================================================
  // ITEM RENDERERS
  // ====================================================================

  _renderCheckbox(
    id: string,
    label: string,
    checked: boolean,
    onChange: (checked: boolean) => void,
    disabled = false
  ): TemplateResult {
    return html`
      <div class="form-row toggle-row">
        <input
          type="checkbox"
          id=${id}
          ?checked=${checked}
          ?disabled=${disabled}
          @change=${(e: Event) => onChange((e.target as HTMLInputElement).checked)}
        />
        <label for=${id} class=${disabled ? 'disabled-label' : ''}>${label}</label>
      </div>
    `;
  }

  // ====================================================================
  // EVENT HANDLERS — Toggle / Config changes
  // ====================================================================

  private _toggleChanged(key: string, value: boolean, defaultValue: boolean): void {
    if (!this._hass) return;

    const newConfig: Simon42StrategyConfig = {
      ...this._config,
      [key]: value,
    };

    // Remove property when set to default
    if (value === getOptionDefault(key, this._config, defaultValue)) {
      Reflect.deleteProperty(newConfig, key);
    }

    this._applyConfig(newConfig);
  }

  private _simpleOptionChanged(key: keyof Simon42StrategyConfig, value: unknown, defaultValue: unknown): void {
    const updated = { ...this._config } as Record<string, unknown>;
    if (value === getOptionDefault(key, this._config, defaultValue)) delete updated[key];
    else updated[key] = value;
    this._applyConfig(updated as Simon42StrategyConfig);
  }

  // ====================================================================
  // CONFIG DISPATCH
  // ====================================================================

  /** Store a new config and notify Home Assistant. */
  _applyConfig(config: Simon42StrategyConfig): void {
    this._config = config;
    this._fireConfigChanged(config);
  }

  /**
   * Store a config after a YAML edit. With a parse error only re-render (the
   * user is still typing); otherwise notify Home Assistant.
   */
  _applyYamlConfig(config: Simon42StrategyConfig, yamlError: string | undefined): void {
    if (yamlError) {
      this._config = config;
      this.requestUpdate();
      return;
    }
    this._applyConfig(config);
  }

  _fireConfigChanged(config: Simon42StrategyConfig): void {
    this._isUpdatingConfig = true;
    // Keep editor-only validation errors locally while emitting only persistent fields.
    this._config = config;

    dispatchStrategyConfigChanged(this, buildPersistentConfig(config, this._hass));

    // Reset flag after one tick
    setTimeout(() => {
      this._isUpdatingConfig = false;
    }, 0);
  }

  override updated(changedProps: Map<string, unknown>): void {
    super.updated(changedProps);
    if (!this._openingMeasured) {
      timeEnd('editor-open');
      this._openingMeasured = true;
    }
    this.cardPicker.mountVisualEditor();
  }

  private readonly _optionSearchHost = this._createOptionSearchHost();

  private _createOptionSearchHost(): OptionSearchHost {
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const editor = this;
    return {
      get config() {
        return editor._config;
      },
      get query() {
        return editor._optionSearch;
      },
      get changedOnly() {
        return editor._showChangedOnly;
      },
      setQuery: (query) => {
        editor._optionSearch = query;
      },
      setChangedOnly: (changedOnly) => {
        editor._showChangedOnly = changedOnly;
      },
      openOption: (key, option) => void editor._jumpToOption(key, option),
    };
  }

  /** Facade for the plain option panels; editor state and config events stay owned by this host. */
  private readonly _optionPanelHost = this.createOptionPanelHost();

  createOptionPanelHost(): OptionPanelHost {
    // Live facade getters intentionally refer to the owning LitElement.
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const editor = this;
    return {
      get hass() {
        return editor._hass;
      },
      get config() {
        return editor._config;
      },
      editor,
      entityListState: this._entityListState,
      checkbox: this._renderCheckbox.bind(this),
      toggle: this._toggleChanged.bind(this),
      setOption: this._simpleOptionChanged.bind(this),
      update: (change) => {
        const next: Simon42StrategyConfig = { ...editor._config };
        change(next);
        editor._applyConfig(next);
      },
      requestUpdate: this.requestUpdate.bind(this),
      entityOptions: () => editor._entityOptions.all(editor._hass, editor._config),
      filterEntities: (query, accept) => editor._entityOptions.filter(editor._hass, editor._config, query, accept),
      sortedAreas: this._getSortedAreas.bind(this),
    };
  }
}

// Register custom element
customElements.define('dashboard-strategy-editor', Simon42DashboardStrategyEditor);
