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

async function summaryText(spec: HassFixtureSpec, config: Simon42StrategyConfig = {}): Promise<string> {
  const hass = makeHass(spec);
  Registry.initialize(hass, config);
  const card = document.createElement('dashboard-strategy-summary-card') as SummaryElement;
  card.setConfig({ summary_type: 'security' });
  card.hass = hass;
  document.body.append(card);
  await card.updateComplete;
  const text = card.shadowRoot?.querySelector('.name')?.textContent?.trim() ?? '';
  card.remove();
  return text;
}

it.each(['moisture', 'carbon_monoxide', 'heat', 'smoke', 'gas', 'safety', 'tamper', 'lock', 'door', 'window'])(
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

it('leaves open windows to the windows tile next to it', async () => {
  const attributes = { device_class: 'window' };
  const run = async (state: string, lock: string, config: object) => {
    Registry.resetForTesting();
    const hass = makeHass({
      entities: [
        { entity_id: 'binary_sensor.window', state, attributes },
        { entity_id: 'lock.front', state: lock },
      ],
    });
    Registry.initialize(hass, {});
    const card = document.createElement('dashboard-strategy-summary-card') as SummaryElement;
    card.setConfig({ summary_type: 'security', ...config });
    card.hass = hass;
    document.body.appendChild(card);
    await card.updateComplete;
    return card.shadowRoot!.querySelector('.name')!.textContent;
  };
  const listed = { windows_listed: true };
  expect(await run('on', 'locked', {})).toBe('1 unsafe');
  expect(await run('on', 'locked', listed)).toBe('Everything else secure');
  expect(await run('on', 'unlocked', listed)).toBe('1 unsafe');
  expect(await run('off', 'locked', listed)).not.toContain('else');
});
