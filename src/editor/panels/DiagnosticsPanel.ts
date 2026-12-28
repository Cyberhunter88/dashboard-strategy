// ====================================================================
// Diagnostics — result list of the configuration check
// ====================================================================

import { html, nothing, type TemplateResult } from 'lit';

import { localize } from '../../utils/localize';
import type { ConfigIssue } from '../config-diagnostics';

/** `issues` is null until the check ran. */
export function renderDiagnosticsPanel(
  issues: readonly ConfigIssue[] | null,
  onCheck: () => void,
  onOpen: (path: string) => void
): TemplateResult {
  const found = issues ?? [];
  return html`
    <div class="description">${localize('editor.diagnostics_help')}</div>
    <button type="button" class="btn-primary" @click=${onCheck}>${localize('editor.diagnostics_check')}</button>
    <div role="status" aria-live="polite">
      ${
        issues && !issues.length
          ? html`<p class="yaml-status valid">
              <ha-icon icon="mdi:check-circle"></ha-icon>${localize('editor.diagnostics_ok')}
            </p>`
          : nothing
      }
    </div>
    ${(['error', 'warning', 'info'] as const).map(
      (severity) =>
        html`${
          found.some((issue) => issue.severity === severity)
            ? html`<h3 class="subsection-title">${localize('editor.diagnostics_severity_' + severity)}</h3>`
            : nothing
        }
        ${found
          .filter((issue) => issue.severity === severity)
          .map(
            (issue) =>
              html`<div class="custom-item" style="overflow-wrap:anywhere">
                <strong>${localize('editor.diagnostics_' + (issue.status ?? issue.code))}</strong>${
                  issue.entityId ? html`: ${issue.entityId}` : nothing
                }
                <div>${issue.path}</div>
                <button type="button" class="text-btn" @click=${() => onOpen(issue.path)}>
                  ${localize('editor.diagnostics_open')}
                </button>
              </div>`
          )}`
    )}
  `;
}
