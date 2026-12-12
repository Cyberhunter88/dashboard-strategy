// ====================================================================
// Climate activity — single source for "is it heating right now?"
// ====================================================================
// Home Assistant colors climate tiles by mode, so a thermostat in heat
// mode looks the same whether the valve is open or idle. `hvac_action`
// carries the real activity (Better Thermostat reports it as well).
// ====================================================================

import type { HassEntity } from '../types/homeassistant';

export type ClimateActivity = 'heating' | 'cooling' | 'idle' | 'off';

const OFF_STATES = new Set(['off', 'unavailable', 'unknown']);
const HEATING_ACTIONS = new Set(['heating', 'preheating']);

/** The activity the device itself reports; undefined when it has no `hvac_action`. */
export function getReportedClimateActivity(state: HassEntity | undefined): ClimateActivity | undefined {
  if (!state) return undefined;
  if (OFF_STATES.has(state.state)) return 'off';
  const action = state.attributes?.hvac_action as string | null | undefined;
  if (!action) return undefined;
  if (HEATING_ACTIONS.has(action)) return 'heating';
  if (action === 'cooling') return 'cooling';
  // idle, drying, fan, defrosting; `off` while the mode is on means no demand.
  return 'idle';
}

/** Activity for grouping; devices without `hvac_action` fall back to their mode. */
export function getClimateActivity(state: HassEntity | undefined): ClimateActivity {
  const reported = getReportedClimateActivity(state);
  if (reported) return reported;
  if (state?.state === 'heat') return 'heating';
  if (state?.state === 'cool') return 'cooling';
  return state ? 'idle' : 'off';
}
