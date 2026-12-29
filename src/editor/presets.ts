// ====================================================================
// Editor presets — a starting point for a new dashboard
// ====================================================================
// Offered only while the configuration is empty or still equals a preset,
// so a preset never overwrites choices the user made.
// ====================================================================

import type { Simon42StrategyConfig } from '../types/strategy';

export type PresetKey = 'simple' | 'full';

export const PRESETS: Readonly<Record<PresetKey, Simon42StrategyConfig>> = {
  simple: { show_house_status: true, show_alerts_section: true },
  full: {
    show_house_status: true,
    show_alerts_section: true,
    show_climate_summary: true,
    show_windows_summary: true,
    show_maintenance_tile: true,
    show_agenda_section: true,
    show_todos_section: true,
    show_waste_section: true,
    show_media_section: true,
    show_timers_section: true,
    show_vacuums_section: true,
    show_plants_section: true,
    show_energy_view: true,
    show_locks_in_rooms: true,
    show_helpers_section_in_rooms: true,
    show_sensors_section_in_rooms: true,
    show_switches_section_in_rooms: true,
    show_vacuums_section_in_rooms: true,
    show_window_contacts_in_rooms: true,
    show_door_contacts_in_rooms: true,
  },
};

function optionsOf(config: Simon42StrategyConfig): [string, unknown][] {
  return Object.entries(config).filter(([key, value]) => key !== 'type' && value !== undefined);
}

/** `null` once the configuration holds anything a preset did not set. */
export function matchPreset(config: Simon42StrategyConfig): PresetKey | 'none' | null {
  const options = optionsOf(config);
  if (options.length === 0) return 'none';
  const matches = (key: PresetKey) => {
    const preset = new Map(optionsOf(PRESETS[key]));
    return preset.size === options.length && options.every(([name, value]) => preset.get(name) === value);
  };
  return (['simple', 'full'] as const).find(matches) ?? null;
}

/** Replaces the options of another preset; anything but options (the type) stays. */
export function applyPreset(config: Simon42StrategyConfig, key: PresetKey | 'none'): Simon42StrategyConfig {
  if (matchPreset(config) === null) return config;
  const kept = Object.fromEntries(Object.entries(config).filter(([name]) => name === 'type'));
  return { ...kept, ...(key === 'none' ? {} : PRESETS[key]) };
}
