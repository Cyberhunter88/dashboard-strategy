import type { AreaRegistryEntry } from '../types/registries';

/**
 * Area ids in the order the editor lists them and the dashboard renders them:
 * the configured order first, then every area that is not part of it yet
 * (for example created after the order was saved) alphabetically. Ids of
 * deleted areas are dropped, so drag & drop always works on the visible list.
 */
export function resolveAreaOrder(areas: readonly AreaRegistryEntry[], configuredOrder: readonly string[]): string[] {
  const existing = new Set(areas.map((area) => area.area_id));
  const configured = [...new Set(configuredOrder.filter((id) => existing.has(id)))];
  const configuredSet = new Set(configured);
  const added = areas
    .filter((area) => !configuredSet.has(area.area_id))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((area) => area.area_id);
  return [...configured, ...added];
}
