// ====================================================================
// ROOM VIEW — Automatic sections, one builder per stack
// ====================================================================

import type { HomeAssistant } from '../../types/homeassistant';
import type { LovelaceCardConfig, LovelaceSectionConfig } from '../../types/lovelace';
import type { StackKey } from '../../types/strategy';
import { Registry } from '../../Registry';
import type { UpsEntityGroup } from '../../utils/area-entity-utils';
import { ROOM_ENERGY_SENSOR_CLASSES } from '../../utils/badge-utils';
import { buildCoverControlBadges } from '../../utils/cover-controls';
import { localize } from '../../utils/localize';
import { sortLights, stripAreaName } from '../../utils/name-utils';
import { buildAdaptiveTileCardConfig, buildClimateTileCardConfig } from '../../utils/tile-card-utils';
import { createCamerasSection } from './room-camera-section';
import { roomSection, roomTiles, type RoomContext } from './room-context';

type RoomStack = readonly [StackKey, LovelaceSectionConfig | null];

function upsSensorRole(entityId: string, hass: HomeAssistant): number {
  const deviceClass = hass.states[entityId]?.attributes?.device_class as string | undefined;
  if (deviceClass === 'duration' || /runtime|time_left|load_runtime/.test(entityId)) return 1;
  if (deviceClass === 'power' || deviceClass === 'apparent_power' || /(^|[._])load([._]|$)/.test(entityId)) return 2;
  if (deviceClass === 'voltage' || /voltage|input/.test(entityId)) return 3;
  if (/status|state/.test(entityId)) return 4;
  return 5;
}

function createUpsSection({ hass, config, groupsOptions }: RoomContext, ups: UpsEntityGroup): RoomStack {
  const hidden = new Set<string>(groupsOptions.ups?.hidden || []);
  if (hidden.has(ups.batteryId)) return ['ups', null];
  const device = Registry.getDevice(ups.deviceId);
  const sensors = [...ups.sensorIds]
    .sort((a, b) => upsSensorRole(a, hass) - upsSensorRole(b, hass) || a.localeCompare(b))
    .filter((entityId) => !hidden.has(entityId));
  const gauge: LovelaceCardConfig = {
    type: 'gauge',
    entity: ups.batteryId,
    name: localize('ups.battery'),
    min: 0,
    max: 100,
    needle: false,
    severity: { red: 0, yellow: config.battery_critical_threshold ?? 20, green: config.battery_low_threshold ?? 50 },
  };
  return [
    'ups',
    roomSection(device?.name_by_user ?? device?.name ?? 'UPS', 'mdi:power-plug-battery', [
      gauge,
      ...sensors.map((entityId) => buildAdaptiveTileCardConfig(hass, entityId, { vertical: false })),
    ]),
  ];
}

function createEnergySection(room: RoomContext): LovelaceSectionConfig | null {
  if (room.config.show_energy_in_rooms === false) return null;
  const order = (entityId: string): number =>
    ROOM_ENERGY_SENSOR_CLASSES.indexOf(
      room.hass.states[entityId]?.attributes?.device_class as (typeof ROOM_ENERGY_SENSOR_CLASSES)[number]
    );
  const entityIds = [...room.entities.energy].sort((a, b) => order(a) - order(b) || a.localeCompare(b));
  return roomSection(
    localize('sections.energy'),
    'mdi:lightning-bolt',
    roomTiles(room, entityIds, { state_content: 'state', tap_action: { action: 'more-info' } })
  );
}

function createLightsSection({
  hass,
  area,
  config,
  groupsOptions,
  entities,
}: RoomContext): LovelaceSectionConfig | null {
  if (entities.lights.length === 0) return null;
  const hasOrder = (groupsOptions.lights?.order?.length ?? 0) > 0;
  if (!hasOrder) {
    entities.lights.sort((a, b) =>
      sortLights(a, b, hass, config.lights_sort_by, (entityId) => stripAreaName(entityId, area, hass))
    );
  }
  return {
    type: 'grid',
    cards: [
      {
        type: 'custom:dashboard-strategy-lights-group-card',
        entities: entities.lights,
        config,
        group_type: 'all',
        heading_label: localize('room.lighting'),
        heading_icon: 'mdi:lightbulb',
        area,
        default_expanded: true,
        ...(hasOrder ? { keep_order: true } : {}),
        nested_groups: config.nested_light_groups === true,
      },
    ],
  };
}

function createClimateSection(room: RoomContext): LovelaceSectionConfig | null {
  const { hass, area, config, entities } = room;
  return roomSection(localize('room.climate'), 'mdi:thermostat', [
    ...entities.climate.map((entityId) =>
      buildClimateTileCardConfig(hass, entityId, config, {
        name: stripAreaName(entityId, area, hass),
        vertical: false,
        state_content: ['hvac_action', 'current_temperature'],
        extendedControls: config.extended_tile_controls === true,
      })
    ),
    ...roomTiles(room, entities.fan, { state_content: 'last_changed' }),
  ]);
}

function createCoversSection(room: RoomContext): LovelaceSectionConfig | null {
  const covers = [...room.entities.covers, ...room.entities.covers_curtain];
  const section = roomSection(
    localize('room.covers'),
    'mdi:window-shutter',
    roomTiles(room, covers, { state_content: ['current_position', 'last_changed'] })
  );
  // Conservative fork default: opt-in, unlike upstream's opt-out default.
  if (section?.cards && room.config.show_cover_controls_in_rooms === true) {
    const controls = buildCoverControlBadges(covers, room.hass);
    if (controls.length > 0) section.cards[0].badges = controls;
  }
  return section;
}

