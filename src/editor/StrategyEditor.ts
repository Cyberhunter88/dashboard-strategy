// ====================================================================
// SIMON42 DASHBOARD STRATEGY - EDITOR (LitElement)
// The editor element owns config, hass and config events. Feature state and
// edits live in ./controllers, rendering in ./panels.
// ====================================================================

import { html, LitElement, nothing, type TemplateResult } from 'lit';

import type { HomeAssistant } from '../types/homeassistant';
import type { AreaRegistryEntry } from '../types/registries';
import type { AreasDisplay, Simon42StrategyConfig } from '../types/strategy';
import { hasHassPresentationChanged } from '../utils/card-element-utils';
import { timeEnd, timeStart } from '../utils/debug';
import { loadLanguage, localize, onLanguageLoaded } from '../utils/localize';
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
import { EDITOR_NAV_GROUPS, editorPanelMeta, type EditorPanelKey } from './editor-panel-registry';
import { strategyEditorStyles } from './editor-styles';
import './editor-translations';
import { preloadYaml, withYaml } from './editor-yaml';
import { EntitySelectOptions } from './entity-select-options';
import { renderAreaOptionsPanel } from './panels/AreaOptionsPanel';
import { renderCardPickerOverlay } from './panels/CardPickerPanel';
import { renderCustomContentPanel } from './panels/CustomContentPanel';
import { renderDiagnosticsPanel } from './panels/DiagnosticsPanel';
import { renderFavoritesSection, renderRoomPinsSection } from './panels/EntityListPanel';
import { renderOptionSearch, type OptionSearchHost } from './panels/OptionSearchPanel';
import {
  renderAdvancedOptionsSection,
  renderBasicOverviewSection,
  renderOverviewDetailsSection,
  renderOverviewSectionsPanel,
} from './panels/OverviewPanel';
import { renderAreasListSection } from './panels/RoomOptionsPanel';
import { renderBasicSummariesSection, renderSummaryDetailsSection } from './panels/SummariesPanel';
import { renderViewsSection } from './panels/ViewsPanel';
import { renderWeatherLayout } from './panels/WeatherLayoutPanel';
import type { EntityListState, OptionPanelHost } from './panels/option-panel-host';
import { loadExpandedPanels, openPanel, renderCollapsiblePanel } from './panels/panel-shell';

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
    return html`
      <div class="card-config">
        ${renderOptionSearch(this._optionSearchHost)}
        ${EDITOR_NAV_GROUPS.map(
          (group) => html`
            <h2 class="panel-group-title">${localize(group.labelKey)}</h2>
            <div class="panel-group">
              ${group.panels.map((key) =>
                renderCollapsiblePanel(this, editorPanelMeta(key), () => this._renderPanelBody(key))
              )}
            </div>
          `
        )}
      </div>
      ${this.cardPicker.isOpen ? renderCardPickerOverlay(this.cardPicker) : nothing}
    `;
  }

  private _renderPanelBody(key: EditorPanelKey): TemplateResult {
    const options = this._optionPanelHost;
    switch (key) {
      case 'overview':
        return renderBasicOverviewSection(options);
      case 'overviewSections':
        return renderOverviewSectionsPanel(options);
      case 'sectionOrder':
        return renderWeatherLayout(this.weatherStart);
      case 'appearance':
        return renderOverviewDetailsSection(options);
      case 'summaries':
        return renderBasicSummariesSection(options);
      case 'details':
        return renderSummaryDetailsSection(options);
      case 'favorites':
        return renderFavoritesSection(options);
      case 'areas':
        return renderAreasListSection(this.rooms, this._getSortedAreas(), this._getNormalizedAreasDisplay());
      case 'areaOptions':
        return renderAreaOptionsPanel(options, (displayType) => this.rooms._globalAreaDisplayTypeChanged(displayType));
      case 'roomPins':
        return renderRoomPinsSection(options);
      case 'views':
        return renderViewsSection(options);
      case 'advanced':
        return renderAdvancedOptionsSection(options);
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

  private async _jumpToPanel(key: EditorPanelKey): Promise<void> {
    const panel = editorPanelMeta(key);
    openPanel(this, panel.key);
    await this.updateComplete;
    const header = this.shadowRoot?.querySelector<HTMLElement>(`[data-panel-key="${panel.key}"] .panel-header`);
    header?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    header?.focus({ preventScroll: true });
  }

  private async _openDiagnosticLocation(path: string): Promise<void> {
    const key = path.startsWith('areas_')
      ? 'areaOptions'
      : path.startsWith('room_pin')
        ? 'roomPins'
        : path.startsWith('weather_start')
          ? 'sectionOrder'
          : path.startsWith('custom_')
            ? 'customContent'
            : path.includes('favorite') || path.startsWith('quick_action')
              ? 'favorites'
              : 'overview';
    const panel = editorPanelMeta(key);
    this._expandedPanels.add(panel.key);
    const areaId = path.startsWith('areas_options.') ? path.split('.')[1] : undefined;
    if (areaId) this.rooms.expandArea(areaId);
    this.requestUpdate();
    await this.updateComplete;
    const header = this.shadowRoot?.querySelector(`[data-panel-key="${panel.key}"] .panel-header`);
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
      checkbox: this._renderCheckbox.bind(this),
      setQuery: (query) => {
        editor._optionSearch = query;
      },
      setChangedOnly: (changedOnly) => {
        editor._showChangedOnly = changedOnly;
      },
      openPanel: (key) => void editor._jumpToPanel(key),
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
      filterEntities: (query, withAreaOnly) =>
        editor._entityOptions.filter(editor._hass, editor._config, query, withAreaOnly),
      sortedAreas: this._getSortedAreas.bind(this),
    };
  }
}

// Register custom element
customElements.define('dashboard-strategy-editor', Simon42DashboardStrategyEditor);
