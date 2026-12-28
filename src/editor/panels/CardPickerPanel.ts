import { html, nothing, type TemplateResult } from 'lit';
import type { CardPickerController } from '../controllers/card-picker-controller';
import { CARD_TYPES } from '../card-types';

export function renderCardPickerOverlay(host: CardPickerController): TemplateResult {
  return host.step === 'type' ? renderCardTypePicker(host) : renderCardEditor(host);
}

function renderCardTypePicker(host: CardPickerController): TemplateResult {
  const search = host.search.toLowerCase();
  const filteredBuiltIn = CARD_TYPES.filter(
    (t) => !search || t.type.includes(search) || t.name.toLowerCase().includes(search)
  );
  const customCardTypes = (window.customCards || []).filter((c) => {
    const type = (c.type || '').toLowerCase();
    const name = (c.name || '').toLowerCase();
    if (type === 'webrtc-camera' || type === 'custom:webrtc-camera' || name.includes('webrtc')) return false;
    return !search || type.includes(search) || name.includes(search);
  });
  return html`
    <div class="card-picker-overlay" @click=${host.closeOnOverlayClick}>
      <div class="card-picker-dialog" @click=${(e: Event) => e.stopPropagation()}>
        <div class="card-picker-header">
          <span class="card-picker-header-title">Karte hinzufügen</span>
          <button class="card-picker-icon-btn" @click=${host.close} title="Schließen">
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
        </div>
        <div class="card-picker-search-row">
          <input
            type="text"
            placeholder="Kartentyp suchen…"
            .value=${host.search}
            @input=${(e: Event) => host.setSearch((e.target as HTMLInputElement).value)}
          />
        </div>
        <div class="card-type-grid">
          ${filteredBuiltIn.map(
            (t) => html`
              <button class="card-type-btn" @click=${() => host.selectType(t.type)}>
                <ha-icon icon=${t.icon}></ha-icon>
                <span>${t.name}</span>
              </button>
            `
          )}
          ${customCardTypes.map(
            (c) => html`
              <button class="card-type-btn" @click=${() => host.selectType(c.type)}>
                <ha-icon icon="mdi:puzzle"></ha-icon>
                <span>${c.name || c.type}</span>
              </button>
            `
          )}
        </div>
      </div>
    </div>
  `;
}

function renderCardEditor(host: CardPickerController): TemplateResult {
  const typeName = CARD_TYPES.find((t) => t.type === host.selectedType)?.name || host.selectedType;
  return html`
    <div class="card-picker-overlay" @click=${host.closeOnOverlayClick}>
      <div class="card-picker-dialog" @click=${(e: Event) => e.stopPropagation()}>
        <div class="card-picker-header">
          <button class="card-picker-icon-btn" @click=${host.backToTypes} title="Zurück">
            <ha-icon icon="mdi:arrow-left"></ha-icon>
          </button>
          <span class="card-picker-header-title">${typeName}</span>
          <button class="card-picker-icon-btn" @click=${host.close} title="Schließen">
            <ha-icon icon="mdi:close"></ha-icon>
          </button>
        </div>
        <div class="card-editor-content">
          <div class="card-editor-visual-host"></div>
          ${
            !host.hasVisualEditor
              ? html`
                  <div class="card-editor-yaml-label">YAML-Konfiguration:</div>
                  <textarea
                    class="card-editor-yaml-area"
                    .value=${host.yaml}
                    @input=${host.yamlChanged}
                    spellcheck="false"
                  ></textarea>
                `
              : nothing
          }
        </div>
        <div class="card-picker-footer">
          <button class="btn-secondary" @click=${host.close}>Abbrechen</button>
          <button class="btn-primary" @click=${host.confirm}>Speichern</button>
        </div>
      </div>
    </div>
  `;
}
