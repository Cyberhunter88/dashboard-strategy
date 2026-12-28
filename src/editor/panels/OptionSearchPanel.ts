// ====================================================================
// Option search — finds options across all editor panels
// ====================================================================

import { html, nothing, type TemplateResult } from 'lit';

import type { Simon42StrategyConfig } from '../../types/strategy';
import { localize } from '../../utils/localize';
import type { EditorPanelKey } from '../editor-panel-registry';
import { searchOptions } from '../option-search';
import type { OptionPanelHost } from './option-panel-host';

export interface OptionSearchHost {
  readonly config: Simon42StrategyConfig;
  readonly query: string;
  readonly changedOnly: boolean;
  readonly checkbox: OptionPanelHost['checkbox'];
  setQuery(query: string): void;
  setChangedOnly(changedOnly: boolean): void;
  openPanel(key: EditorPanelKey): void;
}

export function renderOptionSearch(host: OptionSearchHost): TemplateResult {
  const query = host.query.trim();
  const active = query !== '' || host.changedOnly;
  const results = active ? searchOptions(host.config, query, host.changedOnly) : [];
  return html`<section class="option-search" aria-label=${localize('editor.search_options')}>
    <ha-icon class="option-search-icon" icon="mdi:magnify"></ha-icon>
    <input
      type="search"
      class="option-search-input"
      .value=${host.query}
      placeholder=${localize('editor.search_options_placeholder')}
      aria-label=${localize('editor.search_options')}
      @input=${(event: Event) => {
        host.setQuery((event.target as HTMLInputElement).value);
      }}
    />
    ${host.checkbox('option-search-changed', localize('editor.show_changed_only'), host.changedOnly, (checked) => {
      host.setChangedOnly(checked);
    })}
    <div role="status" aria-live="polite">
      ${
        active && !results.length
          ? html`<p class="description">${localize(query ? 'editor.no_results' : 'editor.no_changed_options')}</p>`
          : nothing
      }
    </div>
    ${
      results.length
        ? html`<ul class="option-search-results">
            ${results.map(
              (result) =>
                html`<li>
                  <button
                    type="button"
                    class="option-search-result"
                    ?disabled=${!result.panel}
                    @click=${() => {
                      if (result.panel) host.openPanel(result.panel);
                    }}
                  >
                    <span>${result.label}</span>
                    <span class="option-search-meta"
                      >${result.panelLabel || localize('editor.search_yaml_only')} · <code>${result.key}</code></span
                    >
                  </button>
                </li>`
            )}
          </ul>`
        : nothing
    }
  </section>`;
}
