// ====================================================================
// Home Assistant child-card helpers
// ====================================================================

import type { HomeAssistant } from '../types/homeassistant';
import { trackOperation } from './debug';

export interface LovelaceCardElement extends HTMLElement {
  hass?: HomeAssistant;
  setConfig(config: Record<string, unknown>): void;
}

function createHuiCardElement(tagName: string): LovelaceCardElement {
  trackOperation(`create-${tagName}`);
  return document.createElement(tagName) as LovelaceCardElement;
}

export function createHeadingCardElement(): LovelaceCardElement {
  return createHuiCardElement('hui-heading-card');
}

export function createTileCardElement(): LovelaceCardElement {
  return createHuiCardElement('hui-tile-card');
}

export function propagateHassToCards(
  hass: HomeAssistant,
  ...cardGroups: Array<LovelaceCardElement | null | undefined | Iterable<LovelaceCardElement>>
): void {
  for (const group of cardGroups) {
    if (!group) continue;
    if (Symbol.iterator in Object(group)) {
      for (const card of group as Iterable<LovelaceCardElement>) {
        card.hass = hass;
      }
      continue;
    }
    (group as LovelaceCardElement).hass = hass;
  }
}

export function haveEntityStatesChanged(
  oldHass: HomeAssistant | undefined,
  hass: HomeAssistant,
  entityIds: Iterable<string>
): boolean {
  if (!oldHass) return true;
  if (oldHass.states === hass.states) return false;

  for (const entityId of entityIds) {
    if (oldHass.states[entityId] !== hass.states[entityId]) return true;
  }

  return false;
}

const cardConfigKeys = new WeakMap<LovelaceCardElement, string>();
export function setPooledCardConfig(card: LovelaceCardElement, config: Record<string, unknown>): void {
  const key = JSON.stringify(config);
  if (cardConfigKeys.get(card) === key) return;
  card.setConfig(config);
  cardConfigKeys.set(card, key);
  trackOperation('configure-native-card');
}

/**
 * Make `card` the only child of its slot. Lit reuses group elements by
 * position, so a slot may still hold the heading of another group and a pooled
 * heading may sit in a slot that was already removed; checking `parentNode` is
 * not enough.
 */
export function placePooledCard(slot: Element | null | undefined, card: LovelaceCardElement): void {
  if (!slot || (slot.childElementCount === 1 && slot.firstElementChild === card)) return;
  slot.replaceChildren(card);
}

/** Fill a slot with pooled cards; moves them only when the order changed, so an open control keeps its state. */
export function placePooledCards(slot: Element | null | undefined, cards: LovelaceCardElement[]): void {
  if (slot) reconcileChildren(slot, cards);
}

/**
 * Bring the children of a container into the given order. Moving a card
 * disconnects and renders it again, so cards that stay are left alone:
 * leftovers go first, and a card that only moved back is taken out instead of
 * moving everything behind it.
 */
export function reconcileChildren(container: Element, elements: readonly HTMLElement[]): void {
  const wanted = new Set<Node>(elements);
  for (const child of [...container.childNodes]) if (!wanted.has(child)) child.remove();
  let next = container.firstChild;
  for (const element of elements) {
    if (next && next !== element && next.nextSibling === element) {
      next.remove();
      next = element;
    }
    if (element === next) next = next.nextSibling;
    else container.insertBefore(element, next);
  }
}

/** Drop pooled elements whose key is no longer rendered. */
export function prunePool(pool: Map<string, HTMLElement>, activeKeys: ReadonlySet<string>): void {
  for (const [key, element] of pool) {
    if (activeKeys.has(key)) continue;
    element.remove();
    pool.delete(key);
  }
}

export function hasHassPresentationChanged(oldHass: HomeAssistant | undefined, hass: HomeAssistant): boolean {
  return (
    !oldHass ||
    oldHass.entities !== hass.entities ||
    oldHass.devices !== hass.devices ||
    oldHass.areas !== hass.areas ||
    oldHass.floors !== hass.floors ||
    oldHass.language !== hass.language ||
    oldHass.locale !== hass.locale
  );
}

/**
 * State metadata can change group membership even for an entity not yet rendered.
 *
 * Runs on every hass update for every reactive card, so it accepts several id
 * lists (no concatenated copy per update) and skips untouched state objects:
 * Home Assistant replaces the state object whenever anything about it changes.
 */
export function haveEntityMembershipChanged(
  oldHass: HomeAssistant | undefined,
  hass: HomeAssistant,
  ...idLists: Iterable<string>[]
): boolean {
  if (!oldHass) return true;
  const oldStates = oldHass.states;
  const states = hass.states;
  if (oldStates === states) return false;
  for (const ids of idLists) {
    for (const id of ids) {
      const before = oldStates[id];
      const after = states[id];
      if (before === after) continue;
      if (
        !before ||
        !after ||
        before.attributes.device_class !== after.attributes.device_class ||
        before.attributes.unit_of_measurement !== after.attributes.unit_of_measurement
      )
        return true;
    }
  }
  return false;
}
