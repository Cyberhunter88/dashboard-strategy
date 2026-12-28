// ====================================================================
// LIGHT HIERARCHY — Nests the members of light groups below their group
// ====================================================================

import type { HomeAssistant } from '../../types/homeassistant';

export interface LightHierarchy {
  topLevelIds: string[];
  /** Direct members per light; empty for single lights. */
  children: Map<string, string[]>;
}

/**
 * Members of a light group: HA light groups list them in `entity_id`,
 * integration groups such as Zigbee2MQTT groups in `group_entities`.
 */
export function getGroupMembers(attributes: Record<string, unknown> | undefined): unknown {
  return attributes?.entity_id ?? attributes?.group_entities;
}

/** `lightIds` is already sorted; nested members keep that order. */
export function buildLightHierarchy(hass: HomeAssistant, lightIds: string[]): LightHierarchy {
  const rawChildren = new Map<string, string[]>();
  for (const entityId of lightIds) {
    const members = getGroupMembers(hass.states[entityId]?.attributes);
    const memberIds = new Set<unknown>(Array.isArray(members) ? members : []);
    rawChildren.set(entityId, memberIds.size > 0 ? lightIds.filter((id) => id !== entityId && memberIds.has(id)) : []);
  }

  const descendantCache = new Map<string, Set<string>>();
  const collectDescendants = (entityId: string, visiting: Set<string>): Set<string> => {
    const cached = descendantCache.get(entityId);
    if (cached) return cached;
    if (visiting.has(entityId)) return new Set();
    visiting.add(entityId);
    const descendants = new Set<string>();
    for (const childId of rawChildren.get(entityId) || []) {
      descendants.add(childId);
      for (const nestedId of collectDescendants(childId, visiting)) descendants.add(nestedId);
    }
    visiting.delete(entityId);
    descendantCache.set(entityId, descendants);
    return descendants;
  };

  // A light listed by a group and by one of its subgroups shows only in the subgroup.
  const children = new Map<string, string[]>();
  const nestedIds = new Set<string>();
  for (const entityId of lightIds) {
    const directIds = rawChildren.get(entityId) || [];
    const ownIds = directIds.filter(
      (childId) =>
        !directIds.some((siblingId) => siblingId !== childId && collectDescendants(siblingId, new Set()).has(childId))
    );
    children.set(entityId, ownIds);
    for (const childId of ownIds) nestedIds.add(childId);
  }
  return { topLevelIds: lightIds.filter((entityId) => !nestedIds.has(entityId)), children };
}
