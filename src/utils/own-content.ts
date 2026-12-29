// ====================================================================
// Own content — turns hand-written YAML into valid cards and sections
// ====================================================================
// Home Assistant shows an error card for a wrong card, but an entry that is
// no object (such as a "-" without content) breaks the whole section, and a
// card in the place of a section or view breaks that. Everything pasted by
// the user passes through here, so a mistake stays limited to its own card.
// Valid YAML is never changed.
// ====================================================================

import type {
  LovelaceBadgeConfig,
  LovelaceCardConfig,
  LovelaceCondition,
  LovelaceSectionConfig,
  LovelaceViewConfig,
} from '../types/lovelace';

type Item = Record<string, any>;

const VIEW_TYPES = new Set(['masonry', 'panel', 'sections', 'sidebar']);
const LISTS = ['sections', 'cards', 'badges'] as const;

function isItem(value: unknown): value is Item {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

/** Removes empty entries at every level. Returns the same object when nothing had to change. */
function withoutEmptyEntries<T extends Item>(item: T): T {
  let result: T = item;
  const set = (key: string, value: unknown): void => {
    if (result === item) result = { ...item };
    (result as Item)[key] = value;
  };
  // Custom cards may use these names for their own purposes; only empty entries are never meant.
  const isCustom = typeof item.type === 'string' && item.type.startsWith('custom:');
  for (const key of LISTS) {
    const list: unknown = item[key];
    if (!Array.isArray(list)) continue;
    // A badge may be a plain entity id.
    const keepsText = isCustom || key === 'badges';
    const cleaned = list
      .filter((entry) => isItem(entry) || (keepsText && entry !== null && entry !== undefined && entry !== ''))
      .map((entry) => (isItem(entry) ? withoutEmptyEntries(entry) : entry));
    if (cleaned.length !== list.length || cleaned.some((entry, index) => entry !== list[index])) set(key, cleaned);
  }
  if (isItem(item.card)) {
    const card = withoutEmptyEntries(item.card);
    if (card !== item.card) set('card', card);
  }
  // A single condition without the list around it is meant as one condition.
  if (isItem(item.visibility)) set('visibility', [item.visibility]);
  else if (item.visibility !== undefined && !Array.isArray(item.visibility)) set('visibility', undefined);
  return result;
}

/** A section as copied from a dashboard; stacks and other cards with `cards` are cards. */
function isSection(item: Item): boolean {
  return Array.isArray(item.cards) && (item.type === undefined || item.type === 'grid');
}

/** `type: grid` is a section and a card. Only a section has a width, a heading or sized cards. */
function isSectionNotGridCard(item: Item): boolean {
  if (!isSection(item)) return false;
  if (item.type === undefined || item.column_span !== undefined) return true;
  if (item.columns !== undefined || item.square !== undefined) return false;
  return item.cards.some((card: Item) => card.type === 'heading' || card.grid_options !== undefined);
}

function withConditions(card: LovelaceCardConfig, conditions: unknown): LovelaceCardConfig {
  if (!Array.isArray(conditions) || conditions.length === 0) return card;
  return { ...card, visibility: [...(conditions as LovelaceCondition[]), ...(card.visibility ?? [])] };
}

/** Cards of a pasted card, list of cards, section or view. */
export function toCards(parsed: unknown): LovelaceCardConfig[] {
  if (Array.isArray(parsed)) return parsed.flatMap(toCards);
  if (!isItem(parsed)) return [];
  const item = withoutEmptyEntries(parsed);
  const isView = Array.isArray(item.sections) && (item.type === undefined || item.type === 'sections');
  if (isView) return item.sections.flatMap(toCards);
  if (isSectionNotGridCard(item)) {
    return item.cards.map((card: LovelaceCardConfig) => withConditions(card, item.visibility));
  }
  return [item as LovelaceCardConfig];
}

/** Sections of a pasted section, view with sections, list of cards or single card. */
export function toSections(parsed: unknown): LovelaceSectionConfig[] {
  if (Array.isArray(parsed)) {
    // Copied sections in a list keep their own width and conditions.
    const items = parsed.filter(isItem);
    if (items.length > 0 && items.every(isSectionNotGridCard)) return items.flatMap(toSections);
    const cards = toCards(items);
    return cards.length > 0 ? [{ type: 'grid', cards }] : [];
  }
  if (!isItem(parsed)) return [];
  const item = withoutEmptyEntries(parsed);
  if (Array.isArray(item.sections)) return item.sections.flatMap(toSections);
  if (isSection(item)) return [{ ...item, cards: [...item.cards] } as LovelaceSectionConfig];
  return [{ type: 'grid', cards: [item as LovelaceCardConfig] }];
}

/** Badges of a pasted badge or list of badges. */
export function toBadges(parsed: unknown): LovelaceBadgeConfig[] {
  return (Array.isArray(parsed) ? parsed : [parsed]).filter(isItem) as LovelaceBadgeConfig[];
}

/** A pasted view; a card, section or list of cards becomes a view with that content. */
export function toView(parsed: unknown): LovelaceViewConfig | null {
  if (isItem(parsed)) {
    const isOwnLayout = typeof parsed.type === 'string' && parsed.type.startsWith('custom:');
    const hasContent = LISTS.some((key) => Array.isArray(parsed[key])) || isItem(parsed.strategy);
    const isView = parsed.type === undefined || VIEW_TYPES.has(parsed.type) || (isOwnLayout && hasContent);
    if (isView && (hasContent || parsed.type !== undefined)) return parsed as LovelaceViewConfig;
  }
  const sections = toSections(parsed);
  return sections.length > 0 ? { type: 'sections', sections } : null;
}

/** Last step for every generated view, for content that did not pass through one of the functions above. */
export function withValidContent(view: LovelaceViewConfig): LovelaceViewConfig {
  return withoutEmptyEntries(view);
}
