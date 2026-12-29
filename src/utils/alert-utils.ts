// ====================================================================
// Alerts — what needs attention right now
// ====================================================================
// `collectAlertSources()` finds the entities once per registry change;
// `buildAlerts()` decides from live states and the time what is shown.
// ====================================================================

import { collectSummaryEntities } from '../cards/summary/summary-data';
import { Registry } from '../Registry';
import type { HassEntity, HomeAssistant } from '../types/homeassistant';
import type { AlertKind, Simon42StrategyConfig } from '../types/strategy';
import { findWeatherEntity } from './entity-filter';
import { localize } from './localize';
import { formatEntityDisplayName } from './name-utils';
import { collectSecurityEntities } from './security-utils';
import { formatClockTime, profileLanguage } from './time-format';
import { getDaysUntilCollection, getWasteEntityIds, isNextCollectionSensor } from './waste-utils';

export interface AlertsConfig {
  hidden_kinds?: AlertKind[];
  weather_entity?: string;
  waste_entities?: string[];
  appliance_entities?: string[];
  /** Target of the alert for several open windows. */
  security_path?: string;
}

export interface ApplianceSource {
  state: string;
  /** Sensor with the end time or the remaining time of the same device. */
  remaining?: string;
}

export interface AlertSources {
  danger: string[];
  windows: string[];
  rainSensors: string[];
  weather?: string;
  warnings: string[];
  waste: string[];
  appliances: ApplianceSource[];
}

export interface Alert {
  key: string;
  icon: string;
  color: string;
  title: string;
  detail: string;
  entityId: string;
  /** Smoke, gas and water stand out from everything else. */
  urgent?: boolean;
  path?: string;
}

const COLORS = {
  red: 'var(--red-color, #f44336)',
  deepOrange: 'var(--deep-orange-color, #ff5722)',
  orange: 'var(--orange-color, #ff9800)',
  amber: 'var(--amber-color, #ffc107)',
  purple: 'var(--purple-color, #9c27b0)',
  blue: 'var(--blue-color, #2196f3)',
  green: 'var(--green-color, #4caf50)',
};

/** Domains whose metadata decides which entities can raise an alert. */
export const ALERT_CANDIDATE_DOMAINS = ['binary_sensor', 'cover', 'sensor', 'weather'] as const;

// -- Sources ----------------------------------------------------------

const RAIN_WORDS = new Set(['rain', 'raining', 'rainsensor', 'regen', 'regensensor', 'regenmelder', 'deszcz', 'eső']);

/** Rain sensors often use the device class for moisture; they are no water leak. */
function isRainSensor(entityId: string, hass: HomeAssistant): boolean {
  const text = `${entityId.split('.')[1]} ${String(hass.states[entityId]?.attributes.friendly_name ?? '')}`;
  return text
    .toLowerCase()
    .split(/[^\p{L}]+/u)
    .some((word) => RAIN_WORDS.has(word));
}

const WARNING_PLATFORMS = new Set(['dwd_weather_warnings', 'nina', 'meteoalarm']);

const RUNNING_STATES = new Set([
  ...['on', 'run', 'running', 'in_use', 'wash', 'washing', 'main_wash', 'pre_wash', 'rinse', 'rinsing', 'spin'],
  ...['spinning', 'dry', 'drying', 'cooling', 'cooling_down', 'steam', 'steaming', 'cooking', 'heating', 'läuft'],
]);
const FINISHED_STATES = new Set([
  ...['finish', 'finished', 'end', 'ended', 'program_ended', 'complete', 'completed', 'cycle_complete', 'done'],
  'fertig',
]);
const MAIN_STATES = ['run', 'running', 'in_use'];

function stateOptions(state: HassEntity | undefined): string[] {
  const options: unknown = state?.attributes.options;
  return Array.isArray(options) ? options.map((option) => String(option).toLowerCase()) : [];
}

/** One status sensor per device: it knows both a running and a finished state. */
function detectAppliances(hass: HomeAssistant): string[] {
  const best = new Map<string, { id: string; main: boolean }>();
  for (const id of Registry.getVisibleEntityIdsForDomain('sensor')) {
    const options = stateOptions(hass.states[id]);
    if (!options.some((option) => FINISHED_STATES.has(option))) continue;
    if (!options.some((option) => RUNNING_STATES.has(option))) continue;
    const main = MAIN_STATES.some((option) => options.includes(option));
    const device = Registry.getEntity(id)?.device_id ?? id;
    const current = best.get(device);
    if (!current || (main && !current.main)) best.set(device, { id, main });
  }
  return [...best.values()].map(({ id }) => id);
}

