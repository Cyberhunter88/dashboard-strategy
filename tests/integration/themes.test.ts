import { readFileSync } from 'node:fs';

import { load } from 'js-yaml';
import { describe, expect, it } from 'vitest';

type ThemeModes = Record<'light' | 'dark', Record<string, string>>;

const themes = load(
  readFileSync(new URL('../../themes/dashboard-strategy.yaml', import.meta.url), 'utf8')
) as Record<string, { modes: ThemeModes }>;

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe('bundled themes', () => {
  it('ships the three documented themes', () => {
    expect(Object.keys(themes)).toEqual([
      'Dashboard Strategy Soft',
      'Dashboard Strategy Warm',
      'Dashboard Strategy Glass',
    ]);
  });

  for (const [name, theme] of Object.entries(themes)) {
    for (const mode of ['light', 'dark'] as const) {
      it(`${name} (${mode}) keeps text and accents readable`, () => {
        const vars = theme.modes[mode];
        for (const surface of ['card-background-color', 'primary-background-color']) {
          for (const text of ['primary-text-color', 'secondary-text-color', 'primary-color']) {
            expect(contrast(vars[text], vars[surface]), `${text} on ${surface}`).toBeGreaterThanOrEqual(4.5);
          }
        }
      });
    }

    it(`${name} defines the same variables in both modes`, () => {
      expect(Object.keys(theme.modes.dark).sort()).toEqual(Object.keys(theme.modes.light).sort());
    });
  }
});
