import { describe, expect, it } from 'vitest';

import { pickThemeNames } from './DesignPanel';

const installed = ['Nord', 'Dashboard Strategy Soft', 'Ayu'];

describe('theme picker', () => {
  it('starts with the bundled and the selected theme only', () => {
    expect(pickThemeNames(installed, '', false)).toEqual(['Dashboard Strategy Soft']);
    expect(pickThemeNames(installed, 'Nord', false)).toEqual(['Dashboard Strategy Soft', 'Nord']);
    expect(pickThemeNames(['Nord'], '', false)).toEqual([]);
  });

  it('lists every installed theme on request', () => {
    expect(pickThemeNames(installed, '', true)).toEqual(['Ayu', 'Dashboard Strategy Soft', 'Nord']);
  });

  it('keeps a selected theme that is no longer installed', () => {
    expect(pickThemeNames(installed, 'Removed', false)).toContain('Removed');
    expect(pickThemeNames(installed, 'Removed', true)).toHaveLength(4);
  });
});