function findRemainingSensor(hass: HomeAssistant, entityId: string): string | undefined {
  const deviceId = Registry.getEntity(entityId)?.device_id;
  if (!deviceId) return undefined;
  return Registry.getEntityIdsForDevice(deviceId).find((id) => {
    const deviceClass = hass.states[id]?.attributes.device_class;
    if (deviceClass === 'timestamp') return /finish|end|complet|ready|fertig|ende/.test(id);
    return deviceClass === 'duration' && /remain|rest|verbleib/.test(id);
  });
}

export function collectAlertSources(hass: HomeAssistant, config: AlertsConfig): AlertSources {
  const hidden = new Set(config.hidden_kinds);
  const shows = (kind: AlertKind) => !hidden.has(kind);
  const security =
    shows('danger') || shows('rain_windows') ? collectSecurityEntities(hass, Registry.config) : undefined;
  const isRain = (id: string) => isRainSensor(id, hass);
  const exists = (id: string) => hass.states[id] !== undefined && !Registry.isExcludedByLabel(id);
  const appliances = config.appliance_entities?.length
    ? [...new Set(config.appliance_entities)].filter(exists)
    : detectAppliances(hass);
  return {
    danger:
      shows('danger') && security ? [...security.smokeGas, ...security.waterLeak.filter((id) => !isRain(id))] : [],
    windows: shows('rain_windows') ? collectSummaryEntities(hass, { summary_type: 'windows' }, undefined) : [],
    rainSensors: shows('rain_windows') && security ? security.waterLeak.filter(isRain) : [],
    weather: shows('rain_windows') ? (config.weather_entity ?? findWeatherEntity(hass) ?? undefined) : undefined,
    warnings: shows('weather')
      ? [
          ...Registry.getVisibleEntityIdsForDomain('sensor'),
          ...Registry.getVisibleEntityIdsForDomain('binary_sensor'),
        ].filter((id) => WARNING_PLATFORMS.has(Registry.getEntity(id)?.platform ?? ''))
      : [],
    waste: shows('waste') ? getWasteEntityIds(hass, config) : [],
    appliances: shows('appliances')
      ? appliances.map((state) => ({ state, remaining: findRemainingSensor(hass, state) }))
      : [],
  };
}

export function alertEntityIds(sources: AlertSources): Set<string> {
  const { danger, windows, rainSensors, weather, warnings, waste, appliances } = sources;
  const ids = [...danger, ...windows, ...rainSensors, weather, ...warnings, ...waste];
  for (const appliance of appliances) ids.push(appliance.state, appliance.remaining);
  return new Set(ids.filter((id): id is string => !!id));
}

// -- Alerts -----------------------------------------------------------

const isOn = (state: HassEntity | undefined): boolean => state?.state === 'on';

const DANGER_ICONS: Readonly<Record<string, string>> = {
  smoke: 'mdi:smoke-detector-variant-alert',
  heat: 'mdi:fire-alert',
  gas: 'mdi:gas-cylinder',
  carbon_monoxide: 'mdi:molecule-co',
  moisture: 'mdi:water-alert',
};

function dangerAlerts(hass: HomeAssistant, sources: AlertSources): Alert[] {
  return sources.danger
    .filter((id) => isOn(hass.states[id]))
    .map((id) => ({
      key: id,
      icon: DANGER_ICONS[String(hass.states[id].attributes.device_class)] ?? 'mdi:alert',
      color: COLORS.red,
      title: formatEntityDisplayName(id, hass),
      detail: hass.formatEntityState(hass.states[id]),
      entityId: id,
      urgent: true,
    }));
}

const RAIN_STATES = new Set(['rainy', 'pouring', 'lightning-rainy', 'snowy-rainy', 'hail']);

function rainWindowAlerts(hass: HomeAssistant, sources: AlertSources, config: AlertsConfig): Alert[] {
  const raining =
    RAIN_STATES.has(sources.weather ? hass.states[sources.weather]?.state : '') ||
    sources.rainSensors.some((id) => isOn(hass.states[id]));
  if (!raining) return [];
  const open = sources.windows.filter((id) => ['on', 'open', 'opening'].includes(hass.states[id]?.state));
  if (open.length === 0) return [];
  const names = open.map((id) => formatEntityDisplayName(id, hass)).join(', ');
  return [
    {
      key: 'rain-windows',
      icon: 'mdi:window-open-variant',
      color: COLORS.blue,
      title: `${localize('alerts.raining')}: ${open.length} ${localize(
        open.length === 1 ? 'summary.windows_open_one' : 'summary.windows_open_many'
      )}`,
      detail: names,
      entityId: open[0],
      ...(open.length > 1 && config.security_path ? { path: config.security_path } : {}),
    },
  ];
}

