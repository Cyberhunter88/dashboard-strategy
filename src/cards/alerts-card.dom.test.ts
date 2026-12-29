// @vitest-environment happy-dom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { makeHass } from '../../tests/fixtures/hass';
import { Registry } from '../Registry';
import type { HomeAssistant } from '../types/homeassistant';
import './AlertsCard';

interface AlertsCard extends HTMLElement {
  hass: HomeAssistant;
  updateComplete: Promise<boolean>;
  setConfig(config: object): void;
}

function hassWith(state: string): HomeAssistant {
  const hass = makeHass({
    entities: [
      { entity_id: 'binary_sensor.leak', state, attributes: { device_class: 'moisture', friendly_name: 'Bath' } },
    ],
  });
  hass.formatEntityState = (entity) => entity.state;
  return hass;
}

beforeEach(() => Registry.resetForTesting());
afterEach(() => document.body.replaceChildren());

it('hides itself without alerts, tells Home Assistant about it and comes back live', async () => {
  const dry = hassWith('off');
  Registry.initialize(dry, {});
  const card = document.createElement('dashboard-strategy-alerts-card') as AlertsCard;
  const changed = vi.fn();
  card.addEventListener('card-visibility-changed', (event) => changed((event as CustomEvent).detail.value));
  card.setConfig({});
  card.hass = dry;
  document.body.appendChild(card);
  await card.updateComplete;
  expect(card.hidden).toBe(true);
  expect(changed).toHaveBeenLastCalledWith(false);

  // Older versions take a hidden card out of the page; it must still react.
  card.remove();
  card.hass = { ...dry, states: { ...dry.states, ...hassWith('on').states } };
  await card.updateComplete;
  expect(card.hidden).toBe(false);
  expect(changed).toHaveBeenLastCalledWith(true);

  document.body.appendChild(card);
  await card.updateComplete;
  const moreInfo = vi.fn();
  card.addEventListener('hass-more-info', (event) => moreInfo((event as CustomEvent).detail.entityId));
  const tile = card.shadowRoot!.querySelector<HTMLElement>('ha-card')!;
  expect(tile.textContent).toContain('Bath');
  tile.click();
  expect(moreInfo).toHaveBeenCalledWith('binary_sensor.leak');
});
