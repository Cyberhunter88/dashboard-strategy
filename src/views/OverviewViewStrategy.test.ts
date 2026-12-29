import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

import { Registry } from '../Registry';
import type { HomeAssistant } from '../types/homeassistant';
import type { LovelaceBadgeConfig, LovelaceCardConfig, LovelaceViewConfig } from '../types/lovelace';
import type { Simon42StrategyConfig } from '../types/strategy';
import { makeHass } from '../../tests/fixtures/hass';

type OverviewStrategy = {
  generate: (config: { dashboardConfig: Simon42StrategyConfig }, hass: HomeAssistant) => Promise<LovelaceViewConfig>;
};

const originalGlobals = {
  HTMLElement: globalThis.HTMLElement,
  customElements: globalThis.customElements,
  window: globalThis.window,
};

let overviewStrategy: OverviewStrategy;

beforeAll(async () => {
  const definitions = new Map<string, unknown>();
  Object.assign(globalThis, {
    HTMLElement: class {},
    customElements: { define: (name: string, constructor: unknown) => definitions.set(name, constructor) },
    window: { location: { pathname: '/lovelace/home', search: '' } },
  });

  await import('./OverviewViewStrategy');
  overviewStrategy = definitions.get('ll-strategy-dashboard-strategy-view-overview') as OverviewStrategy;
});

afterAll(() => {
  Object.assign(globalThis, originalGlobals);
});

beforeEach(() => Registry.resetForTesting());

function makeOverviewHass(): HomeAssistant {
  return makeHass({
    entities: [
      { entity_id: 'input_select.house_mode', state: 'home', attributes: { options: ['home', 'away'] } },
      { entity_id: 'alarm_control_panel.house', state: 'disarmed' },
      { entity_id: 'light.living_room', area_id: 'living_room' },
      { entity_id: 'weather.home', state: 'sunny' },
    ],
    areas: [{ area_id: 'living_room', name: 'Living room' }],
  });
}

function findCard(view: LovelaceViewConfig, predicate: (card: LovelaceCardConfig) => boolean) {
  for (const section of view.sections || []) {
    const card = section.cards?.find(predicate);
    if (card) return card;
  }
  return undefined;
}

