// ====================================================================
// ROOM VIEW — Header badges
// ====================================================================

import type { HomeAssistant } from '../../types/homeassistant';
import type { LovelaceBadgeConfig } from '../../types/lovelace';
import type { AreaRegistryEntry, EntityRegistryEntry } from '../../types/registries';
import type { GroupOptions, SensorEntities, Simon42StrategyConfig } from '../../types/strategy';
import { Registry } from '../../Registry';
import {
  BADGE_COLOR_MAP,
  buildRoomBadges,
  classifyBadgeSensor,
  criticalBatteryVisibility,
  isDefaultShowName,
  resolveAreaPrimarySensor,
  selectBadgeEntitiesOfType,
  type BadgeCandidate,
} from '../../utils/badge-utils';
import { haVersionAtLeast } from '../../utils/ha-version';

const ALERT_BADGE_KEYS = new Set(['smoke', 'gas']);

/**
 * Sort sensors into badge buckets with the classifier shared with the editor.
 * Temperature and humidity are never auto-detected (see the area settings below).
 */
function collectBadgeSensors(
  hass: HomeAssistant,
  visibleEntities: EntityRegistryEntry[],
  usedByUps: ReadonlySet<string>
): SensorEntities {
  const sensorEntities: SensorEntities = {
    temperature: [],
    humidity: [],
    pm25: [],
    pm10: [],
    co2: [],
    voc: [],
    radon: [],
    motion: [],
    occupancy: [],
    illuminance: [],
    absolute_humidity: [],
    battery: [],
    window: [],
    door: [],
    garage_door: [],
    smoke: [],
    gas: [],
  };
  for (const { entity_id: entityId } of visibleEntities) {
    if (usedByUps.has(entityId)) continue;
    const state = hass.states[entityId];
    if (!state) continue;
    const type = classifyBadgeSensor(
      entityId.split('.')[0],
      state.attributes?.device_class as string | undefined,
      state.attributes?.unit_of_measurement as string | undefined,
      entityId
    );
    if (type) sensorEntities[type].push(entityId);
  }
  return sensorEntities;
}

export function createRoomHeaderBadges(
  hass: HomeAssistant,
  area: AreaRegistryEntry,
  config: Simon42StrategyConfig,
  groupsOptions: Record<string, GroupOptions>,
  visibleEntities: EntityRegistryEntry[],
  usedByUps: ReadonlySet<string>
): LovelaceBadgeConfig[] {
  const sensorEntities = collectBadgeSensors(hass, visibleEntities, usedByUps);

  // Primary temp/humidity from the HA area settings. no_dboard is strict;
  // when the assigned sensor cannot be shown, a visible room sensor of the
  // same kind replaces it. See resolveAreaPrimarySensor().
  const primaryTemp = resolveAreaPrimarySensor(area, 'temperature', hass, visibleEntities);
  const primaryHumidity = resolveAreaPrimarySensor(area, 'humidity', hass, visibleEntities);

  // Build auto-detected badge candidates
  const badgeOpts = groupsOptions.badges;

  const candidates: BadgeCandidate[] = [];

  // Auto-detected sensors (first match per type, except window/door/garage door which show all)
  // Colors from shared BADGE_COLOR_MAP, show_name from shared isDefaultShowName()
  // Smoke and gas detectors use the native alert badge (HA 2026.11+), which
  // lights up and pulses while the detector reports "on".
  const alertBadges = haVersionAtLeast(hass, 2026, 11);
  const addCandidate = (entityId: string, colorKey: string, dcOverride?: string) => {
    const dc = dcOverride || (hass.states[entityId]?.attributes?.device_class as string | undefined);
    const alert = alertBadges && ALERT_BADGE_KEYS.has(colorKey) && entityId.startsWith('binary_sensor.');
    candidates.push({
      entity: entityId,
      color: BADGE_COLOR_MAP[colorKey] || 'grey',
      ...(isDefaultShowName(dc) ? { showName: true } : {}),
      ...(alert ? { alert: true } : {}),
    });
  };

  // Single-match sensor types; motion and occupancy keep one badge per device
  // so rooms spanning several floors (e.g. a stairwell hallway) show every
  // physical sensor, while multi-entity devices such as cameras stay at one.
  const perDevice = (entityId: string) => Registry.getEntity(entityId)?.device_id;
  const singleTypes: Array<[string[], string, boolean?]> = [
    [sensorEntities.pm25, 'pm25'],
    [sensorEntities.pm10, 'pm10'],
    [sensorEntities.co2, 'carbon_dioxide'],
    [sensorEntities.voc, 'volatile_organic_compounds'],
    [sensorEntities.radon, 'radon'],
    [sensorEntities.illuminance, 'illuminance'],
    [sensorEntities.motion, 'motion', true],
    [sensorEntities.occupancy, 'occupancy', true],
    [sensorEntities.absolute_humidity, 'moisture'],
    [sensorEntities.smoke, 'smoke'],
    [sensorEntities.gas, 'gas'],
  ];
  const hiddenBadgeSet = new Set<string>(badgeOpts?.hidden || []);
  for (const [entities, colorKey, oncePerDevice] of singleTypes) {
    for (const entityId of selectBadgeEntitiesOfType(entities, hiddenBadgeSet, oncePerDevice ? perDevice : undefined)) {
      addCandidate(entityId, colorKey);
    }
  }

  // Every battery gets a badge that shows live while its level is critical.
  for (const entity of sensorEntities.battery) {
    candidates.push({
      entity,
      color: BADGE_COLOR_MAP.battery,
      visibility: criticalBatteryVisibility(entity, config.battery_critical_threshold),
    });
  }

  if (config.show_window_contacts_in_rooms === true) {
    for (const id of sensorEntities.window) addCandidate(id, 'window', 'window');
  }
  if (config.show_door_contacts_in_rooms === true) {
    for (const id of sensorEntities.door) addCandidate(id, 'door', 'door');
  }
  if (config.show_garage_door_contacts_in_rooms === true) {
    for (const id of sensorEntities.garage_door) addCandidate(id, 'garage_door', 'garage_door');
  }

  return buildRoomBadges(
    [
      { entity: primaryTemp, color: 'red' },
      { entity: primaryHumidity, color: 'indigo' },
    ],
    candidates,
    badgeOpts,
    hass
  );
}
