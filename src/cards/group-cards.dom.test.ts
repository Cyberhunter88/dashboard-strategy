// @vitest-environment happy-dom
import { beforeAll, expect, it } from 'vitest';
import { makeHass } from '../../tests/fixtures/hass';
import { Registry } from '../Registry';
import type { HomeAssistant } from '../types/homeassistant';
import type { Simon42StrategyConfig } from '../types/strategy';

type TestCard = HTMLElement & {
  hass?: HomeAssistant;
  setConfig(config: Record<string, unknown>): void;
  updateComplete: Promise<boolean>;
};

class FakeNativeCard extends HTMLElement {
  config?: Record<string, unknown>;
  hass?: HomeAssistant;
  setConfig(config: Record<string, unknown>): void {
    this.config = config;
  }
}

const settle = async (card: TestCard): Promise<void> => {
  await card.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 0));
};

beforeAll(async () => {
  for (const tag of ['hui-tile-card', 'hui-heading-card']) {
    if (!customElements.get(tag)) customElements.define(tag, class extends FakeNativeCard {});
  }
  await import('./LightsGroupCard');
  await import('./CoversGroupCard');
});

function mount(tag: string, config: Record<string, unknown>, hass: HomeAssistant): TestCard {
  const card = document.createElement(tag) as TestCard;
  card.setConfig(config);
  card.hass = hass;
  document.body.appendChild(card);
  return card;
}

const strategyConfig = {} as Simon42StrategyConfig;

it('reuses the pooled light tile for unrelated state updates and removes it when the light disappears', async () => {
  const hass = makeHass({
    entities: [
      { entity_id: 'light.lamp', state: 'on' },
      { entity_id: 'sensor.other', state: '1' },
    ],
  });
  Registry.initialize(hass, strategyConfig);
  const card = mount(
    'dashboard-strategy-lights-group-card',
    { group_type: 'all', config: strategyConfig, entities: ['light.lamp'] },
    hass
  );
  await settle(card);
  const tile = card.shadowRoot?.querySelector('hui-tile-card');
  expect(tile).toBeTruthy();

  card.hass = { ...hass, states: { ...hass.states, 'sensor.other': { ...hass.states['sensor.other'], state: '2' } } };
  await settle(card);
  expect(card.shadowRoot?.querySelector('hui-tile-card')).toBe(tile);

  const states = { ...hass.states };
  delete states['light.lamp'];
  card.hass = { ...hass, states };
  await settle(card);
  expect(card.shadowRoot?.querySelector('hui-tile-card')).toBeNull();
  card.remove();
});

it('nests members of integration groups that expose group_entities', async () => {
  const hass = makeHass({
    entities: [
      { entity_id: 'light.z2m_group', state: 'on', attributes: { group_entities: ['light.bulb'] } },
      { entity_id: 'light.bulb', state: 'on' },
    ],
  });
  Registry.initialize(hass, strategyConfig);
  const card = mount(
    'dashboard-strategy-lights-group-card',
    { group_type: 'all', config: strategyConfig, nested_groups: true, entities: ['light.z2m_group', 'light.bulb'] },
    hass
  );
  await settle(card);
  const tiles = [...(card.shadowRoot?.querySelectorAll('hui-tile-card') ?? [])] as FakeNativeCard[];
  expect(tiles.map((tile) => tile.config?.entity)).toEqual(['light.z2m_group', 'light.bulb']);
  expect(tiles[1].closest('.group-children')).toBeTruthy();
  expect(tiles[0].closest('.group-children')).toBeNull();
  card.remove();
});

it('renders closed covers into a pooled tile that survives unrelated updates', async () => {
  const hass = makeHass({
    entities: [
      { entity_id: 'cover.blind', state: 'closed', attributes: { device_class: 'shutter' } },
      { entity_id: 'sensor.other', state: '1' },
    ],
  });
  Registry.initialize(hass, strategyConfig);
  const card = mount(
    'dashboard-strategy-covers-group-card',
    { group_type: 'closed', config: strategyConfig, device_classes: ['shutter'] },
    hass
  );
  await settle(card);
  const tile = card.shadowRoot?.querySelector('hui-tile-card');
  expect(tile).toBeTruthy();
  card.hass = { ...hass, states: { ...hass.states, 'sensor.other': { ...hass.states['sensor.other'], state: '2' } } };
  await settle(card);
  expect(card.shadowRoot?.querySelector('hui-tile-card')).toBe(tile);
  card.remove();
});