function createScenesSection(room: RoomContext): LovelaceSectionConfig | null {
  const { scenes, automations, scripts } = room.entities;
  return roomSection(localize('room.scenes_automations'), 'mdi:script-text-play', [
    ...roomTiles(room, [...scenes, ...automations], { state_content: 'last_changed' }),
    ...roomTiles(room, scripts),
  ]);
}

/**
 * Motion, presence, leak, smoke and similar binary sensors as tiles.
 * Badges are unaffected; doors and windows keep their own badge options.
 */
function createSensorsSection(room: RoomContext): LovelaceSectionConfig | null {
  if (room.config.show_sensors_section_in_rooms !== true) return null;
  const changedAt = (entityId: string): number => new Date(room.hass.states[entityId]?.last_changed ?? 0).getTime();
  const entityIds = [...room.entities.binary_sensors].sort((a, b) => changedAt(b) - changedAt(a));
  return roomSection(
    localize('room.sensors'),
    'mdi:motion-sensor',
    roomTiles(room, entityIds, { state_content: ['state', 'last_changed'] })
  );
}

/**
 * Vacuums and switches stay under Misc by default. The opt-ins keep existing
 * dashboards unchanged while allowing dedicated room blocks.
 */
function createMiscStacks(room: RoomContext): RoomStack[] {
  const { hass, config, entities } = room;
  const vacuums = roomTiles(room, entities.vacuum, { state_content: 'last_changed' });
  const switches = roomTiles(room, entities.switches, { state_content: 'last_changed' });
  const ownVacuums = config.show_vacuums_section_in_rooms === true;
  const ownSwitches = config.show_switches_section_in_rooms === true;

  const misc: LovelaceCardConfig[] = [
    ...(ownVacuums ? [] : vacuums),
    ...(ownSwitches ? [] : switches),
    ...roomTiles(room, entities.humidifier, {
      preferFeaturePosition: 'inline',
      state_content: ['action', 'current_humidity'],
    }),
    ...roomTiles(room, entities.valve, { preferFeaturePosition: 'inline', state_content: 'last_changed' }),
    ...roomTiles(room, entities.water_heater, { state_content: ['current_operation', 'current_temperature'] }),
  ];
  misc.sort((a, b) => {
    const stateA = hass.states[a.entity];
    const stateB = hass.states[b.entity];
    if (!stateA || !stateB) return 0;
    return new Date(stateB.last_changed).getTime() - new Date(stateA.last_changed).getTime();
  });

  return [
    ['misc', ownVacuums ? roomSection(localize('room.vacuums'), 'mdi:robot-vacuum', vacuums) : null],
    ['switches', ownSwitches ? roomSection(localize('room.switches'), 'mdi:toggle-switch', switches) : null],
    ['misc', roomSection(localize('room.misc'), 'mdi:light-switch', misc)],
  ];
}

function createRoomPinsSection({ hass, area, config }: RoomContext): LovelaceSectionConfig | null {
  const pins = (config.room_pin_entities || []).filter((entityId) => {
    const entity = Registry.getEntity(entityId);
    if (!entity) return false;
    if (entity.area_id === area.area_id) return true;
    // Parent-aware device area, consistent with the Registry area index.
    return !!entity.device_id && Registry.getDeviceAreaId(entity.device_id) === area.area_id;
  });
  const stateContent: string[] = [];
  if (config.room_pins_show_state === true) stateContent.push('state');
  if (config.room_pins_hide_last_changed !== true) stateContent.push('last_changed');
  return roomSection(
    localize('room.room_pins'),
    'mdi:pin',
    pins.map((entityId) =>
      buildClimateTileCardConfig(hass, entityId, config, {
        name: stripAreaName(entityId, area, hass),
        vertical: false,
        ...(stateContent.length > 0 ? { state_content: stateContent } : {}),
      })
    )
  );
}

/** All automatic sections grouped by stack, so the view can emit them in the configured order. */
export function createRoomStacks(
  room: RoomContext,
  upsGroups: readonly UpsEntityGroup[]
): Map<StackKey, LovelaceSectionConfig[]> {
  const { entities, config } = room;
  const all: RoomStack[] = [
    ...upsGroups.map((ups) => createUpsSection(room, ups)),
    ['energy', createEnergySection(room)],
    ['cameras', createCamerasSection(room)],
    ['lights', createLightsSection(room)],
    [
      'locks',
      roomSection(
        localize('room.locks'),
        'mdi:lock',
        roomTiles(room, entities.locks, { state_content: 'last_changed' })
      ),
    ],
    ['climate', createClimateSection(room)],
    ['covers', createCoversSection(room)],
    [
      'covers_window',
      roomSection(
        localize('room.windows'),
        'mdi:window-open-variant',
        roomTiles(room, entities.covers_window, { state_content: ['current_position', 'last_changed'] })
      ),
    ],
    [
      'media',
      roomSection(
        localize('room.media'),
        'mdi:speaker',
        roomTiles(room, entities.media_player, { state_content: ['media_title', 'media_artist'] })
      ),
    ],
    ['scenes', createScenesSection(room)],
    // Helpers and user-facing controls (input_*, timer, counter, select, number,
    // button, siren, remote) are opt-in so existing rooms stay unchanged.
    [
      'helpers',
      config.show_helpers_section_in_rooms === true
        ? roomSection(localize('room.helpers'), 'mdi:tune-variant', roomTiles(room, entities.helpers))
        : null,
    ],
    ['sensors', createSensorsSection(room)],
    ...createMiscStacks(room),
    ['room_pins', createRoomPinsSection(room)],
  ];

  const stacks = new Map<StackKey, LovelaceSectionConfig[]>();
  for (const [key, section] of all) {
    if (!section) continue;
    const sections = stacks.get(key);
    if (sections) sections.push(section);
    else stacks.set(key, [section]);
  }
  return stacks;
}
