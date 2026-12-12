import { describe, expect, it } from 'vitest';
import { getClimateActivity, getReportedClimateActivity } from './climate-state-utils';
import type { HassEntity } from '../types/homeassistant';

const climate = (state: string, hvac_action?: string): HassEntity =>
  ({ entity_id: 'climate.test', state, attributes: { hvac_action } }) as unknown as HassEntity;

describe('climate activity', () => {
  it.each([
    ['heat', 'heating', 'heating'],
    ['auto', 'preheating', 'heating'],
    ['heat', 'idle', 'idle'],
    ['heat', 'off', 'idle'],
    ['cool', 'cooling', 'cooling'],
    ['heat', 'defrosting', 'idle'],
    ['off', 'heating', 'off'],
    ['unavailable', undefined, 'off'],
  ])('%s with action %s is %s', (state, action, expected) => {
    expect(getReportedClimateActivity(climate(state, action))).toBe(expected);
    expect(getClimateActivity(climate(state, action))).toBe(expected);
  });

  it('only infers activity from the mode for grouping', () => {
    expect(getReportedClimateActivity(climate('heat'))).toBeUndefined();
    expect(getClimateActivity(climate('heat'))).toBe('heating');
    expect(getClimateActivity(climate('auto'))).toBe('idle');
    expect(getClimateActivity(undefined)).toBe('off');
  });
});
