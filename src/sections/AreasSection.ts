// ====================================================================
// Areas Section Builder
// ====================================================================
// Ported from dist/utils/simon42-section-builder.js (createAreasSection)
// with full TypeScript types.
// Creates area cards grouped by floor or as a single flat section.
// ====================================================================

import type { HomeAssistant } from '../types/homeassistant';
import type { LovelaceCardConfig, LovelaceCondition, LovelaceSectionConfig } from '../types/lovelace';
import type { AreaRegistryEntry, EntityRegistryEntry, FloorRegistryEntry } from '../types/registries';
import type { AreaDisplayType, AreaOptions, Simon42StrategyConfig } from '../types/strategy';
import { Registry } from '../Registry';
import { resolveAreaPrimarySensor } from '../utils/badge-utils';
import { isBrowserScreen } from '../utils/entity-exclusion';
import type { AreaSensorOverrides } from '../cards/AreaNavigationCard';
import { localize } from '../utils/localize';
import { getViewVisibleUsers, unionVisibleUsers, userVisibilityConditions } from '../utils/view-visibility';

// Area control domains to check (same as HA, with optional 'switch')
const CONTROL_DOMAINS = [
  'light',
  'fan',
  'switch',
  'cover-shutter',
  'cover-blind',
  'cover-curtain',
  'cover-shade',
  'cover-awning',
  'cover-garage',
  'cover-gate',
  'cover-door',
  'cover-window',
  'cover-damper',
] as const;

type ControlDomain = (typeof CONTROL_DOMAINS)[number];

interface AreaCardData {
  visibleEntities: EntityRegistryEntry[];
  visibleEntityIds: Set<string>;
  excludedEntities: string[];
}

interface AreaCardBuildContext {
  areas: Map<string, AreaCardData>;
}

function getAreaCardData(areaId: string, hass: HomeAssistant, context?: AreaCardBuildContext): AreaCardData {
  const cached = context?.areas.get(areaId);
  if (cached) return cached;

  const visibleEntities = Registry.getVisibleEntitiesForArea(areaId).filter((entity) => !isBrowserScreen(entity));
  const visibleEntityIds = new Set(visibleEntities.map((entity) => entity.entity_id));
  const excludedEntities = Registry.getEntitiesForArea(areaId)
    .filter((entity) => hass.states[entity.entity_id] && !visibleEntityIds.has(entity.entity_id))
    .map((entity) => entity.entity_id);

  const data = { visibleEntities, visibleEntityIds, excludedEntities };
  context?.areas.set(areaId, data);
  return data;
}

export function createAreaCardBuildContext(): AreaCardBuildContext {
  return { areas: new Map() };
}

/**
 * Pre-computes which area-controls actually have entities in this area.
 * This avoids the area card having to scan all entities at render time.
 * Same approach as HA's areas-overview-view-strategy.
 */
function getAreaControls(areaEntities: EntityRegistryEntry[], hass: HomeAssistant): ControlDomain[] {
  if (areaEntities.length === 0) return [];

  const found = new Set<ControlDomain>();

  for (const entity of areaEntities) {
    const state = hass.states[entity.entity_id];
    if (!state) continue;

    const domain = entity.entity_id.split('.')[0];
    const deviceClass = state.attributes?.device_class as string | undefined;

    if (domain === 'light') found.add('light');
    else if (domain === 'fan') found.add('fan');
    else if (domain === 'switch' && Registry.config.show_switches_on_areas) found.add('switch');
    else if (domain === 'cover' && deviceClass) {
      const key = `cover-${deviceClass}` as ControlDomain;
      if (CONTROL_DOMAINS.includes(key)) found.add(key);
    }
  }

  return [...found];
}

// Alert-relevant binary sensor device classes.
// Excludes noisy classes like light, connectivity, battery, plug, power, running, problem.
const ALERT_DEVICE_CLASSES = new Set([
  'motion',
  'occupancy',
  'sound',
  'moisture',
  'smoke',
  'gas',
  'heat',
  'cold',
  'safety',
  'tamper',
  'vibration',
]);

