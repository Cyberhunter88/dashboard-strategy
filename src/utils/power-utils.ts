import type { HomeAssistant } from '../types/homeassistant';

/** Never a wall of tiles: the ranking only helps while it stays short. */
export const MAX_TOP_CONSUMERS = 8;

const POWER_UNIT_FACTORS: Readonly<Record<string, number>> = { W: 1, kW: 1000, MW: 1_000_000, mW: 0.001 };

function powerUnitFactor(hass: HomeAssistant, entityId: string): number | undefined {
  const attributes = hass.states[entityId]?.attributes;
  if (attributes?.device_class !== 'power') return undefined;
  return POWER_UNIT_FACTORS[String(attributes.unit_of_measurement ?? '')];
}

/** Whether the entity can report a comparable power draw, regardless of its current state. */
export function isPowerSensor(hass: HomeAssistant, entityId: string): boolean {
  return powerUnitFactor(hass, entityId) !== undefined;
}

/** Current power draw in watts, or null when the state is not a usable power reading. */
export function powerInWatts(hass: HomeAssistant, entityId: string): number | null {
  const factor = powerUnitFactor(hass, entityId);
  const value = Number.parseFloat(hass.states[entityId]?.state ?? '');
  return factor === undefined || Number.isNaN(value) ? null : value * factor;
}

/** Entities that currently draw power, highest first. */
export function rankTopConsumers(hass: HomeAssistant, entityIds: readonly string[]): string[] {
  return entityIds
    .map((entityId) => ({ entityId, watts: powerInWatts(hass, entityId) ?? 0 }))
    .filter(({ watts }) => watts > 0)
    .sort((a, b) => b.watts - a.watts || a.entityId.localeCompare(b.entityId))
    .slice(0, MAX_TOP_CONSUMERS)
    .map(({ entityId }) => entityId);
}