describe('overview default presentation', () => {
  it('slims summary cards only when opted in on the default layout', async () => {
    const defaultView = await overviewStrategy.generate({ dashboardConfig: {} }, makeOverviewHass());
    const defaultSummary = (defaultView.sections || [])
      .flatMap((section) => section.cards || [])
      .find((card) => card.type === 'horizontal-stack')?.cards?.[0];
    expect(defaultSummary).toMatchObject({ compact: true });
    expect(defaultSummary?.slim).toBeUndefined();

    Registry.resetForTesting();
    const slimView = await overviewStrategy.generate(
      { dashboardConfig: { compact_overview_summaries: true } },
      makeOverviewHass()
    );
    const slimSummary = (slimView.sections || [])
      .flatMap((section) => section.cards || [])
      .find((card) => card.type === 'horizontal-stack')?.cards?.[0];
    expect(slimSummary).toMatchObject({ compact: true, slim: true });

    Registry.resetForTesting();
    const customView = await overviewStrategy.generate(
      {
        dashboardConfig: {
          compact_overview_summaries: true,
          weather_start_layout_items: [{ id: 'summaries', type: 'summaries', summary_size: 'normal' }],
        },
      },
      makeOverviewHass()
    );
    const customSummary = (customView.sections || [])
      .flatMap((section) => section.cards || [])
      .find((card) => card.type === 'horizontal-stack')?.cards?.[0];
    expect(customSummary?.slim).toBeUndefined();
    expect(customSummary?.compact).toBeUndefined();
  });

  it('hides completed items only on generated to-do cards when configured', async () => {
    const hass = makeHass({ entities: [{ entity_id: 'todo.tasks', state: '0' }] });
    const regular = await overviewStrategy.generate({ dashboardConfig: { show_todos_section: true } }, hass);
    expect(findCard(regular, (card) => card.type === 'todo-list')?.hide_completed).toBeUndefined();

    Registry.resetForTesting();
    const filtered = await overviewStrategy.generate(
      { dashboardConfig: { show_todos_section: true, hide_completed_todos: true } },
      hass
    );
    expect(findCard(filtered, (card) => card.type === 'todo-list')).toMatchObject({ hide_completed: true });
  });

  it('puts controls, compact summaries, and rooms before compact clock and weather', async () => {
    const view = await overviewStrategy.generate(
      {
        dashboardConfig: {
          house_mode_entity: 'input_select.house_mode',
          alarm_entity: 'alarm_control_panel.house',
          weather_entity: 'weather.home',
        },
      },
      makeOverviewHass()
    );
    const sections = view.sections || [];
    const areaIndex = sections.findIndex((section) =>
      section.cards?.some((card) => card.type === 'custom:dashboard-strategy-area-card')
    );
    const clockIndex = sections.findIndex((section) => section.cards?.some((card) => card.type === 'clock'));
    const summaries = sections.find((section) => section.cards?.some((card) => card.type === 'horizontal-stack'));
    const firstSummaryRow = summaries?.cards?.find((card) => card.type === 'horizontal-stack');
    const weatherTile = findCard(view, (card) => card.type === 'tile' && card.entity === 'weather.home');
    const clockCardIndex = sections
      .flatMap((section) => section.cards || [])
      .findIndex((card) => card.type === 'clock');
    const dateCardIndex = sections
      .flatMap((section) => section.cards || [])
      .findIndex((card) => card.type === 'custom:button-card');
    const weatherCardIndex = sections
      .flatMap((section) => section.cards || [])
      .findIndex((card) => card.type === 'tile' && card.entity === 'weather.home');

    expect(sections[0]?.cards?.[0]).toMatchObject({ type: 'tile', entity: 'input_select.house_mode' });
    expect(sections[1]?.cards?.some((card) => card.entity === 'alarm_control_panel.house')).toBe(true);
    expect(firstSummaryRow?.grid_options).toMatchObject({ rows: 1 });
    expect(areaIndex).toBeGreaterThan(0);
    expect(areaIndex).toBeLessThan(clockIndex);
    expect(dateCardIndex).toBeGreaterThan(clockCardIndex);
    expect(weatherCardIndex).toBeGreaterThan(dateCardIndex);
    expect(findCard(view, (card) => card.type === 'clock')).toMatchObject({
      clock_size: 'small',
      grid_options: { rows: 1 },
    });
    expect(findCard(view, (card) => card.type === 'custom:button-card')?.styles?.name?.[0]).toMatchObject({
      'font-size': '20px',
    });
    expect(weatherTile?.features).toEqual([
      { type: 'temperature-forecast', forecast_type: 'hourly', hours_to_show: 6, show_labels: true },
    ]);
    expect(
      findCard(view, (card) => card.type === 'weather-forecast' && card.forecast_type === 'hourly')
    ).toBeUndefined();
    expect(findCard(view, (card) => card.type === 'weather-forecast' && card.forecast_type === 'daily')).toBeDefined();
  });

  it('preserves an explicit legacy order and its full presentation', async () => {
    const view = await overviewStrategy.generate(
      {
        dashboardConfig: {
          weather_entity: 'weather.home',
          weather_start_order: ['areas', 'clock', 'date', 'weather_current', 'weather_hourly', 'weather_daily'],
        },
      },
      makeOverviewHass()
    );
    const sections = view.sections || [];
    const areaIndex = sections.findIndex((section) =>
      section.cards?.some((card) => card.type === 'custom:dashboard-strategy-area-card')
    );
    const clockIndex = sections.findIndex((section) => section.cards?.some((card) => card.type === 'clock'));
    const currentWeatherIndex = sections.findIndex((section) =>
      section.cards?.some((card) => card.type === 'weather-forecast' && card.show_current === true)
    );
    const cards = sections.flatMap((section) => section.cards || []);
    const clock = findCard(view, (card) => card.type === 'clock');
    const date = findCard(view, (card) => card.type === 'custom:button-card');
    const clockCardIndex = cards.findIndex((card) => card.type === 'clock');
    const dateCardIndex = cards.findIndex((card) => card.type === 'custom:button-card');
    const currentWeatherCardIndex = cards.findIndex(
      (card) => card.type === 'weather-forecast' && card.show_current === true
    );

    expect(areaIndex).toBe(0);
    expect(clockIndex).toBeGreaterThan(areaIndex);
    expect(currentWeatherIndex).toBe(clockIndex);
    expect(dateCardIndex).toBeGreaterThan(clockCardIndex);
    expect(currentWeatherCardIndex).toBeGreaterThan(dateCardIndex);
    expect(clock).toMatchObject({ clock_size: 'large', grid_options: { rows: 2 } });
    expect(date?.styles?.name?.[0]).toMatchObject({ 'font-size': '32px' });
    expect(findCard(view, (card) => card.type === 'weather-forecast' && card.forecast_type === 'hourly')).toBeDefined();
  });

  it.each([
    ['2026.12.0', undefined, 'date'],
    ['2026.12.0', 'date', 'date'],
    ['2026.12.0', 'button-card', 'custom:button-card'],
    ['2026.12.0', 'markdown', 'markdown'],
    ['2026.11.3', 'date', 'custom:button-card'],
  ] as const)('picks the date card for HA %s with option %s', async (version, option, expected) => {
    const base = makeOverviewHass();
    const hass = { ...base, config: { ...base.config, version } };
    const view = await overviewStrategy.generate({ dashboardConfig: { weather_start_date_card: option } }, hass);
    const cards = (view.sections || []).flatMap((section) => section.cards || []);
    const clock = cards.findIndex((card) => card.type === 'clock');
    expect(cards[clock + 1]?.type).toBe(expected);
  });

  it('renames built-in weather and alarm headings from the layout item title', async () => {
    const headingsOf = (view: LovelaceViewConfig): unknown[] =>
      (view.sections || [])
        .flatMap((section) => section.cards || [])
        .filter((card) => card.type === 'heading')
        .map((card) => card.heading);
    const generate = (items: Simon42StrategyConfig['weather_start_layout_items']) =>
      overviewStrategy.generate(
        { dashboardConfig: { weather_entity: 'weather.home', weather_start_layout_items: items } },
        makeOverviewHass()
      );

    const defaultHeadings = headingsOf(
      await generate([
        { id: 'weather', type: 'weather_current' },
        { id: 'daily', type: 'weather_daily' },
      ])
    );
    expect(defaultHeadings).not.toContain('Outside');

    Registry.resetForTesting();
    const renamed = headingsOf(
      await generate([
        { id: 'weather', type: 'weather_current', title: '  Outside  ' },
        { id: 'daily', type: 'weather_daily' },
      ])
    );
    expect(renamed).toContain('Outside');
    expect(renamed).toHaveLength(defaultHeadings.length);
    expect(renamed[1]).toBe(defaultHeadings[1]);

    Registry.resetForTesting();
    expect(headingsOf(await generate([{ id: 'weather', type: 'weather_current', title: '   ' }]))).toEqual(
      defaultHeadings.slice(0, 1)
    );
  });

  it('keeps free layouts and YAML block overrides in control', async () => {
    const customLayoutView = await overviewStrategy.generate(
      {
        dashboardConfig: {
          weather_entity: 'weather.home',
          weather_start_layout_items: [
            { id: 'clock', type: 'clock' },
            { id: 'date', type: 'date' },
            { id: 'weather', type: 'weather_current' },
          ],
        },
      },
      makeOverviewHass()
    );
    expect(findCard(customLayoutView, (card) => card.type === 'clock')).toMatchObject({ clock_size: 'large' });
    expect(
      findCard(customLayoutView, (card) => card.type === 'weather-forecast' && card.show_current === true)
    ).toBeDefined();

    Registry.resetForTesting();
    const overrideView = await overviewStrategy.generate(
      {
        dashboardConfig: {
          weather_entity: 'weather.home',
          weather_start_blocks_config: {
            weather_current: { parsed_config: [{ type: 'markdown', content: 'Current override' }] },
            weather_hourly: { parsed_config: [{ type: 'markdown', content: 'Hourly override' }] },
          },
        },
      },
      makeOverviewHass()
    );
    expect(
      findCard(overrideView, (card) => card.type === 'markdown' && card.content === 'Current override')
    ).toBeDefined();
    expect(
      findCard(overrideView, (card) => card.type === 'markdown' && card.content === 'Hourly override')
    ).toBeDefined();
  });
});

