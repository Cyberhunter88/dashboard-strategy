// @vitest-environment happy-dom
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { makeHass } from '../../tests/fixtures/hass';
import type { HomeAssistant } from '../types/homeassistant';
import type { Simon42StrategyConfig } from '../types/strategy';
import { setupLocalize } from '../utils/localize';
import './StrategyEditor';

interface EditorElement extends HTMLElement {
  hass: HomeAssistant;
  setConfig(config: Simon42StrategyConfig): void;
  updateComplete: Promise<boolean>;
  _expandedPanels: Set<string>;
}

async function mountEditor(config: Simon42StrategyConfig): Promise<EditorElement> {
  const editor = document.createElement('dashboard-strategy-editor') as EditorElement;
  editor.setConfig(config);
  editor.hass = { ...makeHass(), themes: { themes: {} } } as unknown as HomeAssistant;
  document.body.appendChild(editor);
  await editor.updateComplete;
  return editor;
}

async function typeQuery(editor: EditorElement, value: string): Promise<void> {
  const input = editor.shadowRoot?.querySelector<HTMLInputElement>('.option-search-input');
  if (!input) throw new Error('search input missing');
  input.value = value;
  input.dispatchEvent(new Event('input'));
  await editor.updateComplete;
}

const resultKeys = (editor: EditorElement): string[] =>
  [...(editor.shadowRoot?.querySelectorAll<HTMLElement>('.option-search-result code') ?? [])].map(
    (code) => code.textContent ?? ''
  );

beforeAll(() => setupLocalize({ language: 'en', locale: { language: 'en' } } as HomeAssistant));
afterEach(() => {
  document.body.innerHTML = '';
});

describe('editor option search', () => {
  it('shows no results until something is typed', async () => {
    const editor = await mountEditor({});
    expect(editor.shadowRoot?.querySelector('.option-search-input')).toBeTruthy();
    expect(resultKeys(editor)).toEqual([]);
  });

  it('lists matching options and opens the panel that holds the option', async () => {
    const editor = await mountEditor({ show_security_summary: false });
    await typeQuery(editor, 'show_windows_summary');
    expect(resultKeys(editor)).toContain('show_windows_summary');

    editor.shadowRoot?.querySelector<HTMLButtonElement>('.option-search-result')?.click();
    await editor.updateComplete;
    expect(editor._expandedPanels.has('summaries')).toBe(true);
    // The results make room for the menu, and the option itself has the focus.
    expect(resultKeys(editor)).toEqual([]);
    expect(editor.shadowRoot?.activeElement?.id).toBe('show-windows-summary');
  });

  it('reports an empty search and lists changed options only on request', async () => {
    const editor = await mountEditor({ show_windows_summary: true });
    await typeQuery(editor, 'zzzunknown');
    expect(editor.shadowRoot?.querySelector('.option-search-results')).toBeNull();
    expect(editor.shadowRoot?.textContent).toContain('No results found');

    await typeQuery(editor, '');
    const toggle = editor.shadowRoot?.querySelector<HTMLButtonElement>('#option-search-changed');
    toggle?.click();
    await editor.updateComplete;
    expect(resultKeys(editor)).toEqual(['show_windows_summary']);
  });
});

describe('editor tabs', () => {
  const tabs = (editor: EditorElement) => [...editor.shadowRoot!.querySelectorAll<HTMLElement>('.editor-tab')];
  const panels = (editor: EditorElement) =>
    [...editor.shadowRoot!.querySelectorAll<HTMLElement>('[data-panel-key]')].map((panel) => panel.dataset.panelKey);
  const settle = async (editor: EditorElement) => {
    await editor.updateComplete;
    await new Promise((resolve) => setTimeout(resolve, 0));
  };

  it('shows one group at a time and moves with the arrow keys', async () => {
    const editor = await mountEditor({});
    expect(panels(editor)).toContain('header');
    expect(panels(editor)).not.toContain('areas');
    tabs(editor)[1].click();
    await settle(editor);
    expect(panels(editor)).toEqual(['areas', 'areaCards', 'areaOptions', 'roomPins']);
    tabs(editor)[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft' }));
    await settle(editor);
    expect(tabs(editor)[0].getAttribute('aria-selected')).toBe('true');
    expect(editor.shadowRoot?.activeElement).toBe(tabs(editor)[0]);
  });

  it('switches the tab when a search result lies in another one', async () => {
    const editor = await mountEditor({});
    await typeQuery(editor, 'battery_low_threshold');
    editor.shadowRoot?.querySelector<HTMLButtonElement>('.option-search-result')?.click();
    await settle(editor);
    expect(panels(editor)).toContain('batteryPage');
    expect(editor.shadowRoot?.activeElement?.id).toBe('battery-low-threshold');
  });

  it('renders every panel of every tab', async () => {
    const editor = await mountEditor({ show_cctv_view: true, show_todos_section: true, show_waste_section: true });
    for (let index = 0; index < 4; index++) {
      tabs(editor)[index].click();
      await settle(editor);
      for (const key of panels(editor)) editor._expandedPanels.add(key!);
      (editor as unknown as { requestUpdate(): void }).requestUpdate();
      await settle(editor);
      for (const body of editor.shadowRoot!.querySelectorAll('.panel-body')) {
        expect(body.textContent!.trim()).not.toBe('');
        expect(body.textContent).not.toContain('editor.');
      }
      expect(editor.shadowRoot!.querySelectorAll('.panel-body')).toHaveLength(panels(editor).length);
    }
  });

  it('keeps the full weather selected with a house status and a custom order', async () => {
    const editor = await mountEditor({ show_house_status: true, weather_start_order: ['clock', 'weather_current'] });
    const saved: Simon42StrategyConfig[] = [];
    editor.addEventListener('config-changed', (event) => saved.push((event as CustomEvent).detail.config));
    editor._expandedPanels.add('overviewSections');
    (editor as unknown as { requestUpdate(): void }).requestUpdate();
    await settle(editor);
    const select = editor.shadowRoot!.querySelector<HTMLSelectElement>('#weather-start-weather-mode')!;
    select.value = 'full';
    select.dispatchEvent(new Event('change'));
    expect(saved[0].weather_start_weather_mode).toBe('full');
  });
});