/**
 * Pre-computes which binary sensor alert classes exist in this area.
 * Only returns device classes from the allowlist that have at least one
 * binary_sensor entity, so the area card doesn't scan all entities at render time.
 */
function getAreaAlertClasses(areaEntities: EntityRegistryEntry[], hass: HomeAssistant): string[] {
  if (areaEntities.length === 0) return [];

  const found = new Set<string>();

  for (const entity of areaEntities) {
    const domain = entity.entity_id.split('.')[0];
    if (domain !== 'binary_sensor') continue;

    const state = hass.states[entity.entity_id];
    const deviceClass = state?.attributes?.device_class as string | undefined;
    if (deviceClass && ALERT_DEVICE_CLASSES.has(deviceClass)) found.add(deviceClass);
  }

  return [...found];
}

const AREA_PRIMARY_SENSOR_KINDS = ['temperature', 'humidity'] as const;

function getDashboardBasePath(): string {
  const path = window.location.pathname.replace(/\/+$/, '');
  if (!path || path === '/') return '';

  const segments = path.split('/').filter(Boolean);
  if (segments.length <= 1) return `/${segments.join('/')}`;

  return `/${segments.slice(0, -1).join('/')}`;
}

/** Resolve picture mode conservatively: native area cards require a picture. */
export function resolveAreaDisplayType(area: AreaRegistryEntry, config: Simon42StrategyConfig): AreaDisplayType {
  const areaOptions = Reflect.get(config.areas_options ?? {}, area.area_id) as AreaOptions | undefined;
  const requested = areaOptions?.display_type ?? config.area_display_type ?? 'compact';
  return requested === 'picture' && area.picture ? 'picture' : 'compact';
}

/**
 * Builds a single area card config for use in area sections.
 * Pre-filters controls and sensor_classes like HA does — the card
 * only gets what actually exists, avoiding expensive entity scanning at render.
 */
export function buildAreaCard(
  area: AreaRegistryEntry,
  hass: HomeAssistant,
  context?: AreaCardBuildContext
): LovelaceCardConfig {
  const areaData = getAreaCardData(area.area_id, hass, context);
  const controls = getAreaControls(areaData.visibleEntities, hass);
  // Area temperature/humidity are resolved like the room header badges
  // (assigned sensor, or a visible room replacement when it cannot be shown).
  const sensorClasses: string[] = [];
  const primarySensors = new Set<string>();
  const sensorOverrides: AreaSensorOverrides = {};
  for (const kind of AREA_PRIMARY_SENSOR_KINDS) {
    const entityId = resolveAreaPrimarySensor(area, kind, hass, areaData.visibleEntities);
    if (!entityId) continue;
    sensorClasses.push(kind);
    primarySensors.add(entityId);
    const key = kind === 'temperature' ? 'temperature_entity_id' : 'humidity_entity_id';
    if (area[key] !== entityId) sensorOverrides[key] = entityId;
  }
  const lightEntities =
    Registry.config.highlight_lit_areas === true
      ? areaData.visibleEntities.map((entity) => entity.entity_id).filter((id) => id.startsWith('light.'))
      : [];
  const excludeEntities = areaData.excludedEntities.filter((entityId) => !primarySensors.has(entityId));
  const roomPath = `${getDashboardBasePath()}/${area.area_id}`;
  const userVisibility = userVisibilityConditions(getViewVisibleUsers(Registry.config, area.area_id));
  const displayType = resolveAreaDisplayType(area, Registry.config);

  // Pre-filter alert classes if enabled
  const alertClasses = Registry.config.show_alerts_on_areas
    ? getAreaAlertClasses(areaData.visibleEntities, hass)
    : undefined;

  return {
    type: 'custom:dashboard-strategy-area-card',
    area: area.area_id,
    display_type: displayType,
    sensor_classes: sensorClasses.length > 0 ? sensorClasses : undefined,
    alert_classes: alertClasses && alertClasses.length > 0 ? alertClasses : undefined,
    exclude_entities: excludeEntities.length > 0 ? excludeEntities : undefined,
    ...(Object.keys(sensorOverrides).length > 0 ? { area_sensor_overrides: sensorOverrides } : {}),
    ...(lightEntities.length > 0 ? { light_entities: lightEntities } : {}),
    features: controls.length > 0 ? [{ type: 'area-controls', controls }] : [],
    features_position: 'inline',
    navigation_path: roomPath,
    vertical: false,
    grid_options: { columns: Registry.config.overview_area_card_columns ?? 'full' },
    ...(userVisibility ? { visibility: userVisibility } : {}),
  };
}