describe('weather layout regeneration', () => {
  it.each([false, true])('keeps 100 generations stable with frozen input=%s', async (frozen) => {
    const { makeWeatherStackingFixture, deepFreeze } = await import('../../tests/fixtures/weather-stacking');
    const { hass, config } = makeWeatherStackingFixture();
    const original = JSON.stringify(config);
    if (frozen) deepFreeze(config);
    const first = await overviewStrategy.generate({ dashboardConfig: config }, hass);
    const expected = JSON.stringify(first);
    expect(first.sections?.[0].cards?.slice(0, 4).map((card) => card.heading || card.entity)).toEqual([
      'Weather',
      'weather.fixture',
      'Waste',
      'sensor.waste',
    ]);
    for (let i = 0; i < 100; i++) {
      const view = await overviewStrategy.generate({ dashboardConfig: config }, hass);
      expect(JSON.stringify(view)).toBe(expected);
      expect(JSON.stringify(config)).toBe(original);
      expect(JSON.stringify(first)).toBe(expected);
    }
  });
});

describe('overview custom cards and live badges', () => {
  it.each([
    ['generated order', {}],
    ['free layout', { weather_start_layout_items: [{ id: 'areas', type: 'areas' as const }] }],
  ])('renders custom cards assigned to the areas section once (%s)', async (_name, layout) => {
    const view = await overviewStrategy.generate(
      {
        dashboardConfig: {
          ...layout,
          custom_cards: [{ target_section: 'areas', parsed_config: { type: 'markdown', content: 'area extra' } }],
        } as Simon42StrategyConfig,
      },
      makeOverviewHass()
    );
    const extras = (view.sections || [])
      .flatMap((section) => section.cards || [])
      .filter((card) => card.content === 'area extra');
    expect(extras).toHaveLength(1);
  });

  it('shows the now-playing badge through live conditions, at most one at a time', async () => {
    const hass = makeHass({
      entities: [
        { entity_id: 'media_player.tv', state: 'off' },
        { entity_id: 'media_player.radio', state: 'idle' },
      ],
    });
    const view = await overviewStrategy.generate({ dashboardConfig: { show_now_playing_badge: true } }, hass);
    const badges = ((view.badges || []) as LovelaceBadgeConfig[]).filter((badge) =>
      String(badge.entity).startsWith('media_player.')
    );
    expect(badges.every((badge) => String(badge.state_content) === 'media_title')).toBe(true);
    expect(badges.map((badge) => [badge.entity, badge.visibility])).toEqual([
      ['media_player.tv', [{ condition: 'state', entity: 'media_player.tv', state: 'playing' }]],
      [
        'media_player.radio',
        [
          { condition: 'state', entity: 'media_player.radio', state: 'playing' },
          { condition: 'state', entity: 'media_player.tv', state_not: 'playing' },
        ],
      ],
    ]);
  });

  it('switches the sun badge live between day and night', async () => {
    const hass = makeHass({ entities: [{ entity_id: 'sun.sun', state: 'above_horizon' }] });
    const view = await overviewStrategy.generate({ dashboardConfig: { show_sun_badge: true } }, hass);
    const badges = ((view.badges || []) as LovelaceBadgeConfig[]).filter((badge) => badge.entity === 'sun.sun');
    expect(badges.map((badge) => badge.time_format)).toEqual(['time', 'time']);
    expect(badges.map((badge) => badge.state_content)).toEqual([['next_setting'], ['next_rising']]);
    expect(badges.map((badge) => [badge.icon, badge.visibility])).toEqual([
      ['mdi:weather-sunset-down', [{ condition: 'state', entity: 'sun.sun', state: 'above_horizon' }]],
      ['mdi:weather-sunset-up', [{ condition: 'state', entity: 'sun.sun', state_not: 'above_horizon' }]],
    ]);
  });

  it('uses live count badges for updates and unavailable devices', async () => {
    const hass = makeHass({ entities: [{ entity_id: 'update.core', state: 'off' }] });
    const badgesFor = async (config: Simon42StrategyConfig) =>
      (await overviewStrategy.generate({ dashboardConfig: config }, hass)).badges;
    const options = { show_updates_badge: true, show_unavailable_alert_badge: true, show_maintenance_view: true };
    const type = 'custom:dashboard-strategy-count-badge';

    expect(await badgesFor(options)).toEqual([
      { type, count: 'unavailable', navigation_path: 'maintenance' },
      { type, count: 'updates', navigation_path: 'maintenance' },
    ]);
    expect(await badgesFor({ ...options, show_maintenance_view: false })).toEqual([
      { type, count: 'unavailable' },
      { type, count: 'updates', navigation_path: '/config/updates' },
    ]);
  });

  it.each([
    ['generated order', {}],
    ['free layout', { weather_start_layout_items: [{ id: 'maintenance', type: 'maintenance' as const }] }],
  ])('keeps custom cards visible in a section that hides while idle (%s)', async (_name, layout) => {
    const hass = makeHass({ entities: [{ entity_id: 'update.core', state: 'off' }] });
    const view = await overviewStrategy.generate(
      {
        dashboardConfig: {
          ...layout,
          show_maintenance_section: true,
          custom_cards: [{ target_section: 'maintenance', parsed_config: { type: 'markdown', content: 'extra' } }],
        } as Simon42StrategyConfig,
      },
      hass
    );
    const section = view.sections?.find((entry) => entry.cards?.some((card) => card.content === 'extra'));
    expect(section?.visibility).toBeUndefined();
    expect(section?.cards?.find((card) => card.entity === 'update.core')?.visibility).toHaveLength(1);
  });

  it('never stacks a block into a section that can hide', async () => {
    const hass = makeHass({ entities: [{ entity_id: 'media_player.tv', state: 'off' }] });
    const view = await overviewStrategy.generate(
      {
        dashboardConfig: {
          show_media_section: true,
          weather_start_layout_items: [
            { id: 'media', type: 'media' },
            { id: 'clock', type: 'clock', stack_with_previous: true },
          ],
        },
      },
      hass
    );
    const clock = view.sections?.find((section) => section.cards?.some((card) => card.type === 'clock'));
    expect(clock?.cards).toHaveLength(1);
    expect(clock?.visibility).toBeUndefined();
  });
});

