// ====================================================================
// Status tiles — selection and order
// ====================================================================
// Used by the house status and the summaries block. The order holds the
// keys below and the ids of the extra entities.
// ====================================================================

import type { Simon42StrategyConfig, StatusTileKey } from '../types/strategy';

export interface StatusTileMeta {
  readonly key: StatusTileKey;
  readonly icon: string;
  readonly flag:
    | 'show_alarm_tile'
    | 'show_lock_tiles'
    | 'show_security_summary'
    | 'show_light_summary'
    | 'show_covers_summary'
    | 'show_battery_summary'
    | 'show_climate_summary'
    | 'show_windows_summary'
    | 'show_maintenance_tile';
  readonly defaultOn: boolean;
  /** Only part of the house status; the summaries block never shows it. */
  readonly houseStatusOnly?: boolean;
}

/** Default order of the house status. */
export const STATUS_TILES: readonly StatusTileMeta[] = [
  { key: 'alarm', icon: 'mdi:shield-home', flag: 'show_alarm_tile', defaultOn: true, houseStatusOnly: true },
  { key: 'locks', icon: 'mdi:lock', flag: 'show_lock_tiles', defaultOn: true, houseStatusOnly: true },
  { key: 'security', icon: 'mdi:security', flag: 'show_security_summary', defaultOn: true },
  { key: 'lights', icon: 'mdi:lamps', flag: 'show_light_summary', defaultOn: true },
  { key: 'covers', icon: 'mdi:blinds-horizontal', flag: 'show_covers_summary', defaultOn: true },
  { key: 'batteries', icon: 'mdi:battery', flag: 'show_battery_summary', defaultOn: true },
  { key: 'climate', icon: 'mdi:thermostat', flag: 'show_climate_summary', defaultOn: false },
  { key: 'windows', icon: 'mdi:window-closed-variant', flag: 'show_windows_summary', defaultOn: false },
  { key: 'maintenance', icon: 'mdi:wrench-check', flag: 'show_maintenance_tile', defaultOn: false },
];

type StatusTileConfig = Pick<Simon42StrategyConfig, 'status_tile_order' | 'status_tile_entities'>;

/** Every tile in display order; keys missing from a saved order keep their default place at the end. */
export function getStatusTileOrder(config: StatusTileConfig): string[] {
  const known = [...STATUS_TILES.map(({ key }) => key as string), ...new Set(config.status_tile_entities)];
  const saved = [...new Set(config.status_tile_order)].filter((key) => known.includes(key));
  return [...saved, ...known.filter((key) => !saved.includes(key))];
}

/** Sorts cards by the saved order; without one they stay as they are. */
export function sortByStatusTileOrder<T>(items: T[], keyOf: (item: T) => string, config: StatusTileConfig): T[] {
  if (!config.status_tile_order?.length) return items;
  const order = getStatusTileOrder(config);
  return [...items].sort((a, b) => order.indexOf(keyOf(a)) - order.indexOf(keyOf(b)));
}
