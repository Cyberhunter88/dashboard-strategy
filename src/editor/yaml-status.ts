import { html, nothing, type TemplateResult } from 'lit';

import { localize } from '../utils/localize';

/** Result line below a YAML field; empty while nothing was entered. */
export function renderYamlStatus(error: string | undefined, valid: boolean): TemplateResult | typeof nothing {
  if (error) return html`<span class="yaml-status error"><ha-icon icon="mdi:alert-circle"></ha-icon>${error}</span>`;
  if (valid) {
    return html`<span class="yaml-status valid"
      ><ha-icon icon="mdi:check-circle"></ha-icon>${localize('editor.yaml_valid')}</span
    >`;
  }
  return nothing;
}