describe('house status', () => {
  const hass = makeHass({
    entities: [
      { entity_id: 'person.alex', state: 'home' },
      { entity_id: 'sensor.power', state: '312', attributes: { device_class: 'power' } },
      { entity_id: 'weather.home', state: 'sunny' },
      { entity_id: 'light.living_room', area_id: 'living_room' },
    ],
    areas: [{ area_id: 'living_room', name: 'Living room' }],
  });
  const generate = (dashboardConfig: Simon42StrategyConfig) => overviewStrategy.generate({ dashboardConfig }, hass);
  const types = (view: LovelaceViewConfig) =>
    view.sections!.flatMap((section) => section.cards ?? []).map((c) => c.type);
  const STATUS = 'custom:dashboard-strategy-house-status-card';

  it('is off by default', async () => {
    const view = await generate({ power_badge_entity: 'sensor.power' });
    expect(types(view)).toContain('clock');
    expect(types(view)).not.toContain(STATUS);
    expect(view.badges).toHaveLength(2);
  });

  it('replaces clock, date and the person and power badges', async () => {
    const view = await generate({ show_house_status: true, power_badge_entity: 'sensor.power' });
    expect(types(view).slice(0, 2)).toEqual(['heading', STATUS]);
    expect(types(view)).not.toContain('clock');
    expect(types(view)).not.toContain('custom:button-card');
    expect(view.badges).toBeUndefined();
    expect(findCard(view, (card) => card.type === STATUS)).toMatchObject({
      weather_entity: 'weather.home',
      person_entities: ['person.alex'],
      power_entity: 'sensor.power',
    });
  });

  it('switches the weather in the card and the weather section separately', async () => {
    const run = async (extra: Simon42StrategyConfig) => {
      const view = await generate({ show_house_status: true, ...extra });
      const tile = findCard(view, (card) => card.type === 'tile' && card.entity === 'weather.home');
      return { card: findCard(view, (candidate) => candidate.type === STATUS)!, tile };
    };
    const below = await run({ show_weather: false, show_person_badges: false });
    expect(below.card.weather_entity).toBe('weather.home');
    expect(below.card).not.toHaveProperty('person_entities');
    expect(below.tile).toBeUndefined();

    const inCard = await run({ show_house_status_weather: false });
    expect(inCard.card).not.toHaveProperty('weather_entity');
    // Nothing above shows the current conditions then.
    expect(inCard.tile!.state_content).toEqual(['state', 'temperature', 'wind_speed', 'humidity']);
  });

  it('leaves out the sunrise and sunset tiles on request', async () => {
    const sunHass = makeHass({ entities: [{ entity_id: 'weather.home' }, { entity_id: 'sun.sun' }] });
    const suns = async (extra: Simon42StrategyConfig) => {
      const dashboardConfig = { show_house_status: true, ...extra };
      const view = await overviewStrategy.generate({ dashboardConfig }, sunHass);
      return view.sections!.flatMap((section) => section.cards ?? []).filter((card) => card.entity === 'sun.sun');
    };
    expect(await suns({})).toHaveLength(2);
    expect(await suns({ show_sun_tiles: false })).toHaveLength(0);
  });

  it.each<Simon42StrategyConfig>([
    { show_house_status: true },
    {},
    { show_house_status: true, weather_start_layout_items: [{ id: 'weather', type: 'weather_current' }] },
    // A saved layout without the weather block still gets the tiles.
    { show_house_status: true, weather_start_layout_items: [{ id: 'clock', type: 'clock' }] },
  ])('keeps sunrise and sunset without the weather: %j', async (base) => {
    const sunHass = makeHass({ entities: [{ entity_id: 'weather.home' }, { entity_id: 'sun.sun' }] });
    const run = async (extra: Simon42StrategyConfig) => {
      const dashboardConfig = { ...base, show_weather: false, show_sun_badge: true, ...extra };
      const view = await overviewStrategy.generate({ dashboardConfig }, sunHass);
      const section = view.sections!.find((entry) => entry.cards?.some((card) => card.entity === 'sun.sun'));
      const badges = ((view.badges ?? []) as LovelaceBadgeConfig[]).filter((badge) => badge.entity === 'sun.sun');
      // The generated order appends the block to the one before, like the weather.
      const names = section?.cards?.map((card) => card.heading ?? card.name);
      return { cards: names?.slice(names.indexOf('Sun')), badges: badges.length };
    };
    expect(await run({ show_sun_tiles: true })).toEqual({ cards: ['Sun', 'Sunrise', 'Sunset'], badges: 0 });
    // Dashboards that already switched the weather off stay as they are.
    expect(await run({})).toEqual({ cards: undefined, badges: 2 });
  });

  it('adds the sun tiles to the full weather only on request', async () => {
    const sunHass = makeHass({ entities: [{ entity_id: 'weather.home' }, { entity_id: 'sun.sun' }] });
    const run = async (extra: Simon42StrategyConfig) => {
      const dashboardConfig = { weather_start_weather_mode: 'full' as const, ...extra };
      const view = await overviewStrategy.generate({ dashboardConfig }, sunHass);
      return view.sections!.flatMap((entry) => entry.cards ?? []).filter((card) => card.entity === 'sun.sun').length;
    };
    expect(await run({})).toBe(0);
    expect(await run({ show_sun_tiles: true })).toBe(2);
  });

  it('tells the security tile which entities have their own tile', async () => {
    const lockHass = makeHass({ entities: [{ entity_id: 'lock.front' }, { entity_id: 'cover.garage' }] });
    const listed = async (extra: Simon42StrategyConfig) => {
      Registry.resetForTesting();
      const dashboardConfig = { show_house_status: true, ...extra };
      const view = await overviewStrategy.generate({ dashboardConfig }, lockHass);
      return findCard(view, (card) => card.summary_type === 'security')!.listed_entities;
    };
    expect(await listed({ status_tile_entities: ['cover.garage'] })).toEqual(['lock.front', 'cover.garage']);
    expect(await listed({ show_lock_tiles: false })).toBeUndefined();
  });

  it.each([
    {
      name: 'with a clock',
      items: [
        { id: 'date', type: 'date' as const },
        { id: 'clock', type: 'clock' as const },
      ],
    },
    { name: 'without a clock', items: [{ id: 'date', type: 'date' as const }] },
  ])('appears once in a free layout $name', async ({ items }) => {
    const view = await generate({ show_house_status: true, weather_start_layout_items: items });
    expect(types(view).filter((type) => type === STATUS)).toHaveLength(1);
    expect(types(view)).not.toContain('custom:button-card');
  });

  it('collects status entities and does not repeat summaries or the alarm block', async () => {
    const statusHass = makeHass({
      entities: [
        { entity_id: 'lock.front', state: 'locked' },
        { entity_id: 'alarm_control_panel.house', state: 'disarmed' },
        { entity_id: 'binary_sensor.window', state: 'off', attributes: { device_class: 'window' } },
        { entity_id: 'binary_sensor.motion', state: 'off', attributes: { device_class: 'motion' } },
        { entity_id: 'light.hall', state: 'on' },
      ],
    });
    const run = async (extra: Simon42StrategyConfig) => {
      Registry.resetForTesting();
      const dashboardConfig = { show_house_status: true, alarm_entity: 'alarm_control_panel.house', ...extra };
      return overviewStrategy.generate({ dashboardConfig }, statusHass);
    };
    const isStatus = (card: LovelaceCardConfig) => card.type === STATUS;
    const isAlarmTile = (card: LovelaceCardConfig) =>
      card.type === 'tile' && card.entity === 'alarm_control_panel.house';

    const isSummary = (card: LovelaceCardConfig) => card.type === 'custom:dashboard-strategy-summary-card';

    const view = await run({});
    const block = view.sections!.find((section) => section.cards?.some(isStatus))!.cards!;
    expect(block.slice(2, 4).map((card) => [card.entity, card.grid_options!.columns])).toEqual([
      ['alarm_control_panel.house', 6],
      ['lock.front', 6],
    ]);
    // Security leads and takes the full row when the number of tiles is odd.
    const summaries = block.filter(isSummary);
    expect(summaries[0].summary_type).toBe('security');
    expect(view.sections!.flatMap((section) => section.cards ?? []).filter(isSummary)).toHaveLength(summaries.length);
    expect(findCard(view, isStatus)).not.toHaveProperty('light_entities');
    // The security tile already counts open windows.
    expect(findCard(view, isStatus)).not.toHaveProperty('window_entities');

    const swapped = await run({ show_light_summary: false, show_security_summary: false });
    expect(findCard(swapped, isStatus)).toMatchObject({
      light_entities: ['light.hall'],
      window_entities: ['binary_sensor.window'],
    });

    const free = await run({ weather_start_layout_items: [{ id: 'alarm', type: 'alarm' }] });
    expect(free.sections!.flatMap((section) => section.cards ?? []).filter(isAlarmTile)).toHaveLength(1);
    expect(findCard(free, isSummary)).toBeUndefined();
    const placed = await run({ weather_start_layout_items: [{ id: 'summaries', type: 'summaries' }] });
    expect(placed.sections!.flatMap((section) => section.cards ?? []).filter(isSummary)).toHaveLength(summaries.length);
    expect(findCard(await run({ show_house_status: false }), isAlarmTile)).toBeTruthy();
  });

  it('keeps the per-user rules of the blocks it takes over', async () => {
    const view = await generate({ show_house_status: true, section_visible_users: { summaries: ['user-1'] } });
    const summary = findCard(view, (card) => card.type === 'custom:dashboard-strategy-summary-card');
    expect(summary!.visibility).toContainEqual({ condition: 'user', users: ['user-1'] });
  });

  it('shows 24 hours of weather below, unless a weather mode is set', async () => {
    const isForecast = (card: LovelaceCardConfig) =>
      card.type === 'tile' && card.features?.[1]?.type === 'precipitation-forecast';
    expect(findCard(await generate({ show_house_status: true }), isForecast)).toMatchObject({
      entity: 'weather.home',
      features: [{ hours_to_show: 24 }, { hours_to_show: 24 }],
    });
    const full = await generate({ show_house_status: true, weather_start_weather_mode: 'full' });
    expect(findCard(full, isForecast)).toBeUndefined();
    expect(findCard(await generate({}), isForecast)).toBeUndefined();
  });

  it('gives way to hand-written YAML for the clock block', async () => {
    const view = await generate({
      show_house_status: true,
      weather_start_blocks_config: { clock: { parsed_config: [{ type: 'markdown', content: 'mine' }] } },
    });
    expect(types(view)).toContain('markdown');
    expect(types(view)).not.toContain(STATUS);
    expect(view.badges).toHaveLength(1);
  });
});

