import { beforeEach, describe, expect, it } from 'vitest';
import { makeHass, type HassFixtureSpec } from '../../tests/fixtures/hass';
import { Registry } from '../Registry';
import type { HomeAssistant } from '../types/homeassistant';
import { alertEntityIds, buildAlerts, collectAlertSources, type AlertsConfig } from './alert-utils';
import { getDaysUntilCollection } from './waste-utils';

type Entity = NonNullable<HassFixtureSpec['entities']>[number];

const MORNING = new Date('2026-05-19T08:00:00');
const EVENING = new Date('2026-05-19T18:00:00');

function setup(entities: Entity[], devices: HassFixtureSpec['devices'] = []): HomeAssistant {
  const hass = makeHass({ entities, devices });
  hass.formatEntityState = (state) => state.state;
  Registry.initialize(hass, {});
  return hass;
}

function alerts(hass: HomeAssistant, now = MORNING, config: AlertsConfig = {}) {
  return buildAlerts(hass, collectAlertSources(hass, config), config, now);
}
const titles = (...args: Parameters<typeof alerts>) => alerts(...args).map(({ title, detail }) => [title, detail]);

const sensor = (entity_id: string, state: string, device_class: string, name: string): Entity => ({
  entity_id,
  state,
  attributes: { device_class, friendly_name: name },
});

beforeEach(() => Registry.resetForTesting());

describe('smoke, gas and water', () => {
  it('reports active detectors only and marks them as urgent', () => {
    const hass = setup([
      sensor('binary_sensor.smoke_hall', 'on', 'smoke', 'Hall'),
      sensor('binary_sensor.smoke_attic', 'off', 'smoke', 'Attic'),
      sensor('binary_sensor.leak', 'unavailable', 'moisture', 'Bath'),
    ]);
    expect(alerts(hass)).toMatchObject([{ entityId: 'binary_sensor.smoke_hall', title: 'Hall', urgent: true }]);
    expect(alerts(hass, MORNING, { hidden_kinds: ['danger'] })).toEqual([]);
  });

  it('does not take a rain sensor for a water leak', () => {
    const hass = setup([
      sensor('binary_sensor.rain', 'on', 'moisture', 'Rain'),
      sensor('binary_sensor.drain', 'on', 'moisture', 'Drain'),
    ]);
    expect(titles(hass).map(([title]) => title)).toEqual(['Drain']);
  });
});

describe('open windows in the rain', () => {
  const window = (id: string, state: string) => sensor(`binary_sensor.${id}`, state, 'window', id);
  const weather = (state: string): Entity => ({ entity_id: 'weather.home', state });

  it('needs both rain and an open window', () => {
    expect(titles(setup([window('kitchen', 'on'), weather('sunny')]))).toEqual([]);
    expect(titles(setup([window('kitchen', 'off'), weather('rainy')]))).toEqual([]);
    expect(titles(setup([window('kitchen', 'on'), weather('rainy')]))).toEqual([
      ['It is raining: 1 window open', 'kitchen'],
    ]);
  });

  it('trusts a rain sensor and combines several windows into one tile', () => {
    const hass = setup([
      window('kitchen', 'on'),
      window('bath', 'on'),
      weather('cloudy'),
      sensor('binary_sensor.rain', 'on', 'moisture', 'Rain'),
    ]);
    const found = alerts(hass, MORNING, { security_path: 'security' });
    expect(found).toHaveLength(1);
    expect(found[0]).toMatchObject({ detail: 'kitchen, bath', path: 'security' });
  });
});

describe('weather warnings', () => {
  it('reads every DWD warning, lists the worst first and drops the NINA duplicate', () => {
    const hass = setup([
      {
        entity_id: 'sensor.dwd_current',
        platform: 'dwd_weather_warnings',
        state: '3',
        attributes: {
          warning_count: 2,
          warning_1_headline: 'Frost',
          warning_1_level: 1,
          warning_1_end: '2026-05-19T21:30:00',
          warning_2_headline: 'Storm',
          warning_2_level: 3,
        },
      },
      { entity_id: 'sensor.dwd_advance', platform: 'dwd_weather_warnings', state: '0' },
      {
        entity_id: 'binary_sensor.nina',
        platform: 'nina',
        state: 'on',
        attributes: { device_class: 'safety', headline: 'Frost', severity: 'Minor' },
      },
    ]);
    const found = titles(hass);
    expect(found.map(([title]) => title)).toEqual(['Storm', 'Frost']);
    expect(found[1][1]).toMatch(/^until .*9:30|until 21:30/);
  });
});