const SEVERITY_LEVELS: Readonly<Record<string, number>> = { minor: 1, moderate: 2, severe: 3, extreme: 4 };
const LEVEL_COLORS = [COLORS.amber, COLORS.amber, COLORS.orange, COLORS.red, COLORS.purple];

/** Time of day today, otherwise with the weekday. */
function formatUntil(value: unknown, hass: HomeAssistant, now: Date): string {
  const date = typeof value === 'string' || value instanceof Date ? new Date(value) : undefined;
  if (!date || Number.isNaN(date.getTime())) return '';
  const time = formatClockTime(date, hass);
  const today = date.toDateString() === now.toDateString();
  const weekday = new Intl.DateTimeFormat(profileLanguage(hass), { weekday: 'short' }).format(date);
  return localize('alerts.until').replace('{time}', today ? time : `${weekday} ${time}`);
}

interface Warning {
  title: string;
  level: number;
  until: unknown;
}

/** DWD sensors count their warnings in numbered attributes, the others describe a single one. */
function readWarnings(state: HassEntity, name: string): Warning[] {
  const { attributes } = state;
  if (state.entity_id.startsWith('sensor.')) {
    if (!(Number(state.state) > 0)) return [];
    const count = Math.max(1, Math.min(3, Number(attributes.warning_count) || 1));
    return Array.from({ length: count }, (_, index) => {
      const prefix = `warning_${index + 1}`;
      return {
        title: String(attributes[`${prefix}_headline`] || attributes[`${prefix}_name`] || name),
        level: Number(attributes[`${prefix}_level`]) || Number(state.state),
        until: attributes[`${prefix}_end`],
      };
    });
  }
  if (!isOn(state)) return [];
  return [
    {
      title: String(attributes.headline || attributes.event || name),
      level: SEVERITY_LEVELS[String(attributes.severity).toLowerCase()] ?? 2,
      until: attributes.expires,
    },
  ];
}

function warningAlerts(hass: HomeAssistant, sources: AlertSources, now: Date): Alert[] {
  const found = new Map<string, Alert & { level: number }>();
  for (const id of sources.warnings) {
    const state = hass.states[id];
    if (!state) continue;
    for (const { title, level, until } of readWarnings(state, formatEntityDisplayName(id, hass))) {
      // DWD and NINA often report the same warning.
      const known = found.get(title);
      if (known && known.level >= level) continue;
      found.set(title, {
        key: `${id}-${title}`,
        icon: 'mdi:weather-lightning',
        color: LEVEL_COLORS[Math.min(level, 4)],
        title,
        detail: formatUntil(until, hass, now),
        entityId: id,
        level,
      });
    }
  }
  return [...found.values()].sort((a, b) => b.level - a.level).map(({ level: _level, ...alert }) => alert);
}

/** Reminder for tomorrow starts in the afternoon, the one for today ends at noon. */
const WASTE_REMINDER_START = 16;
const WASTE_REMINDER_END = 12;

function wasteAlerts(hass: HomeAssistant, sources: AlertSources, now: Date): Alert[] {
  const states = sources.waste.map((id) => hass.states[id]).filter((state) => state !== undefined);
  const bins = states.filter((state) => !isNextCollectionSensor(state));
  const alertFor = (days: 0 | 1): Alert[] => {
    const due = bins.filter((state) => getDaysUntilCollection(state, now) === days);
    const lists = bins.length > 0 ? [] : states;
    const names = [
      ...due.map((state) => String(state.attributes.waste_type || formatEntityDisplayName(state.entity_id, hass))),
      ...lists.flatMap((state) => (days === 0 ? state.attributes.today : state.attributes.tomorrow) ?? []),
    ];
    if (names.length === 0) return [];
    return [
      {
        key: `waste-${days}`,
        icon: 'mdi:trash-can-outline',
        color: COLORS.green,
        title: `${localize(days === 0 ? 'alerts.today' : 'alerts.tomorrow')}: ${[...new Set(names)].join(', ')}`,
        detail: localize('sections.waste'),
        entityId: (due[0] ?? lists[0]).entity_id,
      },
    ];
  };
  const hour = now.getHours();
  return [...(hour < WASTE_REMINDER_END ? alertFor(0) : []), ...(hour >= WASTE_REMINDER_START ? alertFor(1) : [])];
}

