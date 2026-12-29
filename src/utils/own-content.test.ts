import { describe, expect, it } from 'vitest';
import { toCards, toSections, toView, withValidContent } from './own-content';

const TILE = { type: 'tile', entity: 'light.kitchen' };
const HEADING = { type: 'heading', heading: 'Own' };
const CONDITION = { condition: 'state', entity: 'input_boolean.show', state: 'on' };

describe('own content', () => {
  it('returns valid content unchanged', () => {
    const view = { type: 'sections', sections: [{ type: 'grid', cards: [TILE] }], badges: ['sensor.outside', TILE] };
    expect(withValidContent(view as never)).toBe(view);
    expect(toView(view)).toBe(view);
    expect(toCards(TILE)[0]).toBe(TILE);
    const layout = { type: 'custom:grid-layout', cards: [TILE] };
    expect(toView(layout)).toBe(layout);
  });

  it('keeps text in lists of custom cards, which may mean something there', () => {
    const custom = { type: 'custom:tabs', cards: ['kitchen', TILE], sections: ['a'] };
    expect(withValidContent({ cards: [custom] } as never).cards?.[0]).toBe(custom);
    expect(toCards({ ...custom, cards: ['kitchen', null] })).toEqual([{ ...custom, cards: ['kitchen'] }]);
  });

  it('tells a grid card from a copied section', () => {
    const gridCard = { type: 'grid', columns: 2, cards: [HEADING, TILE] };
    expect(toCards(gridCard)).toEqual([gridCard]);
    expect(toCards({ type: 'grid', cards: [TILE] })).toEqual([{ type: 'grid', cards: [TILE] }]);
    expect(toCards({ type: 'grid', cards: [HEADING, TILE] })).toEqual([HEADING, TILE]);
  });

  it('keeps the conditions of a section whose cards are taken over', () => {
    const own = { ...TILE, visibility: [{ condition: 'screen' }] };
    expect(toCards({ cards: [HEADING, own], visibility: [CONDITION] })).toEqual([
      { ...HEADING, visibility: [CONDITION] },
      { ...own, visibility: [CONDITION, { condition: 'screen' }] },
    ]);
  });

  it('treats stacks as cards and keeps the width of copied sections', () => {
    const stack = { type: 'custom:stack-in-card', cards: [TILE] };
    expect(toSections(stack)).toEqual([{ type: 'grid', cards: [stack] }]);
    const wide = { type: 'grid', column_span: 2, cards: [TILE] };
    expect(toSections([wide, wide])).toEqual([wide, wide]);
    expect(toSections([TILE, HEADING])).toEqual([{ type: 'grid', cards: [TILE, HEADING] }]);
  });

  it('ignores values without any content', () => {
    for (const empty of [null, undefined, 'text', 5, [], [null]]) {
      expect(toCards(empty)).toEqual([]);
      expect(toSections(empty)).toEqual([]);
      expect(toView(empty)).toBeNull();
    }
  });
});
