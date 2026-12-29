import { beforeEach, describe, expect, it } from 'vitest';
import { makeHass } from '../../tests/fixtures/hass';
import { Registry } from '../Registry';
import type { Simon42StrategyConfig } from '../types/strategy';
import { withEnabledOptionalBlocks } from '../utils/weather-start-defaults';
import { createActivitySection, MAX_ACTIVITY_ENTITIES } from './ActivitySection';
import { createMediaSection } from './MediaSection';
import { createSummaryCards } from './OverviewSection';
import { createPersonsSection } from './PersonsSection';
import { createQuickActionsSection } from './QuickActionsSection';
import { createTimersSection } from './TimersSection';
import { createWasteSection } from './WasteSection';

beforeEach(() => Registry.resetForTesting());

describe('quick actions', () => {
  it('runs scenes/scripts/buttons on tap, toggles everything else and skips missing entities', () => {
    const hass = makeHass({
      entities: [{ entity_id: 'scene.movie' }, { entity_id: 'light.lamp' }, { entity_id: 'button.bell' }],
    });
    const section = createQuickActionsSection(hass, {
      quick_action_entities: ['scene.movie', 'light.lamp', 'button.bell', 'scene.movie', 'script.gone'],
    });
    const tiles = section?.cards?.filter((card) => card.type === 'tile') ?? [];
    expect(tiles.map((card) => card.entity)).toEqual(['scene.movie', 'light.lamp', 'button.bell']);
    expect(tiles[0].tap_action).toEqual({
      action: 'perform-action',
      perform_action: 'scene.turn_on',
      target: { entity_id: 'scene.movie' },
    });
    expect(tiles[1].tap_action).toEqual({ action: 'toggle' });
    expect(tiles[2].tap_action.perform_action).toBe('button.press');
  });

  it('is absent without usable entities and honors hidden headings', () => {
    const hass = makeHass({ entities: [{ entity_id: 'scene.movie' }] });
    expect(createQuickActionsSection(hass, {})).toBeNull();
    expect(createQuickActionsSection(hass, { quick_action_entities: ['scene.gone'] })).toBeNull();
    const noHeading = createQuickActionsSection(hass, { quick_action_entities: ['scene.movie'] }, true);
    expect(noHeading?.cards?.some((card) => card.type === 'heading')).toBe(false);
  });
});

describe('waste section', () => {
  const waste = { platform: 'waste_calendar' };
  const hass = makeHass({
    entities: [
      {
        entity_id: 'sensor.paper',
        state: '02.01.2027',
        attributes: { icon: 'mdi:newspaper-variant-outline' },
        ...waste,
      },
      { entity_id: 'sensor.next', state: 'Morgen', attributes: { waste_type: 'Bio', tomorrow: ['Bio'] }, ...waste },
      { entity_id: 'sensor.other', state: '3' },
    ],
  });
  const entities = (section: ReturnType<typeof createWasteSection>) =>
    section?.cards?.filter((card) => card.type === 'tile').map((card) => card.entity);

  it('is opt-in and finds the Waste Calendar sensors, next collection first', () => {
    Registry.initialize(hass, {});
    expect(createWasteSection(hass, {})).toBeNull();
    const section = createWasteSection(hass, { show_waste_section: true });
    expect(entities(section)).toEqual(['sensor.next', 'sensor.paper']);
    expect(section?.cards?.[1]).toMatchObject({ icon: 'mdi:calendar-clock', state_content: ['state', 'waste_type'] });
    expect(section?.cards?.[2]).toMatchObject({ color: 'blue' });
  });

  it('uses configured sensors and stays movable in a saved free layout', () => {
    Registry.initialize(hass, {});
    const config = { show_waste_section: true, waste_entities: ['sensor.other', 'sensor.gone'] };
    expect(entities(createWasteSection(hass, config))).toEqual(['sensor.other']);
    expect(createWasteSection(hass, { ...config, waste_entities: ['sensor.gone'] })).toBeNull();
    const layout = withEnabledOptionalBlocks([{ id: 'clock', type: 'clock' }], config);
    expect(layout.map((item) => item.type)).toEqual(['clock', 'waste']);
  });
});

describe('media section', () => {
  it('stays opt-in and hides itself live while no player is active', () => {
    const hass = makeHass({ entities: [{ entity_id: 'media_player.tv' }, { entity_id: 'media_player.radio' }] });
    Registry.initialize(hass, {});
    expect(createMediaSection(hass, false)).toBeNull();
    const section = createMediaSection(hass, true);
    const players = section?.cards?.filter((card) => card.type === 'media-control') ?? [];
    expect(players).toHaveLength(2);
    expect(players[0].visibility?.[0]).toMatchObject({ condition: 'state', entity: 'media_player.tv' });
    expect(section?.visibility?.[0]).toMatchObject({ condition: 'or' });
  });

  it('uses a plain state condition for a single player', () => {
    const hass = makeHass({ entities: [{ entity_id: 'media_player.tv' }] });
    Registry.initialize(hass, {});
    expect(createMediaSection(hass, true)?.visibility?.[0]).toMatchObject({
      condition: 'state',
      entity: 'media_player.tv',
    });
  });
});

describe('timers section', () => {
  it('stays opt-in and shows timers only while active or paused', () => {
    const hass = makeHass({ entities: [{ entity_id: 'timer.oven' }, { entity_id: 'timer.laundry' }] });
    Registry.initialize(hass, {});
    expect(createTimersSection(hass, false)).toBeNull();
    const section = createTimersSection(hass, true);
    const tiles = section?.cards?.filter((card) => card.type === 'tile') ?? [];
    expect(tiles.map((card) => card.entity)).toEqual(['timer.oven', 'timer.laundry']);
    expect(tiles[0].visibility?.[0]).toEqual({ condition: 'state', entity: 'timer.oven', state: ['active', 'paused'] });
    expect(section?.visibility?.[0]).toMatchObject({ condition: 'or' });
    expect(createTimersSection(hass, true, true)?.cards?.some((card) => card.type === 'heading')).toBe(false);
  });

  it('is absent without timers', () => {
    const hass = makeHass({ entities: [{ entity_id: 'light.lamp' }] });
    Registry.initialize(hass, {});
    expect(createTimersSection(hass, true)).toBeNull();
  });
});

