// ====================================================================
// SUMMARY CARD — Icon, text, color and target view per summary type
// ====================================================================

import type { SummaryType } from '../../types/strategy';
import { localize } from '../../utils/localize';

export interface SummaryDisplay {
  icon: string;
  name: string;
  color: string;
  path: string;
}

const COLORS = {
  orange: 'var(--orange-color, #ff9800)',
  purple: 'var(--purple-color, #9c27b0)',
  // Amber instead of yellow: readable on light card backgrounds.
  yellow: 'var(--amber-color, #ffc107)',
  red: 'var(--red-color, #f44336)',
  blue: 'var(--blue-color, #2196f3)',
  grey: 'var(--disabled-color, #bdbdbd)',
};

/**
 * `openWindows`: how many of the counted security entities are windows.
 * `unsafeListed`: an entity with its own tile next to this one is unsafe.
 */
export function getSummaryDisplay(
  type: SummaryType,
  count: number,
  heating: number,
  openWindows = 0,
  unsafeListed = false
): SummaryDisplay {
  const hasItems = count > 0;
  switch (type) {
    case 'lights':
      return {
        icon: 'mdi:lamps',
        name: hasItems
          ? `${count} ${count === 1 ? localize('summary.lights_on_one') : localize('summary.lights_on_many')}`
          : localize('summary.lights_off'),
        color: hasItems ? COLORS.orange : COLORS.grey,
        path: 'lights',
      };
    case 'covers':
      return {
        icon: 'mdi:blinds-horizontal',
        name: hasItems
          ? `${count} ${count === 1 ? localize('summary.covers_open_one') : localize('summary.covers_open_many')}`
          : localize('summary.covers_closed'),
        color: hasItems ? COLORS.purple : COLORS.grey,
        path: 'covers',
      };
    case 'security': {
      const others = count - openWindows;
      const windows = `${openWindows} ${localize(
        openWindows === 1 ? 'summary.windows_open_one' : 'summary.windows_open_many'
      )}`;
      const parts = [
        ...(others > 0 ? [`${others} ${localize('summary.security_unsafe')}`] : []),
        ...(openWindows > 0 ? [windows] : []),
      ];
      return {
        icon: 'mdi:security',
        name: hasItems
          ? parts.join(' · ')
          : localize(unsafeListed ? 'summary.security_rest_safe' : 'summary.security_safe'),
        color: hasItems ? COLORS.yellow : COLORS.grey,
        path: 'security',
      };
    }
    case 'batteries':
      return {
        icon: hasItems ? 'mdi:battery-alert' : 'mdi:battery-charging',
        name: hasItems
          ? `${count} ${count === 1 ? localize('summary.batteries_critical_one') : localize('summary.batteries_critical_many')}`
          : localize('summary.batteries_ok'),
        color: hasItems ? COLORS.red : COLORS.grey,
        path: 'batteries',
      };
    case 'climate': {
      if (heating > 0) {
        return {
          icon: 'mdi:fire',
          name: `${heating} ${localize(heating === 1 ? 'summary.climate_heating_one' : 'summary.climate_heating_many')}`,
          color: COLORS.orange,
          path: 'climate',
        };
      }
      return {
        icon: 'mdi:thermostat',
        name: hasItems
          ? `${count} ${count === 1 ? localize('summary.climate_active_one') : localize('summary.climate_active_many')}`
          : localize('summary.climate_off'),
        color: hasItems ? COLORS.orange : COLORS.grey,
        path: 'climate',
      };
    }
    case 'windows':
      return {
        icon: hasItems ? 'mdi:window-open-variant' : 'mdi:window-closed-variant',
        name: hasItems
          ? `${count} ${count === 1 ? localize('summary.windows_open_one') : localize('summary.windows_open_many')}`
          : localize('summary.windows_closed'),
        color: hasItems ? COLORS.blue : COLORS.grey,
        path: 'security',
      };
    case 'maintenance':
      return {
        icon: hasItems ? 'mdi:wrench-clock' : 'mdi:wrench-check',
        name: hasItems
          ? `${count} ${localize(count === 1 ? 'summary.maintenance_one' : 'summary.maintenance_many')}`
          : localize('summary.maintenance_ok'),
        color: hasItems ? COLORS.orange : COLORS.grey,
        path: 'maintenance',
      };
  }
}
