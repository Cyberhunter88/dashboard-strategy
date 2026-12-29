// ====================================================================
// SUMMARY CARD — Counted entities per summary type
// ====================================================================

import type { HomeAssistant } from '../../types/homeassistant';
import type { SummaryType } from '../../types/strategy';
import { Registry } from '../../Registry';
import { isEntityCurrentlyAvailable } from '../../utils/availability-utils';
import { getBatteryStatus } from '../../utils/battery-utils';
import { getReportedClimateActivity } from '../../utils/climate-state-utils';
import { countOpenCoverEntities } from '../../utils/cover-state-utils';
import { getBatteryEntities, SECURITY_EXCLUDED_PLATFORMS } from '../../utils/entity-filter';
import { countListedMaintenanceItems, type MaintenanceScan } from '../../utils/maintenance-utils';
import { collectSecurityEntities, isSecurityStateActive } from '../../utils/security-utils';
import { countActiveClimateEntities } from '../../utils/summary-view-utils';

export interface SummaryCardConfig {
  summary_type: SummaryType;
  hide_mobile_app_batteries?: boolean;
  hide_battery_notes_entities?: boolean;
  battery_critical_threshold?: number;
  unavailable_batteries_bucket?: 'critical' | 'good';
  hide_unavailable_entities?: boolean;
  compact?: boolean;
  slim?: boolean;
  alignment?: 'start' | 'center';
  /** Entities with their own tile next to the security tile, which then leaves them out. */
  listed_entities?: string[];
  /** Overrides the default target view; an empty string disables navigation. */
  navigation_path?: string;
}

const COVER_DEVICE_CLASSES = new Set(['awning', 'blind', 'curtain', 'shade', 'shutter', 'window']);

/** Domains whose state metadata decides which entities a summary counts. */
export const SUMMARY_CANDIDATE_DOMAINS: Record<SummaryType, readonly string[]> = {
  lights: ['light'],
  covers: ['cover'],
  security: ['lock', 'cover', 'binary_sensor'],
  batteries: ['sensor', 'binary_sensor'],
  climate: ['climate'],
  windows: ['binary_sensor', 'cover'],
  // Registry changes alone decide what the maintenance scan contains.
  maintenance: [],
};

function isEntityRelevant(entityId: string): boolean {
  return !Registry.isEntityExcludedWithStateCategory(entityId);
}

/** Entities a summary may count, regardless of their current state. */
export function collectSummaryEntities(
  hass: HomeAssistant,
  config: SummaryCardConfig,
  scan: MaintenanceScan | undefined
): string[] {
  switch (config.summary_type) {
    case 'lights':
      return Registry.getVisibleEntityIdsForDomain('light').filter((id) => hass.states[id] && isEntityRelevant(id));

    case 'covers':
      return Registry.getVisibleEntityIdsForDomain('cover').filter((id) => {
        const state = hass.states[id];
        if (!state) return false;
        if (!isEntityRelevant(id)) return false;
        const coverDeviceClass = state.attributes?.device_class;
        if (coverDeviceClass && !COVER_DEVICE_CLASSES.has(coverDeviceClass)) return false;
        return true;
      });

    case 'security':
      // Same entities as the security view, including its hidden-area option.
      return Object.values(collectSecurityEntities(hass, Registry.config)).flat();

    case 'batteries':
      return getBatteryEntities(hass, config);

    case 'climate':
      return Registry.getVisibleEntityIdsForDomain('climate').filter((id) => hass.states[id] && isEntityRelevant(id));

    case 'windows':
      // Window contacts and motorized windows only; doors stay in the security summary.
      return [
        ...Registry.getVisibleEntityIdsForDomain('binary_sensor'),
        ...Registry.getVisibleEntityIdsForDomain('cover'),
      ].filter((id) => {
        const state = hass.states[id];
        if (!state || !isEntityRelevant(id)) return false;
        const platform = Registry.getEntity(id)?.platform;
        if (platform && SECURITY_EXCLUDED_PLATFORMS.has(platform)) return false;
        return state.attributes?.device_class === 'window';
      });

    case 'maintenance':
      if (!scan) return [];
      return [...scan.updateIds, ...scan.deviceGroups.flat(), ...scan.orphanIds, ...scan.batteryIds];

    default:
      return [];
  }
}

/** Thermostats that report active heating; devices without `hvac_action` never count. */
export function countHeating(hass: HomeAssistant, entityIds: Set<string> | null): number {
  let count = 0;
  for (const id of entityIds ?? []) {
    if (getReportedClimateActivity(hass.states[id]) === 'heating') count++;
  }
  return count;
}

/** Open windows among the security entities; the tile names them instead of calling them unsafe. */
export function countOpenWindows(
  hass: HomeAssistant,
  config: SummaryCardConfig,
  entityIds: Set<string> | null
): number {
  let count = 0;
  for (const id of entityIds ?? []) {
    if (config.listed_entities?.includes(id)) continue;
    const state = hass.states[id];
    if (state?.attributes?.device_class === 'window' && isSecurityStateActive(id, state.state)) count++;
  }
  return count;
}

/** Whether an entity with its own tile is unsafe, so that "all secure" would be wrong. */
export function hasUnsafeListedEntity(hass: HomeAssistant, config: SummaryCardConfig): boolean {
  return !!config.listed_entities?.some((id) => isSecurityStateActive(id, hass.states[id]?.state));
}

/** Entities that currently need attention: on, open, unsafe, critical or due. */
export function countSummaryEntities(
  hass: HomeAssistant,
  config: SummaryCardConfig,
  entityIds: Set<string>,
  scan: MaintenanceScan | undefined
): number {
  let count = 0;

  switch (config.summary_type) {
    case 'lights':
      for (const id of entityIds) {
        if (!isEntityCurrentlyAvailable(hass, id, config)) continue;
        if (hass.states[id]?.state === 'on') count++;
      }
      return count;

    case 'covers':
      return countOpenCoverEntities(hass, entityIds, config);

    case 'security':
      for (const id of entityIds) {
        if (config.listed_entities?.includes(id)) continue;
        if (!isEntityCurrentlyAvailable(hass, id, config)) continue;
        if (isSecurityStateActive(id, hass.states[id]?.state)) count++;
      }
      return count;

    case 'batteries': {
      for (const id of entityIds) {
        if (getBatteryStatus(hass, id, config) === 'critical') count++;
      }
      return count;
    }

    case 'climate':
      return countActiveClimateEntities(hass, entityIds, config);

    case 'windows':
      for (const id of entityIds) {
        if (!isEntityCurrentlyAvailable(hass, id, config)) continue;
        const state = hass.states[id]?.state;
        if (id.startsWith('cover.') ? state === 'open' || state === 'opening' : state === 'on') count++;
      }
      return count;

    case 'maintenance':
      return scan ? countListedMaintenanceItems(hass, scan, Registry.config) : 0;

    default:
      return 0;
  }
}
