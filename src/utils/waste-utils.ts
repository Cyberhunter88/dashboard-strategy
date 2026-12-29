// ====================================================================
// Waste — collection sensors and their dates
// ====================================================================
// Shared by the waste section and the reminder in the alerts block.
// ====================================================================

import { Registry } from '../Registry';
import type { HassEntity, HomeAssistant } from '../types/homeassistant';
import type { Simon42StrategyConfig } from '../types/strategy';

const WASTE_PLATFORM = 'waste_calendar';

/** Configured sensors, otherwise those of the Waste Calendar integration. */
export function getWasteEntityIds(
  hass: HomeAssistant,
  config: Pick<Simon42StrategyConfig, 'waste_entities'>
): string[] {
  const visible = Registry.getVisibleEntityIdsForDomain('sensor').filter((id) => hass.states[id] !== undefined);
  return config.waste_entities?.length
    ? [...new Set(config.waste_entities)].filter((id) => visible.includes(id))
    : visible.filter((id) => Registry.getEntity(id)?.platform === WASTE_PLATFORM);
}

/** The "next collection" sensor names the bins due today and tomorrow in lists. */
export function isNextCollectionSensor(state: HassEntity | undefined): boolean {
  return Array.isArray(state?.attributes.tomorrow);
}

const DAY = 86_400_000;

function parseDate(value: unknown): number | undefined {
  if (typeof value !== 'string') return undefined;
  const iso = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (iso) return Date.UTC(Number(iso[1]), Number(iso[2]) - 1, Number(iso[3]));
  const local = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(value.trim());
  return local ? Date.UTC(Number(local[3]), Number(local[2]) - 1, Number(local[1])) : undefined;
}

function wholeNumber(value: unknown): number | undefined {
  const text = typeof value === 'number' ? String(value) : value;
  return typeof text === 'string' && /^\d+$/.test(text) ? Number(text) : undefined;
}

const TODAY_WORDS = new Set(['heute', 'today']);
const TOMORROW_WORDS = new Set(['morgen', 'tomorrow']);

/**
 * Days until the collection. A date wins over a stored day count, which can
 * be stale right after midnight; `daysTo` comes from Waste Collection Schedule.
 */
export function getDaysUntilCollection(state: HassEntity, now: Date): number | undefined {
  const { next_collection, days_until, daysTo } = state.attributes;
  const date = parseDate(next_collection) ?? parseDate(state.state);
  if (date !== undefined) {
    return Math.round((date - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / DAY);
  }
  const word = state.state.toLowerCase();
  if (TODAY_WORDS.has(word)) return 0;
  if (TOMORROW_WORDS.has(word)) return 1;
  return wholeNumber(days_until) ?? wholeNumber(daysTo) ?? wholeNumber(state.state);
}
