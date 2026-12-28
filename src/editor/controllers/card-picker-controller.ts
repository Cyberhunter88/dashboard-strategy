// ====================================================================
// Card picker — dialog state for adding and editing Lovelace cards
// ====================================================================

import type { AreaCustomCard, CustomCard } from '../../types/strategy';
import { CARD_TYPES } from '../card-types';
import { requireYaml, withYaml } from '../editor-yaml';
import { EditorController } from './editor-controller';

type CardConfig = Record<string, any>;

function parseCardObject(yaml: string): CardConfig | null {
  try {
    const parsed = requireYaml().load(yaml);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as CardConfig) : null;
  } catch {
    return null;
  }
}

/** Card config the native card editor can open; lists of cards stay YAML-only. */
export function getEditableYamlCardConfig(
  card: Pick<CustomCard | AreaCustomCard, 'parsed_config' | 'yaml'> | undefined
): CardConfig | null {
  if (card?.parsed_config && typeof card.parsed_config === 'object' && !Array.isArray(card.parsed_config)) {
    return card.parsed_config as CardConfig;
  }
  return card?.yaml?.trim() ? parseCardObject(card.yaml) : null;
}

export function getEditableAreaCardConfig(card: AreaCustomCard | undefined): CardConfig | null {
  if (!card) return null;
  if ((card.mode || 'yaml') === 'tile' && card.entity) return { type: 'tile', entity: card.entity };
  return getEditableYamlCardConfig(card);
}

export class CardPickerController extends EditorController {
  isOpen = false;
  step: 'type' | 'editor' = 'type';
  search = '';
  selectedType = '';
  yaml = '';
  hasVisualEditor = false;
  private callback: ((config: CardConfig) => void) | null = null;
  private cardConfig: CardConfig | null = null;

  private get visualHost(): HTMLElement | null {
    return this.editor.shadowRoot?.querySelector<HTMLElement>('.card-editor-visual-host') ?? null;
  }

  open(callback: (config: CardConfig) => void, initialConfig?: CardConfig): void {
    withYaml(() => {
      this.callback = callback;
      this.cardConfig = initialConfig || null;
      this.isOpen = true;
      this.step = initialConfig ? 'editor' : 'type';
      this.search = '';
      this.selectedType = typeof initialConfig?.type === 'string' ? initialConfig.type : '';
      this.yaml = initialConfig ? requireYaml().dump(initialConfig).trim() : '';
      this.hasVisualEditor = false;
      this.requestUpdate();
    });
  }

  close = (): void => {
    this.isOpen = false;
    this.callback = null;
    this.cardConfig = null;
    this.visualHost?.replaceChildren();
    this.requestUpdate();
  };

  closeOnOverlayClick = (event: Event): void => {
    if (event.target === event.currentTarget) this.close();
  };

  backToTypes = (): void => {
    this.step = 'type';
    this.visualHost?.replaceChildren();
    this.hasVisualEditor = false;
    this.requestUpdate();
  };

  setSearch(value: string): void {
    this.search = value;
    this.requestUpdate();
  }

  selectType(type: string): void {
    this.selectedType = type;
    this.step = 'editor';
    const template = CARD_TYPES.find((entry) => entry.type === type)?.template;
    if (template !== undefined) {
      this.yaml = template;
      this.cardConfig = parseCardObject(template) ?? this.cardConfig;
    } else {
      this.yaml = `type: ${type}\n`;
      this.cardConfig = { type };
    }
    this.hasVisualEditor = false;
    this.requestUpdate();
  }

  yamlChanged = (event: Event): void => {
    this.yaml = (event.target as HTMLTextAreaElement).value;
    // Keep the last valid config while the user is still typing.
    this.cardConfig = parseCardObject(this.yaml) ?? this.cardConfig;
    this.requestUpdate();
  };

  confirm = (): void => {
    if (!this.cardConfig || !this.callback) return;
    this.callback(this.cardConfig);
    this.close();
  };

  /** Pass live hass updates to the mounted native card editor. */
  updateHass(hass: unknown): void {
    const editor = this.visualHost?.firstElementChild as (HTMLElement & { hass?: unknown }) | null | undefined;
    if (editor) editor.hass = hass;
  }

  /** Mount Home Assistant's native card editor once it is available; otherwise the YAML field stays. */
  mountVisualEditor(): void {
    if (!this.isOpen || this.step !== 'editor' || this.hasVisualEditor) return;
    const visualHost = this.visualHost;
    if (!visualHost || visualHost.firstChild) return;
    if (!customElements.get('hui-card-element-editor')) return;
    try {
      // HA's native card editor element; only the two properties set here are used.
      const element = document.createElement('hui-card-element-editor') as HTMLElement & {
        hass?: unknown;
        value?: Record<string, unknown>;
      };
      element.hass = this._hass;
      element.value = this.cardConfig || { type: this.selectedType };
      element.addEventListener('config-changed', (event: Event) => {
        const config = (event as CustomEvent).detail?.config;
        if (config && typeof config === 'object') {
          this.cardConfig = config;
          this.yaml = requireYaml().dump(config).trim();
          this.requestUpdate();
        }
      });
      visualHost.appendChild(element);
      this.hasVisualEditor = true;
      this.requestUpdate();
    } catch {
      /* visual editor unavailable — YAML fallback shown */
    }
  }
}