const MINUTES_PER_UNIT: Readonly<Record<string, number>> = { s: 1 / 60, min: 1, h: 60, d: 1440 };

function remainingMinutes(state: HassEntity | undefined, now: Date): number | undefined {
  if (!state) return undefined;
  if (state.attributes.device_class === 'timestamp') {
    const end = new Date(state.state).getTime();
    return Number.isNaN(end) ? undefined : Math.ceil((end - now.getTime()) / 60_000);
  }
  const clock = /^(\d+):(\d{2})(?::\d{2})?$/.exec(state.state);
  if (clock) return Number(clock[1]) * 60 + Number(clock[2]);
  const factor = MINUTES_PER_UNIT[String(state.attributes.unit_of_measurement)];
  const value = Number.parseFloat(state.state);
  return factor && !Number.isNaN(value) ? Math.round(value * factor) : undefined;
}

function formatMinutes(minutes: number, hass: HomeAssistant): string {
  const part = (value: number, unit: 'hour' | 'minute') =>
    new Intl.NumberFormat(profileLanguage(hass), { style: 'unit', unit, unitDisplay: 'short' }).format(value);
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours > 0 ? part(hours, 'hour') : '', rest > 0 || hours === 0 ? part(rest, 'minute') : '']
    .filter(Boolean)
    .join(' ');
}

const FINISHED_FOR = 12 * 60 * 60_000;

function applianceIcon(text: string): string {
  if (/dish|geschirr|spül|spuel|zmywark|mosogat|посуд/i.test(text)) return 'mdi:dishwasher';
  if (/dryer|trockner|suszark|szárító|сушил/i.test(text)) return 'mdi:tumble-dryer';
  if (/wash|wasch|pralk|mosógép|стирал/i.test(text)) return 'mdi:washing-machine';
  if (/print|druck/i.test(text)) return 'mdi:printer-3d';
  if (/oven|ofen|herd/i.test(text)) return 'mdi:stove';
  return 'mdi:power-plug-outline';
}

function applianceAlerts(hass: HomeAssistant, sources: AlertSources, now: Date): Alert[] {
  const finished: Alert[] = [];
  const running: Alert[] = [];
  for (const { state: id, remaining } of sources.appliances) {
    const state = hass.states[id];
    if (!state) continue;
    const value = state.state.toLowerCase();
    const done = FINISHED_STATES.has(value);
    if (!done && !RUNNING_STATES.has(value)) continue;
    // A machine that stays "finished" for days is no news any more.
    if (done && now.getTime() - new Date(state.last_changed).getTime() > FINISHED_FOR) continue;
    const deviceId = Registry.getEntity(id)?.device_id;
    const device = deviceId ? Registry.getDevice(deviceId) : undefined;
    const title = device?.name_by_user || device?.name || formatEntityDisplayName(id, hass);
    const minutes = done ? undefined : remainingMinutes(remaining ? hass.states[remaining] : undefined, now);
    const left =
      minutes !== undefined && minutes > 0
        ? ` · ${localize('alerts.remaining').replace('{time}', formatMinutes(minutes, hass))}`
        : '';
    (done ? finished : running).push({
      key: id,
      icon: applianceIcon(`${title} ${id}`),
      color: done ? COLORS.green : COLORS.blue,
      title,
      detail: done ? localize('alerts.finished') : `${localize('alerts.running')}${left}`,
      entityId: id,
    });
  }
  return [...finished, ...running];
}

/** Everything that needs attention now, the most important first. */
export function buildAlerts(hass: HomeAssistant, sources: AlertSources, config: AlertsConfig, now: Date): Alert[] {
  return [
    ...dangerAlerts(hass, sources),
    ...warningAlerts(hass, sources, now),
    ...rainWindowAlerts(hass, sources, config),
    ...wasteAlerts(hass, sources, now),
    ...applianceAlerts(hass, sources, now),
  ];
}

/** Card options taken from the dashboard configuration. */
export function getAlertsConfig(config: Simon42StrategyConfig, securityPath: string | undefined): AlertsConfig {
  return {
    ...(config.alerts_hidden?.length ? { hidden_kinds: config.alerts_hidden } : {}),
    ...(config.weather_entity ? { weather_entity: config.weather_entity } : {}),
    ...(config.waste_entities?.length ? { waste_entities: config.waste_entities } : {}),
    ...(config.appliance_entities?.length ? { appliance_entities: config.appliance_entities } : {}),
    ...(securityPath ? { security_path: securityPath } : {}),
  };
}