describe('waste reminder', () => {
  const bin = (id: string, next_collection: string): Entity => ({
    entity_id: `sensor.${id}`,
    platform: 'waste_calendar',
    state: 'x',
    attributes: { waste_type: id, next_collection },
  });

  it('announces tomorrow in the evening and today in the morning', () => {
    const hass = setup([bin('Paper', '2026-05-20'), bin('Bio', '2026-05-19'), bin('Glass', '2026-05-20')]);
    expect(titles(hass, EVENING)[0][0]).toBe('Tomorrow: Paper, Glass');
    expect(titles(hass, MORNING)[0][0]).toBe('Today: Bio');
    expect(titles(hass, new Date('2026-05-19T14:00:00'))).toEqual([]);
  });

  it('understands dates, words and day counts of other integrations', () => {
    const days = (state: string, attributes: Record<string, unknown> = {}) =>
      getDaysUntilCollection({ entity_id: 'sensor.x', state, attributes } as never, EVENING);
    expect(days('20.05.2026')).toBe(1);
    expect(days('2026-05-19')).toBe(0);
    expect(days('Morgen')).toBe(1);
    expect(days('3')).toBe(3);
    expect(days('Paper', { daysTo: 1 })).toBe(1);
    // A stored count from yesterday must not win over the date.
    expect(days('x', { days_until: 2, next_collection: '2026-05-20' })).toBe(1);
    expect(days('unknown')).toBeUndefined();
  });
});

describe('appliances', () => {
  const options = ['ready', 'run', 'finished'];
  const washer = (state: string, end = '2026-05-19T09:25:00'): Entity[] => [
    { entity_id: 'sensor.washer_state', state, device_id: 'w', attributes: { options } },
    {
      entity_id: 'sensor.washer_phase',
      state: 'spinning',
      device_id: 'w',
      attributes: { options: ['spinning', 'end'] },
    },
    { entity_id: 'sensor.washer_finish_time', state: end, device_id: 'w', attributes: { device_class: 'timestamp' } },
  ];
  const devices = [{ id: 'w', name: 'Washing machine' }];

  it('finds one status sensor per device and shows the remaining time', () => {
    const found = alerts(setup(washer('run'), devices));
    expect(found).toMatchObject([{ entityId: 'sensor.washer_state', icon: 'mdi:washing-machine' }]);
    expect(found[0].title).toBe('Washing machine');
    expect(found[0].detail).toMatch(/^Running · 1 hr 25 min left$/);
  });

  it('reports "finished" for half a day and nothing while idle', () => {
    expect(alerts(setup(washer('ready'), devices))).toEqual([]);
    const hass = setup(washer('finished'), devices);
    const changed = new Date(hass.states['sensor.washer_state'].last_changed).getTime();
    expect(titles(hass, new Date(changed + 60 * 60_000))).toContainEqual(['Washing machine', 'Finished']);
    expect(titles(hass, new Date(changed + 13 * 60 * 60_000))).toEqual([]);
  });

  it('uses only the chosen entities and never one with the no_dboard label', () => {
    const plug: Entity = { entity_id: 'binary_sensor.dryer', state: 'on', attributes: { friendly_name: 'Dryer' } };
    const config = { appliance_entities: ['binary_sensor.dryer'] };
    expect(titles(setup([...washer('run'), plug], devices), MORNING, config)).toEqual([['Dryer', 'Running']]);
    expect(titles(setup([{ ...plug, labels: ['no_dboard'] }]), MORNING, config)).toEqual([]);
  });
});

it('orders alerts by urgency and watches every entity it depends on', () => {
  const hass = setup([
    { entity_id: 'sensor.printer', state: 'running', attributes: { options: ['running', 'finish'] } },
    sensor('binary_sensor.leak', 'on', 'moisture', 'Bath'),
    { entity_id: 'weather.home', state: 'sunny' },
  ]);
  expect(alerts(hass).map(({ entityId }) => entityId)).toEqual(['binary_sensor.leak', 'sensor.printer']);
  expect([...alertEntityIds(collectAlertSources(hass, {}))].sort()).toEqual([
    'binary_sensor.leak',
    'sensor.printer',
    'weather.home',
  ]);
});