describe('activity section', () => {
  const sensor = (id: string, deviceClass: string, extra: Record<string, unknown> = {}) => ({
    entity_id: id,
    attributes: { device_class: deviceClass },
    ...extra,
  });

  it('needs the logbook integration and opt-in', () => {
    const entities = [sensor('binary_sensor.motion', 'motion')];
    const withoutLogbook = makeHass({ entities });
    Registry.initialize(withoutLogbook, {});
    expect(createActivitySection(withoutLogbook, true)).toBeNull();

    const hass = makeHass({ entities, components: ['logbook'] });
    Registry.resetForTesting();
    Registry.initialize(hass, {});
    expect(createActivitySection(hass, false)).toBeNull();
    expect(createActivitySection(hass, true)?.cards?.some((card) => card.type === 'logbook')).toBe(true);
  });

  it('only logs relevant device classes and respects the no_seclog label', () => {
    const hass = makeHass({
      components: ['logbook'],
      entities: [
        sensor('binary_sensor.motion', 'motion'),
        sensor('binary_sensor.smoke', 'smoke'),
        sensor('binary_sensor.private_door', 'door', { labels: ['no_seclog'] }),
        { entity_id: 'lock.front' },
      ],
    });
    Registry.initialize(hass, {});
    const logbook = createActivitySection(hass, true)?.cards?.find((card) => card.type === 'logbook');
    expect([...(logbook?.entities as string[])].sort()).toEqual(['binary_sensor.motion', 'lock.front']);
  });

  it('bounds the logbook subscription', () => {
    const entities = Array.from({ length: MAX_ACTIVITY_ENTITIES + 20 }, (_, index) =>
      sensor(`binary_sensor.door_${index}`, 'door')
    );
    const hass = makeHass({ components: ['logbook'], entities });
    Registry.initialize(hass, {});
    const logbook = createActivitySection(hass, true)?.cards?.find((card) => card.type === 'logbook');
    expect(logbook?.entities).toHaveLength(MAX_ACTIVITY_ENTITIES);
  });
});

describe('optional layout blocks', () => {
  it('appends enabled late blocks once and never re-adds placed ones', () => {
    const items = [{ id: 'clock', type: 'clock' as const }];
    expect(withEnabledOptionalBlocks(items, {})).toBe(items);
    const config = { quick_action_entities: ['scene.a'], show_media_section: true };
    const result = withEnabledOptionalBlocks(items, config);
    expect(result.map((item) => item.type)).toEqual(['clock', 'quick_actions', 'media']);
    expect(withEnabledOptionalBlocks(result, config)).toBe(result);
  });

  it('adds the house status to a layout without the clock, so that it can be moved', () => {
    const items = [{ id: 'waste', type: 'waste' as const }];
    const config = { show_house_status: true, show_alerts_section: true, weather_start_layout_items: items };
    const result = withEnabledOptionalBlocks(items, config);
    expect(result.map((item) => item.type)).toEqual(['alerts', 'clock', 'waste']);
    expect(withEnabledOptionalBlocks(result, config)).toBe(result);
  });
});

describe('windows summary card', () => {
  it('adds the maintenance tile on request and links it only to an existing view', () => {
    const tile = (config: Simon42StrategyConfig) =>
      createSummaryCards(config).find((card) => card.summary_type === 'maintenance');
    expect(tile({})).toBeUndefined();
    expect(tile({ show_maintenance_tile: true, show_maintenance_view: true })?.navigation_path).toBe('maintenance');
    expect(tile({ show_maintenance_tile: true, show_maintenance_view: false })?.navigation_path).toBe('');
  });

  it('shows the phone battery of a person only while it is low', () => {
    const hass = makeHass({
      devices: [{ id: 'phone' }],
      entities: [
        { entity_id: 'person.a', state: 'home', attributes: { source: 'device_tracker.phone' } },
        { entity_id: 'device_tracker.phone', device_id: 'phone', state: 'home' },
        {
          entity_id: 'sensor.phone_battery',
          device_id: 'phone',
          state: '80',
          attributes: { device_class: 'battery', unit_of_measurement: '%' },
        },
      ],
    });
    Registry.initialize(hass, {});
    const battery = createPersonsSection(hass, true, false, 25)?.cards?.find(
      (card) => card.entity === 'sensor.phone_battery'
    );
    expect(battery?.visibility).toEqual([{ condition: 'numeric_state', entity: 'sensor.phone_battery', below: 25 }]);
  });

  it('is opt-in, informational without the security view and linked with it', () => {
    expect(createSummaryCards({}).some((card) => card.summary_type === 'windows')).toBe(false);
    // The security tile already names open windows.
    expect(createSummaryCards({ show_windows_summary: true }).some((card) => card.summary_type === 'windows')).toBe(
      false
    );
    const withView = createSummaryCards({
      show_windows_summary: true,
      show_security_summary: false,
      show_security_view: true,
    }).find((card) => card.summary_type === 'windows');
    expect(withView?.navigation_path).toBe('security');
    const withoutView = createSummaryCards({ show_windows_summary: true, show_security_summary: false }).find(
      (card) => card.summary_type === 'windows'
    );
    expect(withoutView?.navigation_path).toBe('');
  });
});
