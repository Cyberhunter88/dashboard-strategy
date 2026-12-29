import { html, nothing, type TemplateResult } from 'lit';

import { localize } from '../../utils/localize';
import { applyPreset, matchPreset, type PresetKey } from '../presets';
import type { OptionPanelHost } from './option-panel-host';

const PRESET_ICONS: Readonly<Record<PresetKey, string>> = {
  simple: 'mdi:home-outline',
  full: 'mdi:view-dashboard-outline',
};

/** Quick start above the panels; disappears as soon as own choices exist. */
export function renderPresets(host: OptionPanelHost): TemplateResult | typeof nothing {
  const active = matchPreset(host.config);
  if (active === null) return nothing;
  return html`
    <div class="presets">
      <div class="presets-title">${localize('editor.presets')}</div>
      <div class="presets-list">
        ${(['simple', 'full'] as const).map(
          (key) => html`
            <button
              type="button"
              class="preset"
              aria-pressed=${active === key ? 'true' : 'false'}
              @click=${() =>
                host.update((config) => {
                  const next = applyPreset(config, active === key ? 'none' : key);
                  for (const name of Object.keys(config)) Reflect.deleteProperty(config, name);
                  Object.assign(config, next);
                })}
            >
              <ha-icon icon=${PRESET_ICONS[key]}></ha-icon>
              <span class="preset-name">${localize(`editor.preset_${key}`)}</span>
              <span class="preset-description">${localize(`editor.preset_${key}_desc`)}</span>
            </button>
          `
        )}
      </div>
    </div>
  `;
}
