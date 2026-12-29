import { expect, it } from 'vitest';
import type { Simon42StrategyConfig } from '../types/strategy';
import { applyPreset, matchPreset, PRESETS } from './presets';

const typed = (config: Simon42StrategyConfig) =>
  ({ type: 'custom:dashboard-strategy', ...config }) as Simon42StrategyConfig;

it('is offered for an empty configuration and while a preset is unchanged', () => {
  expect(matchPreset(typed({}))).toBe('none');
  expect(matchPreset(typed(PRESETS.simple))).toBe('simple');
  expect(matchPreset(typed(PRESETS.full))).toBe('full');
  expect(matchPreset(typed({ ...PRESETS.simple, show_weather: false }))).toBeNull();
});

it('replaces another preset but never own choices', () => {
  expect(applyPreset(typed(PRESETS.full), 'simple')).toEqual(typed(PRESETS.simple));
  expect(applyPreset(typed(PRESETS.simple), 'none')).toEqual(typed({}));
  const own = typed({ show_weather: false });
  expect(applyPreset(own, 'full')).toBe(own);
});
