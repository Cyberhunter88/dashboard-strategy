import { html, nothing, type TemplateResult } from 'lit';

import { localize } from '../../utils/localize';

export interface CollapsiblePanelHost {
  _expandedPanels: Set<string>;
  requestUpdate(): void;
}

export interface PanelMeta {
  key: string;
  icon: string;
  label: string;
  description?: string;
}

const STORAGE_KEY = 'dashboard-strategy-editor-expanded-panels';

export function loadExpandedPanels(): Set<string> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return new Set(parsed.filter((key): key is string => typeof key === 'string'));
    }
  } catch {
    // Storage can be unavailable in private browser contexts.
  }
  return new Set();
}

function persistExpandedPanels(expanded: Set<string>): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...expanded]));
  } catch {
    // Keep the in-memory state when persistence is unavailable.
  }
}

function togglePanel(host: CollapsiblePanelHost, key: string): void {
  if (host._expandedPanels.has(key)) host._expandedPanels.delete(key);
  else host._expandedPanels.add(key);
  persistExpandedPanels(host._expandedPanels);
  host.requestUpdate();
}

export function openPanel(host: CollapsiblePanelHost, key: string): void {
  if (host._expandedPanels.has(key)) return;
  host._expandedPanels.add(key);
  persistExpandedPanels(host._expandedPanels);
  host.requestUpdate();
}

export function renderCollapsiblePanel(
  host: CollapsiblePanelHost,
  meta: PanelMeta,
  body: () => TemplateResult
): TemplateResult {
  const expanded = host._expandedPanels.has(meta.key);
  return html`
    <div class="section panel${expanded ? '' : ' collapsed'}" data-panel-key=${meta.key}>
      <button
        type="button"
        class="panel-header"
        aria-expanded=${expanded ? 'true' : 'false'}
        @click=${() => togglePanel(host, meta.key)}
      >
        <span class="panel-icon"><ha-icon icon=${meta.icon}></ha-icon></span>
        <span class="panel-text">
          <span class="panel-title">${meta.label}</span>
          ${meta.description ? html`<span class="panel-description">${meta.description}</span>` : nothing}
        </span>
        <ha-icon class="panel-chevron" icon="mdi:chevron-down"></ha-icon>
      </button>
      ${expanded ? html`<div class="panel-body">${body()}</div>` : nothing}
    </div>
  `;
}

/** Tab bar of the editor; arrow keys move between the tabs. */
export function renderEditorTabs<K extends string>(
  groups: readonly { key: K; icon: string }[],
  active: K,
  onSelect: (key: K) => void
): TemplateResult {
  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    const next = (index + step + groups.length) % groups.length;
    onSelect(groups[next].key);
    const tabs = (event.currentTarget as HTMLElement).parentElement?.children;
    (tabs?.[next] as HTMLElement | undefined)?.focus();
  };
  return html`
    <div class="editor-tabs" role="tablist">
      ${groups.map(
        ({ key, icon }, index) => html`
          <button
            type="button"
            role="tab"
            class="editor-tab"
            id=${`editor-tab-${key}`}
            aria-selected=${key === active ? 'true' : 'false'}
            aria-controls="editor-tab-panel"
            tabindex=${key === active ? 0 : -1}
            @click=${() => onSelect(key)}
            @keydown=${(event: KeyboardEvent) => onKeyDown(event, index)}
          >
            <ha-icon icon=${icon}></ha-icon>
            <span>${localize(`editor.group_${key}`)}</span>
          </button>
        `
      )}
    </div>
  `;
}
