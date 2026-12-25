// @vitest-environment happy-dom
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { makeHass } from '../../tests/fixtures/hass';
import { Registry } from '../Registry';
import type { HomeAssistant } from '../types/homeassistant';

type TestCard = HTMLElement & {
  config?: Record<string, unknown>;
  hass?: HomeAssistant;
  setConfig(config: Record<string, unknown>): void;
  updateComplete?: Promise<boolean>;
};

class FakeNativeCard extends HTMLElement {
  config?: Record<string, unknown>;
  hass?: HomeAssistant;
  setConfig(config: Record<string, unknown>): void {
    this.config = config;
  }
}

const BINARY = 'binary_sensor.thermostat_battery';
const NUMERIC = 'sensor.laundry_battery';

function withState(hass: HomeAssistant, entityId: string, state: string): HomeAssistant {
  return { ...hass, states: { ...hass.states, [entityId]: { ...hass.states[entityId], state } } } as HomeAssistant;
}

beforeAll(async () => {
  for (const tag of ['hui-tile-card', 'hui-heading-card']) {
    if (!customElements.get(tag)) customElements.define(tag, class extends FakeNativeCard {});
  }
  await import('./BatteriesCard');
});

beforeEach(() => {
  Registry.resetForTesting();
  document.body.replaceChildren();
});

describe('batteries card', () => {
  it('colors inactive binary batteries green only while they report a good battery', async () => {
    const hass = makeHass({
      entities: [
        { entity_id: BINARY, state: 'unavailable', attributes: { device_class: 'battery' } },
        { entity_id: NUMERIC, state: '80', attributes: { device_class: 'battery', unit_of_measurement: '%' } },
      ],
    });
    Registry.initialize(hass, {});
    const element = document.createElement('dashboard-strategy-batteries-card') as TestCard;
    element.setConfig({ config: {} });
    element.hass = hass;
    document.body.append(element);
    await element.updateComplete;

    const inactiveColor = (entityId: string) =>
      [...element.shadowRoot!.querySelectorAll<TestCard>('hui-tile-card')]
        .find((tile) => tile.config?.entity === entityId)!
        .style.getPropertyValue('--state-inactive-color');

    expect(inactiveColor(BINARY)).toBe('');

    // Same group, so the layout does not change.
    element.hass = withState(hass, BINARY, 'off');
    await element.updateComplete;
    expect(inactiveColor(BINARY)).toBe('var(--green-color)');
    expect(inactiveColor(NUMERIC)).toBe('');

    element.hass = withState(hass, BINARY, 'on');
    await element.updateComplete;
    expect(inactiveColor(BINARY)).toBe('');
  });
});
