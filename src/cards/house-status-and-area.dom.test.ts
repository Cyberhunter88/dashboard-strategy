// @vitest-environment happy-dom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { makeHass } from '../../tests/fixtures/hass';
import { Registry } from '../Registry';
import { buildAreaCard } from '../sections/AreasSection';
import type { HassEntity, HomeAssistant } from '../types/homeassistant';

type TestCard = HTMLElement & {
  hass?: HomeAssistant;
  setConfig(config: Record<string, unknown>): void;
  updateComplete?: Promise<boolean>;
};

class FakeAreaCard extends HTMLElement {
  config?: Record<string, unknown>;
  hass?: HomeAssistant;
  setConfig(config: Record<string, unknown>): void {
    this.config = config;
  }
}

let formatTime: typeof import('./HouseStatusCard').formatHouseStatusTime;
let skyPhase: typeof import('./HouseStatusCard').getSkyPhase;

beforeAll(async () => {
  if (!customElements.get('hui-area-card')) customElements.define('hui-area-card', FakeAreaCard);
  ({ formatHouseStatusTime: formatTime, getSkyPhase: skyPhase } = await import('./HouseStatusCard'));
  await import('./AreaNavigationCard');
});

beforeEach(() => Registry.resetForTesting());
afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

function withState(hass: HomeAssistant, id: string, state: string): HomeAssistant {
  return { ...hass, states: { ...hass.states, [id]: { ...hass.states[id], state } } } as HomeAssistant;
}

function statusHass(): HomeAssistant {
  return {
    ...makeHass({
      entities: [
        { entity_id: 'person.alex', state: 'home', attributes: { friendly_name: 'Alex Example' } },
        { entity_id: 'sensor.power', state: '312', attributes: { friendly_name: 'Power' } },
        { entity_id: 'weather.home', state: 'sunny', attributes: { temperature: 7.3 } },
        { entity_id: 'light.other', state: 'off' },
      ],
    }),
    language: 'en',
    locale: { language: 'en', time_format: '24', time_zone: 'local' },
    user: { name: 'Alex Example' },
    formatEntityState: (state: { state: string }) => state.state,
    formatEntityAttributeValue: (state: { attributes: Record<string, unknown> }, key: string) =>
      `${String(state.attributes[key])}°`,
  } as unknown as HomeAssistant;
}

const CONFIG = { weather_entity: 'weather.home', person_entities: ['person.alex'], power_entity: 'sensor.power' };

async function mountStatus(config: Record<string, unknown>, hass: HomeAssistant): Promise<TestCard> {
  const card = document.createElement('dashboard-strategy-house-status-card') as TestCard;
  card.setConfig(config);
  card.hass = hass;
  document.body.appendChild(card);
  await card.updateComplete;
  return card;
}

const text = (card: TestCard) => card.shadowRoot!.querySelector('ha-card')!.textContent!.replace(/\s+/g, ' ').trim();