function areaHeadingVisibility(
  areas: AreaRegistryEntry[]
): { visibility: LovelaceCondition[] } | Record<string, never> {
  const visibility = userVisibilityConditions(
    unionVisibleUsers(areas.map((area) => getViewVisibleUsers(Registry.config, area.area_id)))
  );
  return visibility ? { visibility } : {};
}

/**
 * Fallback floor icons based on HA's floor icons (mdi:home-floor-0 to mdi:home-floor-3, mdi:home-floor-negative-1).
 * HA doesn't provide a default icon for floors, but these are commonly used in custom floor plans.
 */
export function getFloorIcon(level: number | null | undefined): string {
  if (level == null) return 'mdi:floor-plan';
  if (level === -1) return 'mdi:home-floor-negative-1';
  if (level >= 0 && level <= 3) return `mdi:home-floor-${level}`;
  return 'mdi:floor-plan';
}

const BASEMENT_PATTERN = /keller|basement|untergeschoss|souterrain|(^|[^\p{L}])ug([^\p{L}]|$)/iu;
const GROUND_PATTERN = /erdgeschoss|(^|[^\p{L}])(eg|ground)([^\p{L}]|$)/iu;

/**
 * Column of a floor in the overview. Names win; short codes such as "EG" only
 * count as whole words. Other names fall back to Home Assistant's floor level.
 */
export function classifyFloor(
  floorId: string,
  floor: Pick<FloorRegistryEntry, 'name' | 'level'> | undefined
): 'basement' | 'ground' | 'upper' {
  const text = `${floorId.replace(/_/g, ' ')} ${floor?.name ?? ''}`;
  if (BASEMENT_PATTERN.test(text)) return 'basement';
  if (GROUND_PATTERN.test(text)) return 'ground';
  const level = floor?.level;
  if (level == null) return 'upper';
  return level < 0 ? 'basement' : level === 0 ? 'ground' : 'upper';
}

/**
 * Creates the areas section(s).
 *
 * - Without floor grouping: returns a single section with all areas.
 * - With floor grouping: returns an array of sections, one per floor,
 *   plus an optional "Weitere Bereiche" section for areas without a floor.
 */
