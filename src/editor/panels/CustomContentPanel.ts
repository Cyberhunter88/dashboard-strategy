// ====================================================================
// Custom content panel — custom badges and views
// ====================================================================
// Config, YAML parsing and config-changed events stay in the editor
// host; this panel only renders and forwards edits through the facade.
// ====================================================================

import { html, nothing, type TemplateResult } from 'lit';

import type { CustomBadge } from '../../types/strategy';
import { localize } from '../../utils/localize';
import { renderCustomViewsPanel, type CustomViewsPanelHost } from './CustomViewsPanel';

/** Typed facade: configuration state and config events stay owned by the editor host. */
export interface CustomContentPanelHost {
  readonly _config: {
    readonly custom_badges?: CustomBadge[];
  };
  readonly customViewsHost: CustomViewsPanelHost;
  _addCustomBadge(): void;
  _removeCustomBadge(index: number): void;
  _updateCustomBadgeYaml(index: number, yamlString: string): void;
}

function renderValidation(item: { _yaml_error?: string; yaml?: string }): TemplateResult | typeof nothing {
  return item._yaml_error
    ? html`<span style="color: var(--error-color);">&#x274C; ${item._yaml_error}</span>`
    : item.yaml
      ? html`<span style="color: var(--success-color, green);">&#x2705; ${localize('editor.yaml_valid')}</span>`
      : nothing;
}

export function renderCustomContentPanel(host: CustomContentPanelHost): TemplateResult {
  return html`
    <div class="section">
      <div class="section-title">${localize('editor.section_custom_content')}</div>
      <div class="description" style="margin-left: 0; margin-bottom: 12px;">
        ${localize('editor.section_custom_content_desc')}
      </div>
      <div class="empty-state" style="margin-bottom: 12px;">
        ${localize('editor.custom_content_weather_start_hint')}
      </div>
      <div class="custom-content-grid">
        ${renderCustomBadgesSection(host)} ${renderCustomViewsPanel(host.customViewsHost, true)}
      </div>
    </div>
  `;
}

function renderCustomBadgesSection(host: CustomContentPanelHost): TemplateResult {
  const customBadges = host._config.custom_badges || [];

  return html`
    <div class="editor-subsection">
      <div class="subsection-title" style="display: flex; align-items: center; gap: 8px;">
        ${localize('editor.section_custom_badges')}
        <a
          href="https://github.com/Cyberhunter88/dashboard-strategy/blob/main/assets/Custom-Badges-hinzufugen.webp"
          target="_blank"
          rel="noopener"
          style="color: var(--primary-color); text-decoration: none; font-size: 18px;"
          title=${localize('editor.video_tutorial')}
          >&#x1F3AC;</a
        >
      </div>

      <div id="custom-badges-list">
        ${
          customBadges.length === 0
            ? html`<div class="empty-state">${localize('editor.no_custom_badges')}</div>`
            : customBadges.map((badge, index) => renderCustomBadgeItem(host, badge, index))
        }
      </div>

      <button class="btn-primary" style="margin-top: 8px;" @click=${() => host._addCustomBadge()}>
        ${localize('editor.add_custom_badge')}
      </button>
      <div class="description">${localize('editor.custom_badges_help')}</div>
    </div>
  `;
}

function renderCustomBadgeItem(host: CustomContentPanelHost, badge: CustomBadge, index: number): TemplateResult {
  return html`
    <div class="custom-item" data-index=${index}>
      <div class="custom-item-header">
        <strong>Badge ${index + 1}</strong>
        <button class="btn-remove" @click=${() => host._removeCustomBadge(index)}>&#x2715;</button>
      </div>
      <textarea
        rows="4"
        placeholder="type: entity&#10;entity: sun.sun"
        .value=${badge.yaml || ''}
        style="width: 100%;"
        @change=${(e: Event) => host._updateCustomBadgeYaml(index, (e.target as HTMLTextAreaElement).value)}
      ></textarea>
      <div class="custom-item-validation">${renderValidation(badge)}</div>
    </div>
  `;
}
