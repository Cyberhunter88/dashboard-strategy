import { describe, expect, it } from 'vitest';
import type { AreaRegistryEntry } from '../types/registries';
import { moveKey } from './drag-sort';
import { resolveAreaOrder } from './area-order';

const area = (area_id: string, name: string) => ({ area_id, name }) as AreaRegistryEntry;
const areas = [area('kitchen', 'Kitchen'), area('bath', 'Bath'), area('office', 'Office'), area('attic', 'Attic')];

describe('resolveAreaOrder', () => {
  it('lists all areas alphabetically without a configured order', () => {
    expect(resolveAreaOrder(areas, [])).toEqual(['attic', 'bath', 'kitchen', 'office']);
  });

  it('appends areas created after the order was saved and drops deleted ones', () => {
    expect(resolveAreaOrder(areas, ['office', 'deleted', 'kitchen'])).toEqual(['office', 'kitchen', 'attic', 'bath']);
  });

  it('lets a newly created area be moved', () => {
    const order = resolveAreaOrder(areas, ['office', 'kitchen']);
    expect(moveKey(order, (id) => id, 'bath', 'office')).toEqual(['bath', 'office', 'kitchen', 'attic']);
  });
});
