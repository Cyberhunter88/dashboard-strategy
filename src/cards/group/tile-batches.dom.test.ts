// @vitest-environment happy-dom
import { afterEach, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { makeHass } from '../../../tests/fixtures/hass';
import { Registry } from '../../Registry';
import type { HomeAssistant } from '../../types/homeassistant';
import { reconcileChildren } from '../../utils/card-element-utils';
import { TILES_PER_FRAME } from './tile-batches';

type TestCard = HTMLElement & {
  config?: Record<string, unknown>;
  hass?: HomeAssistant;
  setConfig(config: Record<string, unknown>): void;
  updateComplete: Promise<boolean>;
};

let connected: string[] = [];
let frames: (() => void)[] = [];

const nextFrame = (): void => {
  const callbacks = frames;
  frames = [];
  for (const callback of callbacks) callback();
};

beforeAll(async () => {
  for (const tag of ['hui-tile-card', 'hui-heading-card']) {
    customElements.define(
      tag,
      class extends HTMLElement {
        config?: Record<string, unknown>;
        hass?: HomeAssistant;
        setConfig(config: Record<string, unknown>): void {
          this.config = config;
        }
        connectedCallback(): void {
          if (tag === 'hui-tile-card') connected.push(String(this.config?.entity));
        }
      }
    );
  }
  await import('../LightsGroupCard');
  await import('../BatteriesCard');
});

beforeEach(() => {
  Registry.resetForTesting();
  connected = [];
  vi.stubGlobal('requestAnimationFrame', (callback: () => void) => frames.push(callback));
});

afterEach(() => {
  document.body.replaceChildren();
  // Refill the shared budget for the next test.
  while (frames.length > 0) nextFrame();
  vi.unstubAllGlobals();
});

const pad = (index: number): string => String(index).padStart(2, '0');

function makeLights(count: number): HomeAssistant {
  return makeHass({
    entities: Array.from({ length: count }, (_, i) => ({ entity_id: `light.l_${pad(i)}`, state: 'on' })),
  });
}

function mount(tag: string, config: Record<string, unknown>, hass: HomeAssistant): TestCard {
  Registry.initialize(hass, {});
  const card = document.createElement(tag) as TestCard;
  card.setConfig({ config: {}, ...config });
  card.hass = hass;
  document.body.append(card);
  return card;
}

const tileIds = (card: TestCard): unknown[] =>
  [...card.shadowRoot!.querySelectorAll<TestCard>('hui-tile-card')].map((tile) => tile.config?.entity);

it('fills a large group over several frames and keeps the order', async () => {
  const count = TILES_PER_FRAME * 2 + 3;
  const card = mount('dashboard-strategy-lights-group-card', { group_type: 'on' }, makeLights(count));
  await card.updateComplete;
  expect(tileIds(card)).toHaveLength(TILES_PER_FRAME);
  nextFrame();
  expect(tileIds(card)).toHaveLength(TILES_PER_FRAME * 2);
  nextFrame();
  const ids = Array.from({ length: count }, (_, i) => `light.l_${pad(i)}`);
  expect(tileIds(card)).toEqual(ids);
  // Every tile was attached once; later batches did not move earlier ones.
  expect(connected).toEqual(ids);
});

it('shares the budget of a frame between cards', async () => {
  const hass = makeLights(TILES_PER_FRAME);
  const cards = [0, 1].map(() => mount('dashboard-strategy-lights-group-card', { group_type: 'on' }, hass));
  await Promise.all(cards.map((card) => card.updateComplete));
  expect(connected).toHaveLength(TILES_PER_FRAME);
  nextFrame();
  expect(cards.map((card) => tileIds(card).length)).toEqual([TILES_PER_FRAME, TILES_PER_FRAME]);
});

it('takes turns, so a long group does not hold up the next card', async () => {
  const hass = makeLights(TILES_PER_FRAME * 4);
  const cards = [0, 1].map(() => mount('dashboard-strategy-lights-group-card', { group_type: 'on' }, hass));
  await Promise.all(cards.map((card) => card.updateComplete));
  nextFrame();
  nextFrame();
  expect(cards.map((card) => tileIds(card).length)).toEqual([TILES_PER_FRAME * 2, TILES_PER_FRAME]);
});

it('adds the missing tiles when an unfinished view is opened again', async () => {
  const card = mount('dashboard-strategy-lights-group-card', { group_type: 'on' }, makeLights(TILES_PER_FRAME + 2));
  await card.updateComplete;
  card.remove();
  nextFrame();
  expect(tileIds(card)).toHaveLength(TILES_PER_FRAME);
  document.body.append(card);
  await card.updateComplete;
  expect(tileIds(card)).toHaveLength(TILES_PER_FRAME + 2);
});

it('does not touch the other tiles when a light leaves the group', async () => {
  const hass = makeLights(5);
  const card = mount('dashboard-strategy-lights-group-card', { group_type: 'on' }, hass);
  await card.updateComplete;
  connected = [];
  card.hass = {
    ...hass,
    states: { ...hass.states, 'light.l_00': { ...hass.states['light.l_00'], state: 'off' } },
  };
  await card.updateComplete;
  expect(tileIds(card)).toEqual(['light.l_01', 'light.l_02', 'light.l_03', 'light.l_04']);
  expect(connected).toEqual([]);
});

it('fills the batteries over several frames and moves only the battery that changed', async () => {
  const count = TILES_PER_FRAME + 2;
  const hass = makeHass({
    entities: Array.from({ length: count }, (_, i) => ({
      entity_id: `sensor.b_${pad(i)}`,
      state: String(60 + i),
      attributes: { device_class: 'battery', unit_of_measurement: '%' },
    })),
  });
  const card = mount('dashboard-strategy-batteries-card', {}, hass);
  await card.updateComplete;
  expect(tileIds(card)).toHaveLength(TILES_PER_FRAME);
  nextFrame();
  expect(tileIds(card)).toHaveLength(count);

  connected = [];
  card.hass = {
    ...hass,
    states: { ...hass.states, 'sensor.b_00': { ...hass.states['sensor.b_00'], state: '99' } },
  };
  await card.updateComplete;
  expect(tileIds(card)[count - 1]).toBe('sensor.b_00');
  expect(connected).toEqual(['sensor.b_00']);
});

it('reconciles any order and removes leftovers', () => {
  const container = document.createElement('div');
  const [a, b, c, d]: HTMLElement[] = ['a', 'b', 'c', 'd'].map((id) =>
    Object.assign(document.createElement('i'), { id })
  );
  for (const order of [[a, b, c, d], [d, c, b, a], [b, d], [a, b, c, d], [b, c, d, a], [d, a, b, c], []]) {
    reconcileChildren(container, order);
    expect([...container.children]).toEqual(order);
  }
});
