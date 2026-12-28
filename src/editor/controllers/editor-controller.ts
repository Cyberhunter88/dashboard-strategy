// ====================================================================
// Editor controllers — shared base
// The editor element owns the config, hass and config events. A controller
// owns the state and the edits of one feature and is the host its panel
// renders with.
// ====================================================================

import type { HomeAssistant } from '../../types/homeassistant';
import type { AreaRegistryEntry } from '../../types/registries';
import type { AreasDisplay, Simon42StrategyConfig } from '../../types/strategy';

/** The part of the editor element that controllers may use. */
export interface EditorCore {
  readonly _config: Simon42StrategyConfig;
  readonly _hass: HomeAssistant | null;
  readonly shadowRoot: ShadowRoot | null;
  requestUpdate(): void;
  _getSortedAreas(): AreaRegistryEntry[];
  _getNormalizedAreasDisplay(): AreasDisplay | undefined;
  /** Store a new config and notify Home Assistant. */
  _applyConfig(config: Simon42StrategyConfig): void;
  /** Same after a YAML edit; with a parse error only the editor re-renders. */
  _applyYamlConfig(config: Simon42StrategyConfig, yamlError: string | undefined): void;
}

export abstract class EditorController {
  constructor(protected readonly editor: EditorCore) {}

  get _config(): Simon42StrategyConfig {
    return this.editor._config;
  }

  get _hass(): HomeAssistant | null {
    return this.editor._hass;
  }

  requestUpdate(): void {
    this.editor.requestUpdate();
  }

  _applyConfig(config: Simon42StrategyConfig): void {
    this.editor._applyConfig(config);
  }

  protected _applyYamlConfig(config: Simon42StrategyConfig, yamlError: string | undefined): void {
    this.editor._applyYamlConfig(config, yamlError);
  }
}
