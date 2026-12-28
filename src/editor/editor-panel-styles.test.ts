import { describe, expect, it } from 'vitest';

import { strategyEditorStyles } from './editor-styles';

describe('editor panel styles', () => {
  it('allows expanded picker overlays to escape panel boundaries', () => {
    const source = strategyEditorStyles.map((styles) => styles.cssText).join('\n');

    expect(source).toMatch(/\.section\.panel\s*{[^}]*overflow:\s*visible;/s);
    expect(source).toMatch(/\.section\.panel\.collapsed\s*{[^}]*overflow:\s*hidden;/s);
  });
});
