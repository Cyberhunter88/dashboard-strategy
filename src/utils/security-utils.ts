// ====================================================================
// SECURITY UTILS — Classification shared by the security view and summary
// ====================================================================

import type { HomeAssistant } from '../types/homeassistant';
import type { Simon42StrategyConfig } from '../types/strategy';
import { Registry } from '../Registry';
import { SECURITY_EXCLUDED_PLATFORMS } from './entity-filter';

/** Category buckets of the security view. Order = render order. */
export interface SecurityEntities {
  locks: string[];
  doors: string[]; // cover.door + cover.gate (security: open/closed)
  motorizedWindows: string[]; // cover.window (electric Velux etc.)
  garages: string[];
  windows: string[]; // binary_sensor.door/window/opening (contact sensors)
  smokeGas: string[];
  waterLeak: string[];
  /** binary_sensor safety/tamper/lock — e.g. Versatile Thermostat's
   *  per-room "Sicherheitsstatus" (device_class safety). Matches the
   *  filter set of HA's security panel. */
  safety: string[];
}

export function resolveAreaId(entityId: string): string | null {
  const entry = Registry.getEntity(entityId);
  if (!entry) return null;
  if (entry.area_id) return entry.area_id;
  if (entry.device_id) return Registry.getDeviceAreaId(entry.device_id);
  return null;
}

function securityHiddenAreas(dashboardConfig: Simon42StrategyConfig): Set<string> {
  if (dashboardConfig.hide_hidden_areas_in_security !== true) return new Set();
  return new Set(dashboardConfig.areas_display?.hidden || []);
}

/** Security entities by category; the single source for the view and its summary. */
export function collectSecurityEntities(hass: HomeAssistant, dashboardConfig: Simon42StrategyConfig): SecurityEntities {
  const hiddenAreas = securityHiddenAreas(dashboardConfig);
  const result: SecurityEntities = {
    locks: [],
    doors: [],
    motorizedWindows: [],
    garages: [],
    windows: [],
    smokeGas: [],
    waterLeak: [],
    safety: [],
  };

  for (const id of [
    ...Registry.getVisibleEntityIdsForDomain('lock'),
    ...Registry.getVisibleEntityIdsForDomain('cover'),
    ...Registry.getVisibleEntityIdsForDomain('binary_sensor'),
  ]) {
    if (!hass.states[id]) continue;
    const areaId = resolveAreaId(id);
    if (areaId && hiddenAreas.has(areaId)) continue;

    const state = hass.states[id];
    const deviceClass = state.attributes?.device_class;

    if (id.startsWith('lock.')) {
      result.locks.push(id);
    } else if (id.startsWith('cover.')) {
      if (deviceClass === 'garage') result.garages.push(id);
      else if (deviceClass === 'window') result.motorizedWindows.push(id);
      else if (deviceClass === 'door' || deviceClass === 'gate') result.doors.push(id);
    } else if (id.startsWith('binary_sensor.')) {
      const entry = Registry.getEntity(id);
      if (entry?.platform && SECURITY_EXCLUDED_PLATFORMS.has(entry.platform)) continue;
      // Drop relay-style devices that incidentally expose an opening
      // binary_sensor (e.g. SONOFF ZBMINIR2/L2 — they're switches whose
      // "opening" state mirrors the relay, not a real door/window contact).
      // Heuristic: if the same parent device also exposes a switch.*
      // entity, the binary_sensor is the relay-state indicator.
      if (deviceClass === 'opening' && entry?.device_id) {
        const siblings = Registry.getEntityIdsForDevice(entry.device_id);
        if (siblings.some((sid) => sid.startsWith('switch.'))) continue;
      }
      if (deviceClass && ['door', 'window', 'garage_door', 'opening'].includes(deviceClass)) result.windows.push(id);
      else if (deviceClass && ['smoke', 'gas', 'heat', 'carbon_monoxide'].includes(deviceClass))
        result.smokeGas.push(id);
      else if (deviceClass === 'moisture') result.waterLeak.push(id);
      else if (deviceClass && ['safety', 'tamper', 'lock'].includes(deviceClass)) result.safety.push(id);
    }
  }
  return result;
}

export type SecurityCategoryKey = keyof SecurityEntities;

const LOCK_ACTIVE_STATES = ['unlocked', 'unlocking', 'open', 'opening', 'jammed'];
const COVER_ACTIVE_STATES = ['open', 'opening', 'closing'];
const SENSOR_ACTIVE_STATES = ['on'];

/** States that need attention; everything else counts as secure. */
export const SECURITY_ACTIVE_STATES: Readonly<Record<SecurityCategoryKey, readonly string[]>> = {
  locks: LOCK_ACTIVE_STATES,
  doors: COVER_ACTIVE_STATES,
  motorizedWindows: COVER_ACTIVE_STATES,
  garages: COVER_ACTIVE_STATES,
  windows: SENSOR_ACTIVE_STATES,
  smokeGas: SENSOR_ACTIVE_STATES,
  waterLeak: SENSOR_ACTIVE_STATES,
  safety: SENSOR_ACTIVE_STATES,
};

/** Whether an entity from `collectSecurityEntities()` needs attention. */
export function isSecurityStateActive(entityId: string, state: string | undefined): boolean {
  if (state === undefined) return false;
  if (entityId.startsWith('lock.')) return LOCK_ACTIVE_STATES.includes(state);
  if (entityId.startsWith('cover.')) return COVER_ACTIVE_STATES.includes(state);
  return SENSOR_ACTIVE_STATES.includes(state);
}
