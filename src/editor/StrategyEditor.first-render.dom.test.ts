// @vitest-environment happy-dom
import { beforeAll, expect, it, vi } from 'vitest';
import { makeHass } from '../../tests/fixtures/hass';
import type { HomeAssistant } from '../types/homeassistant';
import type { Simon42StrategyConfig } from '../types/strategy';
import { setupLocalize } from '../utils/localize';
import { analyzeConfig } from './config-diagnostics';
import './StrategyEditor';

interface EditorElement extends HTMLElement {
  hass: HomeAssistant;
  updateComplete: Promise<boolean>;
  _expandedPanels: Set<string>;
  setConfig(config: Simon42StrategyConfig): void;
}

// js-yaml never finishes loading here, as on a slow connection.
vi.mock('./editor-yaml', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./editor-yaml')>()),
  preloadYaml: () => new Promise(() => undefined),
}));

const config = {
  show_house_status: true,
  show_alerts_section: true,
  show_waste_section: true,
  areas_options: {
    office: {
      custom_cards: [{ yaml: 'type: tile\nentity: sensor.ups', parsed_config: { type: 'tile', entity: 'sensor.ups' } }],
    },
  },
} as Simon42StrategyConfig;

beforeAll(() => setupLocalize({ language: 'en', locale: { language: 'en' } } as HomeAssistant));

it('reads the saved result of YAML blocks while js-yaml is not loaded', () => {
  expect(analyzeConfig(config).references).toEqual([
    { entityId: 'sensor.ups', path: 'areas_options.office.custom_cards[0].yaml.entity', purpose: 'display' },
  ]);
});

it.each(['summaries', 'favorites', 'overviewSections'])('opens with YAML and the %s panel expanded', async (panel) => {
  const editor = document.createElement('dashboard-strategy-editor') as EditorElement;
  editor._expandedPanels.add(panel);
  editor.setConfig(config);
  editor.hass = makeHass({ entities: [{ entity_id: 'sensor.ups' }, { entity_id: 'light.desk' }] });
  document.body.replaceChildren(editor);
  await editor.updateComplete;
  expect(editor.shadowRoot!.childElementCount).toBeGreaterThan(0);
});