export function createAreasSection(
  visibleAreas: AreaRegistryEntry[],
  groupByFloors: boolean = false,
  hass: HomeAssistant | null = null,
  hideHeading = false,
  hideOtherHeading = false
): LovelaceSectionConfig | LovelaceSectionConfig[] {
  const buildContext = createAreaCardBuildContext();

  // No floor grouping: flat list
  if (!groupByFloors || !hass) {
    return {
      type: 'grid',
      cards: [
        ...(!hideHeading
          ? [
              {
                type: 'heading',
                heading_style: 'title',
                heading: localize('sections.areas'),
                ...areaHeadingVisibility(visibleAreas),
              },
            ]
          : []),
        ...visibleAreas.map((area) => buildAreaCard(area, hass as HomeAssistant, buildContext)),
      ],
    };
  }

  // Group areas by floor
  const areasByFloor = new Map<string, AreaRegistryEntry[]>();
  const areasWithoutFloor: AreaRegistryEntry[] = [];

  for (const area of visibleAreas) {
    if (area.floor_id) {
      if (!areasByFloor.has(area.floor_id)) {
        areasByFloor.set(area.floor_id, []);
      }
      areasByFloor.get(area.floor_id)?.push(area);
    } else {
      areasWithoutFloor.push(area);
    }
  }

  const floorOrder = Object.keys(hass.floors);
  const sortedFloors = floorOrder.filter((id) => areasByFloor.has(id));

  // Helper functions to build cards for floors and floorless areas
  const buildFloorCards = (floorId: string): LovelaceCardConfig[] => {
    const areas = areasByFloor.get(floorId) ?? [];
    const floor = hass.floors[floorId] as (typeof hass.floors)[string] | undefined;
    const floorName = floor?.name || floorId;
    const floorIcon = floor?.icon || getFloorIcon(floor?.level);

    return [
      ...(!hideHeading
        ? [
            {
              type: 'heading',
              heading_style: 'title',
              heading: floorName,
              icon: floorIcon,
              ...areaHeadingVisibility(areas),
            },
          ]
        : []),
      ...areas.map((area) => buildAreaCard(area, hass, buildContext)),
    ];
  };

  const buildOtherAreasCards = (): LovelaceCardConfig[] => {
    return [
      ...(!hideOtherHeading
        ? [
            {
              type: 'heading',
              heading_style: 'title',
              heading: localize('sections.areas_other'),
              icon: 'mdi:home-outline',
              ...areaHeadingVisibility(areasWithoutFloor),
            },
          ]
        : []),
      ...areasWithoutFloor.map((area) => buildAreaCard(area, hass, buildContext)),
    ];
  };

  // Classify floors into left column (upper floors, basements) and right column (ground floor)
  const leftFloors: string[] = [];
  const kellerFloors: string[] = [];
  const rightFloors: string[] = [];

  for (const floorId of sortedFloors) {
    const kind = classifyFloor(floorId, hass.floors[floorId]);
    if (kind === 'basement') kellerFloors.push(floorId);
    else if (kind === 'ground') rightFloors.push(floorId);
    else leftFloors.push(floorId);
  }

  // Spacer card helper to add vertical spacing between floor groups in the same column.
  // Uses heading card (transparent, no ha-card background) instead of markdown+<style> hacks
  // which HA sanitizes away in recent versions.
  const buildSpacerCard = (): LovelaceCardConfig => {
    return {
      type: 'heading',
      heading: '',
      grid_options: {
        columns: 'full',
      },
    };
  };

  const leftColCards: LovelaceCardConfig[] = [];
  const rightColCards: LovelaceCardConfig[] = [];

  // Assemble Left Column: upper floors (like 1.OG, DG) first, then basements (Keller)
  for (const floorId of leftFloors) {
    leftColCards.push(...buildFloorCards(floorId));
  }

  // Add spacer before Keller if there are already cards in the left column
  let firstKeller = true;
  for (const floorId of kellerFloors) {
    if (firstKeller && leftColCards.length > 0) {
      leftColCards.push(buildSpacerCard());
      firstKeller = false;
    }
    leftColCards.push(...buildFloorCards(floorId));
  }

  // Assemble Right Column: ground floors (EG) first, then floorless areas (Weitere Bereiche)
  for (const floorId of rightFloors) {
    rightColCards.push(...buildFloorCards(floorId));
  }

  // Add spacer before Weitere Bereiche if there are already cards in the right column
  if (areasWithoutFloor.length > 0) {
    if (rightColCards.length > 0) {
      rightColCards.push(buildSpacerCard());
    }
    rightColCards.push(...buildOtherAreasCards());
  }

  const sections: LovelaceSectionConfig[] = [];
  if (leftColCards.length > 0) {
    sections.push({
      type: 'grid',
      cards: leftColCards,
    });
  }
  if (rightColCards.length > 0) {
    sections.push({
      type: 'grid',
      cards: rightColCards,
    });
  }

  return sections;
}