describe('house status card', () => {
  it('shows greeting, weather, persons and power', async () => {
    const card = await mountStatus(CONFIG, statusHass());
    expect(card.shadowRoot!.querySelector('.greeting')!.textContent).toBe('Hello, Alex');
    expect(text(card)).toContain('7.3°');
    expect([...card.shadowRoot!.querySelectorAll('.chip')].map((chip) => chip.textContent!.trim())).toEqual([
      'Alex',
      '312',
    ]);
  });

  it('stays usable without any entity', async () => {
    const card = await mountStatus({}, statusHass());
    expect(card.shadowRoot!.querySelector('.time')).toBeTruthy();
    expect(card.shadowRoot!.querySelector('.weather')).toBeNull();
    expect(card.shadowRoot!.querySelector('.chips')).toBeNull();
  });

  it.each(['unknown', 'unavailable'])('leaves out entities that are %s until they are back', async (state) => {
    const hass = statusHass();
    const offline = Object.keys(hass.states).reduce((next, id) => withState(next, id, state), hass);
    const card = await mountStatus(CONFIG, offline);
    expect(card.shadowRoot!.querySelector('.time')).toBeTruthy();
    expect(card.shadowRoot!.querySelector('.weather')).toBeNull();
    expect(card.shadowRoot!.querySelector('.chips')).toBeNull();
    card.hass = withState(offline, 'person.alex', 'not_home');
    await card.updateComplete;
    expect(card.shadowRoot!.querySelector('.chips')!.textContent).toContain('Alex');
  });

  it('advances at the full minute and stops when removed', async () => {
    vi.useFakeTimers({ now: new Date(2026, 11, 29, 15, 46, 30), toFake: ['Date', 'setTimeout', 'clearTimeout'] });
    const card = await mountStatus(CONFIG, statusHass());
    expect(text(card)).toContain('15:46');
    vi.advanceTimersByTime(31_000);
    await card.updateComplete;
    expect(text(card)).toContain('15:47');
    card.remove();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('ignores updates of unrelated entities and opens more-info', async () => {
    const hass = statusHass();
    const card = await mountStatus(CONFIG, hass);
    const render = vi.spyOn(card as unknown as { render: () => unknown }, 'render');
    card.hass = withState(hass, 'light.other', 'on');
    await card.updateComplete;
    expect(render).not.toHaveBeenCalled();
    card.hass = withState(hass, 'person.alex', 'not_home');
    await card.updateComplete;
    expect(render).toHaveBeenCalledOnce();

    const opened: string[] = [];
    card.addEventListener('hass-more-info', (event) => opened.push((event as CustomEvent).detail.entityId));
    card.shadowRoot!.querySelectorAll('button').forEach((button) => button.click());
    expect(opened).toEqual(['weather.home', 'person.alex', 'sensor.power']);
  });

  describe('live chips', () => {
    const chipHass = (states: Record<string, string>) => {
      const base = statusHass();
      const { states: chipStates } = makeHass({
        entities: Object.entries(states).map(([entity_id, state]) => ({
          entity_id,
          state,
          attributes: { friendly_name: entity_id.split('.')[1] },
        })),
      });
      return { ...base, states: { ...base.states, ...chipStates } } as HomeAssistant;
    };
    const chips = (card: TestCard) =>
      [...card.shadowRoot!.querySelectorAll('.chip')].map(
        (chip) => `${chip.classList.contains('attention') ? '!' : ''}${chip.textContent!.trim()}`
      );

    it('shows open windows only while one is open and links to the details', async () => {
      const windows = ['binary_sensor.bath', 'cover.roof'];
      const hass = chipHass({ 'binary_sensor.bath': 'off', 'cover.roof': 'closed' });
      const card = await mountStatus({ window_entities: windows, security_path: 'security' }, hass);
      expect(chips(card)).toEqual([]);

      const events: string[] = [];
      card.addEventListener('hass-more-info', (event) => events.push((event as CustomEvent).detail.entityId));
      card.addEventListener('hass-action', (event) =>
        events.push((event as CustomEvent).detail.config.tap_action.navigation_path)
      );
      const oneOpen = withState(hass, 'binary_sensor.bath', 'on');
      card.hass = oneOpen;
      await card.updateComplete;
      expect(chips(card)).toEqual(['!1 window open']);
      card.shadowRoot!.querySelector<HTMLButtonElement>('.chip')!.click();

      card.hass = withState(oneOpen, 'cover.roof', 'open');
      await card.updateComplete;
      expect(chips(card)).toEqual(['!2 windows open']);
      card.shadowRoot!.querySelector<HTMLButtonElement>('.chip')!.click();
      expect(events).toEqual(['binary_sensor.bath', 'security']);
    });

    it('shows the number of lights that are on', async () => {
      const hass = chipHass({ 'light.a': 'on', 'light.b': 'off' });
      const card = await mountStatus({ light_entities: ['light.a', 'light.b'] }, hass);
      expect(chips(card)).toEqual(['1 light on']);
    });
  });

  it('colors the sky by the position of the sun', async () => {
    const at = (state: string, elevation?: number) =>
      skyPhase({ entity_id: 'sun.sun', state, attributes: { elevation } } as unknown as HassEntity);
    expect(skyPhase(undefined)).toBe('day');
    expect(at('above_horizon', 30)).toBe('day');
    expect(at('above_horizon', 2)).toBe('twilight');
    expect(at('below_horizon', -5)).toBe('twilight');
    expect(at('below_horizon', -20)).toBe('night');
    expect(at('below_horizon')).toBe('night');

    const hass = statusHass();
    const sun = (elevation: number) =>
      ({
        ...hass,
        states: {
          ...hass.states,
          'sun.sun': { entity_id: 'sun.sun', state: 'above_horizon', attributes: { elevation } },
        },
      }) as unknown as HomeAssistant;
    const card = await mountStatus({}, sun(20));
    expect(card.shadowRoot!.querySelector('ha-card')!.className).toBe('day');
    card.hass = sun(1);
    await card.updateComplete;
    expect(card.shadowRoot!.querySelector('ha-card')!.className).toBe('twilight');
  });

  it('follows the time format and the server time zone', () => {
    const now = new Date('2026-12-29T14:46:00Z');
    const hass = (locale: Record<string, string>) =>
      ({ language: 'de', locale, config: { time_zone: 'Asia/Tokyo' } }) as unknown as HomeAssistant;
    expect(formatTime(now, hass({ language: 'de', time_format: '24', time_zone: 'server' }))).toEqual({
      time: '23:46',
      date: 'Dienstag, 29. Dezember',
    });
    expect(formatTime(now, hass({ language: 'en', time_format: '12', time_zone: 'server' })).time).toMatch(
      /^11:46\sPM$/
    );
  });
});

describe('lit area card', () => {
  const area = { area_id: 'hall', name: 'Hall' };
  const makeHall = (state: string) =>
    makeHass({ entities: [{ entity_id: 'light.hall', area_id: 'hall', state }], areas: [area] });

  it('glows live while a light is on and keeps wrapper keys to itself', async () => {
    const hass = makeHall('off');
    Registry.initialize(hass, { highlight_lit_areas: true });
    const card = document.createElement('dashboard-strategy-area-card') as TestCard;
    card.setConfig(buildAreaCard(hass.areas.hall, hass));
    card.hass = hass;
    document.body.appendChild(card);
    await new Promise((resolve) => setTimeout(resolve, 0));
    const native = card.querySelector('hui-area-card') as FakeAreaCard;
    expect(native.config).not.toHaveProperty('light_entities');
    expect(native.config).not.toHaveProperty('color');
    expect(card.style.getPropertyValue('--ha-card-background')).toBe('');

    card.hass = withState(hass, 'light.hall', 'on');
    expect(card.style.getPropertyValue('--ha-card-background')).toContain('linear-gradient');
    expect(native.config).toMatchObject({ color: 'amber' });

    card.hass = hass;
    expect(card.style.getPropertyValue('--ha-card-background')).toBe('');
    expect(native.config).not.toHaveProperty('color');
  });

  it('is off by default', () => {
    const hass = makeHall('on');
    Registry.initialize(hass, {});
    expect(buildAreaCard(hass.areas.hall, hass)).not.toHaveProperty('light_entities');
  });
});
