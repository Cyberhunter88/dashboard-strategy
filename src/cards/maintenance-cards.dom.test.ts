// @vitest-environment happy-dom
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeHass, type HassFixtureSpec } from '../../tests/fixtures/hass';
import { Registry } from '../Registry';
import type { HomeAssistant } from '../types/homeassistant';
import type { Simon42StrategyConfig } from '../types/strategy';

type TestElement = HTMLElement & {
  hass?: HomeAssistant;
  setConfig(config: Record<string, unknown>): void;
  updateComplete?: Promise<boolean>;
};

class FakeNativeCard extends HTMLElement {
  config?: Record<string, any>;
  hass?: HomeAssistant;
  setConfig(config: Record<string, unknown>): void {
    this.config = config;
  }
}

const battery = { device_class: 'battery', unit_of_measurement: '%' };
const spec: HassFixtureSpec = {
  areas: [{ area_id: 'hall', name: 'Hall' }],
  devices: [{ id: 'dev', area_id: 'hall', name: 'Sensor' }],
  entities: [
    { entity_id: 'sensor.dev_a', device_id: 'dev', state: '1' },
    { entity_id: 'sensor.dev_b', device_id: 'dev', state: '2' },
    { entity_id: 'sensor.remote', state: '80', attributes: battery },
    { entity_id: 'sensor.door', state: '60', attributes: battery },
    { entity_id: 'update.firmware', state: 'off', entity_category: 'config' },
    { entity_id: 'update.core', state: 'off' },
  ],
};

/** Only state objects change, like a live update without regeneration. */
function withStates(hass: HomeAssistant, changes: Record<string, string>): HomeAssistant {
  const states = { ...hass.states };
  for (const [id, state] of Object.entries(changes)) states[id] = { ...states[id], state };
  return { ...hass, states } as HomeAssistant;
}

beforeAll(async () => {
  for (const tag of ['hui-tile-card', 'hui-heading-card']) {
    if (!customElements.get(tag)) customElements.define(tag, class extends FakeNativeCard {});
  }
  await import('./MaintenanceCard');
  await import('./CountBadge');
  await import('./SummaryCard');
  await import('./TopConsumersCard');
});

beforeEach(() => {
  Registry.resetForTesting();
  document.body.replaceChildren();
});

function mount(tag: string, config: Record<string, unknown>, strategyConfig: Simon42StrategyConfig = {}) {
  const hass = makeHass(spec);
  Registry.initialize(hass, strategyConfig);
  const element = document.createElement(tag) as TestElement;
  element.setConfig(config);
  element.hass = hass;
  document.body.append(element);
  return { element, hass };
}

describe('maintenance card', () => {
  const headings = (element: TestElement) =>
    [...element.shadowRoot!.querySelectorAll('hui-heading-card')].map(
      (card) => (card as unknown as FakeNativeCard).config?.heading
    );
  const tiles = (element: TestElement) =>
    [...element.shadowRoot!.querySelectorAll('hui-tile-card')].map((card) => card as unknown as FakeNativeCard);

  it('moves from all clear to live lists and back', async () => {
    const { element, hass } = mount('dashboard-strategy-maintenance-card', { config: {} });
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('.all-clear')).toBeTruthy();

    const oneOffline = withStates(hass, { 'sensor.dev_a': 'unavailable' });
    element.hass = oneOffline;
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('.all-clear')).toBeTruthy();

    element.hass = withStates(oneOffline, { 'sensor.dev_b': 'unavailable', 'sensor.remote': '9', 'sensor.door': '4' });
    await element.updateComplete;
    expect(headings(element)).toEqual(['Critical batteries (2)', 'Unavailable (1)']);
    expect(tiles(element).map((tile) => tile.config?.entity)).toEqual(['sensor.door', 'sensor.remote', 'sensor.dev_a']);
    expect(tiles(element)[2].config?.name).toBe('Hall • Sensor');

    element.hass = hass;
    await element.updateComplete;
    expect(element.shadowRoot!.querySelector('.all-clear')).toBeTruthy();
    expect(tiles(element)).toHaveLength(0);
  });

  it('renders only when a list changes but keeps the tiles current', async () => {
    const { element, hass } = mount('dashboard-strategy-maintenance-card', { config: {} });
    const critical = withStates(hass, { 'sensor.remote': '9' });
    element.hass = critical;
    await element.updateComplete;
    const [tile] = tiles(element);
    const render = vi.spyOn(element as unknown as { render(): unknown }, 'render');

    const next = withStates(critical, { 'sensor.dev_a': '5' });
    element.hass = next;
    await element.updateComplete;
    expect(render).not.toHaveBeenCalled();
    expect(tiles(element)[0]).toBe(tile);
    expect(tile.hass).toBe(next);
  });

  it('lists updates only when asked to', async () => {
    const pending = { 'update.core': 'on' };
    const plain = mount('dashboard-strategy-maintenance-card', { config: {} });
    plain.element.hass = withStates(plain.hass, pending);
    await plain.element.updateComplete;
    expect(headings(plain.element)).toEqual([]);

    const fallback = mount('dashboard-strategy-maintenance-card', { config: {}, show_updates: true });
    fallback.element.hass = withStates(fallback.hass, pending);
    await fallback.element.updateComplete;
    expect(headings(fallback.element)).toEqual(['Updates (1)']);
  });

  it('respects hide_unavailable_entities without claiming that all is fine', async () => {
    const config = { hide_unavailable_entities: true };
    const { element, hass } = mount('dashboard-strategy-maintenance-card', { config }, config);
    element.hass = withStates(hass, { 'sensor.dev_a': 'unavailable', 'sensor.dev_b': 'unavailable' });
    await element.updateComplete;
    expect(headings(element)).toEqual([]);
    expect(element.shadowRoot!.querySelector('.all-clear')).toBeNull();
  });
});

