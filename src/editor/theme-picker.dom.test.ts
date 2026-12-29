// @vitest-environment happy-dom
import { beforeAll, expect, it } from 'vitest';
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
  _activeGroup: string;
}

beforeAll(() => setupLocalize({ language: 'en', locale: { language: 'en' } } as HomeAssistant));

it('starts with a short theme list and keeps the selection when all themes are shown', async () => {
  const themes = { Ayu: {}, 'Dashboard Strategy Soft': {}, Nord: {} };
  const editor = document.createElement('dashboard-strategy-editor') as EditorElement;
  editor._activeGroup = 'general';
  editor._expandedPanels.add('design');
  editor.setConfig({});
  editor.hass = { ...makeHass(), themes: { themes } } as unknown as HomeAssistant;
  document.body.appendChild(editor);
  await editor.updateComplete;

  const button = () => editor.shadowRoot!.querySelector<HTMLButtonElement>('button[aria-expanded].btn-secondary')!;
  const select = () =>
    [...editor.shadowRoot!.querySelectorAll('select')].find((element) =>
      [...element.options].some((option) => option.value === 'Dashboard Strategy Soft')
    )!;
  const names = () => [...select().options].map((option) => option.value);
  expect(names()).toEqual(['', 'Dashboard Strategy Soft']);
  expect(button().textContent).toContain('(3)');

  const changes: Simon42StrategyConfig[] = [];
  editor.addEventListener('config-changed', (event) => changes.push((event as CustomEvent).detail.config));
  select().value = 'Dashboard Strategy Soft';
  select().dispatchEvent(new Event('change'));
  expect(changes[0]?.theme).toBe('Dashboard Strategy Soft');
  await editor.updateComplete;

  button().click();
  await editor.updateComplete;
  expect(names()).toEqual(['', 'Ayu', 'Dashboard Strategy Soft', 'Nord']);
  expect(select().value).toBe('Dashboard Strategy Soft');
  // Showing more themes is no configuration change.
  expect(changes).toHaveLength(1);

  button().click();
  await editor.updateComplete;
  expect(names()).toEqual(['', 'Dashboard Strategy Soft']);
});