const floorSpec = {
  floors: [
    { floor_id: 'eg', name: 'Ground floor' },
    { floor_id: 'og', name: 'Upper floor' },
  ],
  areas: [
    { area_id: 'kitchen', name: 'Kitchen', floor_id: 'eg' },
    { area_id: 'bedroom', name: 'Bedroom', floor_id: 'og' },
  ],
};

function withStates(hass: HomeAssistant, states: Record<string, string>): HomeAssistant {
  const next = { ...hass.states };
  for (const [id, state] of Object.entries(states)) next[id] = { ...next[id], state };
  return { ...hass, states: next };
}

/** Floor name → entities rendered below it, as the user sees it. */
function floorLayout(card: TestCard): Array<[string, string[]]> {
  return [...(card.shadowRoot?.querySelectorAll('.floor-section') ?? [])].map((section) => [
    [...section.querySelectorAll('hui-heading-card')]
      .map((heading) => String((heading as FakeNativeCard).config?.heading).replace(/ \(\d+\)$/, ''))
      .join('+'),
    [...section.querySelectorAll('hui-tile-card')].map((tile) => String((tile as FakeNativeCard).config?.entity)),
  ]);
}

it.each([
  {
    tag: 'dashboard-strategy-lights-group-card',
    config: { group_type: 'on' },
    ids: ['light.kitchen', 'light.bedroom'],
    attributes: {},
    shown: 'on',
    hidden: 'off',
  },
  {
    tag: 'dashboard-strategy-covers-group-card',
    config: { group_type: 'open', device_classes: ['shutter'] },
    ids: ['cover.kitchen', 'cover.bedroom'],
    attributes: { device_class: 'shutter' },
    shown: 'open',
    hidden: 'closed',
  },
])('keeps floor headings with their floor while entities change state: $tag', async (testCase) => {
  const { tag, config, ids, attributes, shown, hidden } = testCase;
  const [kitchen, bedroom] = ids;
  const hass = makeHass({
    ...floorSpec,
    entities: [
      { entity_id: kitchen, state: shown, area_id: 'kitchen', attributes },
      { entity_id: bedroom, state: shown, area_id: 'bedroom', attributes },
    ],
  });
  Registry.initialize(hass, strategyConfig);
  const card = mount(tag, { ...config, config: strategyConfig, group_by_floors: true }, hass);
  await settle(card);
  const both = [
    ['Ground floor', [kitchen]],
    ['Upper floor', [bedroom]],
  ];
  expect(floorLayout(card)).toEqual(both);

  card.hass = withStates(hass, { [kitchen]: hidden });
  await settle(card);
  expect(floorLayout(card)).toEqual([['Upper floor', [bedroom]]]);

  card.hass = withStates(hass, {});
  await settle(card);
  expect(floorLayout(card)).toEqual(both);

  card.hass = withStates(hass, { [kitchen]: hidden, [bedroom]: hidden });
  await settle(card);
  card.hass = withStates(hass, {});
  await settle(card);
  expect(floorLayout(card)).toEqual(both);
  card.remove();
});

it('keeps a configured light order instead of sorting by last change', async () => {
  const hass = makeHass({ entities: [{ entity_id: 'light.a' }, { entity_id: 'light.b' }, { entity_id: 'light.c' }] });
  hass.states['light.b'].last_changed = '2026-06-01T00:00:00+00:00';
  Registry.initialize(hass, strategyConfig);
  const card = mount(
    'dashboard-strategy-lights-group-card',
    { group_type: 'all', config: strategyConfig, keep_order: true, entities: ['light.c', 'light.a', 'light.b'] },
    hass
  );
  await settle(card);
  const tiles = [...(card.shadowRoot?.querySelectorAll('hui-tile-card') ?? [])] as FakeNativeCard[];
  expect(tiles.map((tile) => tile.config?.entity)).toEqual(['light.c', 'light.a', 'light.b']);
  card.remove();
});