describe('nothing twice on the overview', () => {
  const hass = makeHass({
    entities: [
      { entity_id: 'alarm_control_panel.home', state: 'disarmed' },
      { entity_id: 'lock.front', state: 'locked' },
      { entity_id: 'cover.garage', state: 'closed', attributes: { device_class: 'garage' } },
      { entity_id: 'light.hall', state: 'on' },
      { entity_id: 'weather.home', state: 'sunny' },
      { entity_id: 'sun.sun', state: 'above_horizon' },
      { entity_id: 'sensor.paper', state: 'Morgen', platform: 'waste_calendar' },
      { entity_id: 'sensor.next', state: 'Morgen', platform: 'waste_calendar', attributes: { tomorrow: ['Paper'] } },
    ],
  });
  const config: Simon42StrategyConfig = {
    show_house_status: true,
    show_alerts_section: true,
    show_waste_section: true,
    show_sun_badge: true,
    alarm_entity: 'alarm_control_panel.home',
    status_tile_entities: ['cover.garage', 'lock.front'],
    favorite_entities: ['lock.front', 'cover.garage', 'light.hall'],
  };
  const generate = (extra: Simon42StrategyConfig = {}) => {
    Registry.resetForTesting();
    return overviewStrategy.generate({ dashboardConfig: { ...config, ...extra } }, hass);
  };
  const tiles = (view: LovelaceViewConfig) =>
    view.sections!.flatMap((section) => section.cards ?? []).filter((card) => card.type === 'tile');

  it('shows each entity in a single tile', async () => {
    const view = await generate();
    const ids = tiles(view)
      .map((card) => card.entity)
      .filter((id) => id !== 'sun.sun');
    expect(ids).toEqual([...new Set(ids)]);
    expect(ids).toEqual(expect.arrayContaining(['lock.front', 'cover.garage', 'light.hall', 'sensor.paper']));
    expect(ids).not.toContain('sensor.next');
    expect(view.badges).toBeUndefined();
  });

  it('leaves a favorite player out of the media section while the favorites are visible', async () => {
    const mediaHass = makeHass({
      entities: [{ entity_id: 'media_player.tv', state: 'playing' }, { entity_id: 'media_player.kitchen' }],
    });
    const players = async (extra: Simon42StrategyConfig = {}) => {
      Registry.resetForTesting();
      const dashboardConfig = { show_media_section: true, favorite_entities: ['media_player.tv'], ...extra };
      const view = await overviewStrategy.generate({ dashboardConfig }, mediaHass);
      return view
        .sections!.flatMap((section) => section.cards ?? [])
        .filter((card) => card.type === 'media-control')
        .map((card) => card.entity);
    };
    expect(await players()).toEqual(['media_player.kitchen']);
    const layout = { weather_start_layout_items: [{ id: 'media', type: 'media' as const }] };
    expect(await players(layout)).toEqual(['media_player.tv', 'media_player.kitchen']);
  });

  it('keeps favorites for users who do not see the status tile', async () => {
    const view = await generate({ section_visible_users: { alarm: ['user-1'] } });
    expect(tiles(view).filter((card) => card.entity === 'lock.front')).toHaveLength(2);
  });

  it('puts the alerts first, also in a saved order or free layout', async () => {
    const first = (view: LovelaceViewConfig) => view.sections![0].cards![0].type;
    const ALERTS = 'custom:dashboard-strategy-alerts-card';
    expect(first(await generate())).toBe(ALERTS);
    expect(first(await generate({ weather_start_order: ['clock', 'areas'] }))).toBe(ALERTS);
    expect(first(await generate({ weather_start_layout_items: [{ id: 'date', type: 'date' }] }))).toBe(ALERTS);
  });

  it('uses the chosen tiles and their order', async () => {
    const view = await generate({
      show_lock_tiles: false,
      status_tile_entities: ['cover.garage'],
      status_tile_order: ['lights', 'cover.garage', 'alarm'],
    });
    const cards = view.sections![1].cards!.slice(2, 8);
    expect(cards.map((card) => card.summary_type ?? card.entity)).toEqual([
      'lights',
      'cover.garage',
      'alarm_control_panel.home',
      'security',
      'covers',
      'batteries',
    ]);
  });
});