describe('count badge', () => {
  const badge = (element: TestElement) => element.shadowRoot?.querySelector('ha-badge');

  it('counts pending updates live and hides at zero', () => {
    const { element, hass } = mount('dashboard-strategy-count-badge', {
      count: 'updates',
      navigation_path: 'maintenance',
    });
    expect(element.hidden).toBe(true);

    // Categorized firmware updates count too, like in the maintenance view.
    element.hass = withStates(hass, { 'update.firmware': 'on', 'update.core': 'on' });
    expect(element.hidden).toBe(false);
    expect(badge(element)?.textContent).toBe('2');
    expect(badge(element)?.getAttribute('label')).toBe('Updates');

    element.hass = hass;
    expect(element.hidden).toBe(true);
  });

  it('counts a device once and only when all of its entities are unavailable', () => {
    const { element, hass } = mount('dashboard-strategy-count-badge', { count: 'unavailable' });
    element.hass = withStates(hass, { 'sensor.dev_a': 'unavailable' });
    expect(element.hidden).toBe(true);
    element.hass = withStates(hass, { 'sensor.dev_a': 'unavailable', 'sensor.dev_b': 'unavailable' });
    expect(badge(element)?.textContent).toBe('1');
  });

  it('navigates only with a configured path', () => {
    const action = vi.fn();
    document.body.addEventListener('hass-action', action);
    const pending = { 'update.core': 'on' };

    const linked = mount('dashboard-strategy-count-badge', { count: 'updates', navigation_path: 'maintenance' });
    linked.element.hass = withStates(linked.hass, pending);
    badge(linked.element)?.dispatchEvent(new Event('click'));
    expect(action.mock.calls[0][0].detail.config.tap_action).toEqual({
      action: 'navigate',
      navigation_path: 'maintenance',
    });

    const plain = mount('dashboard-strategy-count-badge', { count: 'updates' });
    plain.element.hass = withStates(plain.hass, pending);
    expect(badge(plain.element)?.getAttribute('type')).toBe('badge');
    badge(plain.element)?.dispatchEvent(new Event('click'));
    expect(action).toHaveBeenCalledTimes(1);
    document.body.removeEventListener('hass-action', action);
  });

  it('rejects unknown counters', () => {
    const element = document.createElement('dashboard-strategy-count-badge') as TestElement;
    expect(() => element.setConfig({ count: 'other' })).toThrow();
  });
});

describe('maintenance summary tile', () => {
  const text = (element: TestElement) => element.shadowRoot!.querySelector('.name')?.textContent;
  const changes = {
    'update.core': 'on',
    'sensor.remote': '9',
    'sensor.dev_a': 'unavailable',
    'sensor.dev_b': 'unavailable',
  };

  it('counts updates, devices and batteries live', async () => {
    const { element, hass } = mount('dashboard-strategy-summary-card', { summary_type: 'maintenance' });
    await element.updateComplete;
    expect(text(element)).toBe('Maintenance OK');
    element.hass = withStates(hass, changes);
    await element.updateComplete;
    expect(text(element)).toBe('3 maintenance items');
  });

  it('counts only what the maintenance view lists', async () => {
    const config = { hide_unavailable_entities: true };
    const { element, hass } = mount('dashboard-strategy-summary-card', { summary_type: 'maintenance' }, config);
    element.hass = withStates(hass, changes);
    await element.updateComplete;
    expect(text(element)).toBe('2 maintenance items');
  });
});

describe('top consumers card', () => {
  it('keeps values live but reorders only after the interval', async () => {
    const clock = vi.spyOn(Date, 'now').mockReturnValue(100_000);
    const power = { device_class: 'power', unit_of_measurement: 'W' };
    const hass = makeHass({
      entities: ['sensor.tv', 'sensor.pc'].map((entity_id, index) => ({
        entity_id,
        state: String(100 - index),
        attributes: power,
      })),
    });
    const element = document.createElement('dashboard-strategy-top-consumers-card') as TestElement;
    element.setConfig({ entities: ['sensor.pc', 'sensor.tv'] });
    element.hass = hass;
    document.body.append(element);
    await element.updateComplete;
    const tiles = () =>
      [...element.shadowRoot!.querySelectorAll('hui-tile-card')].map((card) => card as unknown as FakeNativeCard);
    const order = () => tiles().map((tile) => tile.config?.entity);
    expect(order()).toEqual(['sensor.tv', 'sensor.pc']);

    const changed = withStates(hass, { 'sensor.pc': '500' });
    element.hass = changed;
    await element.updateComplete;
    expect(order()).toEqual(['sensor.tv', 'sensor.pc']);
    expect(tiles()[1].hass).toBe(changed);

    clock.mockReturnValue(111_000);
    element.hass = withStates(changed, { 'sensor.tv': '0' });
    await element.updateComplete;
    expect(order()).toEqual(['sensor.pc']);
    clock.mockRestore();
  });
});
