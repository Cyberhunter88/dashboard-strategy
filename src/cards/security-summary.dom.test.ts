// @vitest-environment happy-dom
import { beforeAll, beforeEach, expect, it } from 'vitest';
import type { LitElement } from 'lit';
import { makeHass, type HassFixtureSpec } from '../../tests/fixtures/hass';
import { Registry } from '../Registry';
import type { HomeAssistant } from '../types/homeassistant';
import type { Simon42StrategyConfig } from '../types/strategy';

type SummaryElement = LitElement & { hass?: HomeAssistant; setConfig(config: unknown): void };

beforeAll(async () => {
  await import('./SummaryCard');
});

beforeEach(() => Registry.resetForTesting());

async function summaryText(
  spec: HassFixtureSpec,
  config: Simon42StrategyConfig = {},
  cardConfig: object = {}
): Promise<string> {
  const hass = makeHass(spec);
  Registry.initialize(hass, config);
  const card = document.createElement('dashboard-strategy-summary-card') as SummaryElement;
  card.setConfig({ summary_type: 'security', ...cardConfig });
  card.hass = hass;
  document.body.append(card);
  await card.updateComplete;
  const text = card.shadowRoot?.querySelector('.name')?.textContent?.trim() ?? '';
  card.remove();
  return text;
}

it.each(['moisture', 'carbon_monoxide', 'heat', 'smoke', 'gas', 'safety', 'tamper', 'lock', 'door'])(
  'counts an active %s sensor',
  async (device_class) => {
    const entity = { entity_id: 'binary_sensor.test', attributes: { device_class } };
    expect(await summaryText({ entities: [{ ...entity, state: 'on' }] })).toBe('1 unsafe');
    expect(await summaryText({ entities: [{ ...entity, state: 'off' }] })).toBe('All secure');
  }
);

it.each([
  ['lock.front', 'jammed', undefined, '1 unsafe'],
  ['lock.front', 'open', undefined, '1 unsafe'],
  ['lock.front', 'locked', undefined, 'All secure'],
  ['lock.front', 'unavailable', undefined, 'All secure'],
  ['cover.garage', 'opening', 'garage', '1 unsafe'],
  ['cover.garage', 'closed', 'garage', 'All secure'],
  ['cover.blind', 'open', 'blind', 'All secure'],
])('rates %s in state %s', async (entity_id, state, device_class, expected) => {
  expect(await summaryText({ entities: [{ entity_id, state, attributes: { device_class } }] })).toBe(expected);
});

it('ignores relay contacts and follows the hidden-area option of the view', async () => {
  const relay: HassFixtureSpec = {
    devices: [{ id: 'relay' }],
    entities: [
      { entity_id: 'switch.relay', device_id: 'relay' },
      { entity_id: 'binary_sensor.relay', device_id: 'relay', attributes: { device_class: 'opening' } },
    ],
  };
  expect(await summaryText(relay)).toBe('All secure');

  const hiddenArea: HassFixtureSpec = {
    areas: [{ area_id: 'shed', name: 'Shed' }],
    entities: [{ entity_id: 'binary_sensor.shed', area_id: 'shed', attributes: { device_class: 'door' } }],
  };
  const areas_display = { hidden: ['shed'] };
  expect(await summaryText(hiddenArea, { areas_display })).toBe('1 unsafe');
  expect(await summaryText(hiddenArea, { areas_display, hide_hidden_areas_in_security: true })).toBe('All secure');
});

it('names open windows and counts everything else as unsafe', async () => {
  const run = (windows: string[], lock: string) =>
    summaryText({
      entities: [
        ...windows.map((state, index) => ({
          entity_id: `binary_sensor.window_${index}`,
          state,
          attributes: { device_class: 'window' },
        })),
        { entity_id: 'lock.front', state: lock },
      ],
    });
  expect(await run(['on', 'off'], 'locked')).toBe('1 window open');
  expect(await run(['on', 'on'], 'locked')).toBe('2 windows open');
  expect(await run(['on', 'off'], 'unlocked')).toBe('1 unsafe · 1 window open');
  expect(await run(['off'], 'unlocked')).toBe('1 unsafe');
  expect(await run(['off', 'unavailable'], 'locked')).toBe('All secure');
});

it('does not count entities with their own tile again', async () => {
  const run = (window: string, lock: string) =>
    summaryText(
      {
        entities: [
          { entity_id: 'binary_sensor.window', state: window, attributes: { device_class: 'window' } },
          { entity_id: 'lock.front', state: lock },
        ],
      },
      {},
      { listed_entities: ['lock.front'] }
    );
  expect(await run('on', 'unlocked')).toBe('1 window open');
  expect(await run('off', 'unlocked')).toBe('Everything else secure');
  expect(await run('off', 'locked')).toBe('All secure');
});
