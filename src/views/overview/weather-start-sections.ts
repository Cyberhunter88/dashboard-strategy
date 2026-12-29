// ====================================================================
// OVERVIEW — Section order: default order and free layout
// ====================================================================

import type { HomeAssistant } from '../../types/homeassistant';
import type {
  Simon42StrategyConfig,
  WeatherStartKey,
  CustomCard,
  WeatherStartBlockConfig,
  WeatherStartLayoutItem,
  CustomSection,
} from '../../types/strategy';
import { DEFAULT_WEATHER_START_ORDER } from '../../types/strategy';
import type { LovelaceSectionConfig } from '../../types/lovelace';
import { getVisibleAreas } from '../../utils/name-utils';
import {
  createAlarmSection,
  createCustomSectionsArray,
  createFavoritesSection,
  createHouseModeSection,
  createLightFavoritesSection,
  createSearchSection,
  createWeatherStartSummariesSection,
} from '../../sections/OverviewSection';
import { buildAreaCard, createAreaCardBuildContext, getFloorIcon } from '../../sections/AreasSection';
import { createWeatherSection, createEnergySection } from '../../sections/WeatherEnergySection';
import { createPlantsSection } from '../../sections/PlantsSection';
import { createAgendaSection } from '../../sections/AgendaSection';
import { createTodosSection } from '../../sections/TodosSection';
import { createPersonsSection } from '../../sections/PersonsSection';
import { createVacuumsSection } from '../../sections/VacuumsSection';
import { createMaintenanceSection } from '../../sections/MaintenanceSection';
import { getSectionVisibleUsers, userVisibilityConditions } from '../../utils/view-visibility';
import { localize } from '../../utils/localize';
import { supportsCustomHeading, withCustomHeading } from '../../utils/section-heading';
import { mergeConfiguredOrder } from '../../utils/order-utils';
import { usesDefaultWeatherStartLayout, withEnabledOptionalBlocks } from '../../utils/weather-start-defaults';
import { parsedConfigToSections, renderParsedCustomCardAsSection } from '../../utils/lovelace-utils';
import {
  createLargeTimeCard,
  createLargeDateCard,
  createWeatherBlock,
  withBlockOverride,
  shouldStackWeatherStartBlock,
  appendWeatherStartBlock,
} from './weather-start-blocks';

function renderCustomSection(section: CustomSection | undefined): LovelaceSectionConfig | null {
  if (!section) return null;
  const rendered = createCustomSectionsArray([section]);
  return rendered[0] ?? null;
}

function findCustomCard(config: Simon42StrategyConfig, item: WeatherStartLayoutItem): CustomCard | undefined {
  const cards = config.custom_cards || [];
  return (
    cards.find((card) => card.id === item.custom_card_id) ||
    cards[Number(item.custom_card_id?.replace(/^legacy-custom-card-/, ''))]
  );
}

function findCustomSection(config: Simon42StrategyConfig, item: WeatherStartLayoutItem): CustomSection | undefined {
  const sections = config.custom_sections || [];
  return (
    sections.find((section) => section.id === item.custom_section_id) ||
    sections[Number(item.custom_section_id?.replace(/^legacy-custom-section-/, ''))]
  );
}

function normalizeWeatherStartLayoutItemsForRender(
  items: WeatherStartLayoutItem[],
  visibleAreas: ReturnType<typeof getVisibleAreas>,
  dashboardConfig: Simon42StrategyConfig,
  hass: HomeAssistant
): WeatherStartLayoutItem[] {
  const visibleAreaIds = new Set(visibleAreas.map((area) => area.area_id));
  const representedAreaIds = new Set<string>();
  const result: WeatherStartLayoutItem[] = [];

  const addAreaItem = (areaId: string, item?: WeatherStartLayoutItem): void => {
    if (!visibleAreaIds.has(areaId) || representedAreaIds.has(areaId)) return;
    representedAreaIds.add(areaId);
    result.push({
      ...(item || {}),
      id: item?.id || `area-${areaId}`,
      type: 'area',
      area_id: areaId,
    });
  };

  const addFloorItem = (item: WeatherStartLayoutItem): void => {
    const floorAreas = visibleAreas.filter((area) =>
      item.floor_id ? area.floor_id === item.floor_id : !area.floor_id
    );
    if (floorAreas.length === 0) return;
    for (const area of floorAreas) representedAreaIds.add(area.area_id);
    result.push({ ...item });
  };

  for (const item of items) {
    if (item.type === 'area') {
      if (item.area_id) addAreaItem(item.area_id, item);
      continue;
    }

    if (item.type === 'floor') {
      addFloorItem(item);
      continue;
    }

    if (item.type === 'areas') {
      if (dashboardConfig.group_by_floors === true) {
        const floorIds = new Set<string>();
        let hasFloorlessAreas = false;
        for (const area of visibleAreas) {
          if (area.floor_id) floorIds.add(area.floor_id);
          else hasFloorlessAreas = true;
        }
        for (const floorId of Object.keys(hass.floors || {})) {
          if (floorIds.has(floorId)) addFloorItem({ id: `floor-${floorId}`, type: 'floor', floor_id: floorId });
        }
        if (hasFloorlessAreas) addFloorItem({ id: 'floor-none', type: 'floor', floor_id: null });
      } else {
        for (const area of visibleAreas) addAreaItem(area.area_id);
      }
      continue;
    }

    result.push({ ...item });
  }

  for (const area of visibleAreas) {
    addAreaItem(area.area_id);
  }

  return result;
}

export function createWeatherStartSectionsFromItems(
  items: WeatherStartLayoutItem[],
  weatherEntity: string | null,
  visibleAreas: ReturnType<typeof getVisibleAreas>,
  dashboardConfig: Simon42StrategyConfig,
  hass: HomeAssistant,
  additionalBlocks: Partial<Record<WeatherStartKey, LovelaceSectionConfig | null>> = {}
): LovelaceSectionConfig[] {
  const compactDefaultPresentation = usesDefaultWeatherStartLayout(dashboardConfig);
  const areasById = new Map(visibleAreas.map((area) => [area.area_id, area]));
  const normalizedItems = normalizeWeatherStartLayoutItemsForRender(
    // A saved layout without the clock still gets the house status card, first.
    additionalBlocks.clock && !items.some((item) => item.type === 'clock')
      ? withEnabledOptionalBlocks([{ id: 'clock', type: 'clock' }, ...items], dashboardConfig)
      : withEnabledOptionalBlocks(items, dashboardConfig),
    visibleAreas,
    dashboardConfig,
    hass
  );
  const sections: LovelaceSectionConfig[] = [];
  const areaCardContext = createAreaCardBuildContext();

  const applyUserVisibility = (key: string, section: LovelaceSectionConfig | null): LovelaceSectionConfig | null => {
    if (!section) return null;
    const visibility = userVisibilityConditions(getSectionVisibleUsers(dashboardConfig, key));
    if (visibility) section.visibility = [...(section.visibility ?? []), ...visibility];
    return section;
  };

  const appendSection = (section: LovelaceSectionConfig | null, stackWithPrevious: boolean | undefined): void => {
    if (!section) return;
    const lastSection = sections[sections.length - 1];
    // Joining a conditional section would hide this one together with it.
    if (stackWithPrevious && lastSection?.cards && !lastSection.visibility && section.cards) {
      sections[sections.length - 1] = { ...lastSection, cards: [...lastSection.cards, ...section.cards] };
      return;
    }
    sections.push(section);
  };

  for (const item of normalizedItems) {
    if (item._yaml_error) continue;
    if (item.parsed_config) {
      for (const section of parsedConfigToSections(item.parsed_config)) {
        appendSection(section, item.stack_with_previous);
      }
      continue;
    }

    let section: LovelaceSectionConfig | null = null;
    switch (item.type) {
      case 'clock':
        section =
          additionalBlocks.clock ??
          (dashboardConfig.show_clock_card !== false
            ? { type: 'grid', cards: [createLargeTimeCard(compactDefaultPresentation)] }
            : null);
        break;
      case 'date':
        section = additionalBlocks.clock
          ? null
          : { type: 'grid', cards: [createLargeDateCard(hass, dashboardConfig, compactDefaultPresentation)] };
        break;
      case 'summaries':
        section =
          additionalBlocks.summaries === null
            ? null
            : createWeatherStartSummariesSection(dashboardConfig, item.summary_size || 'mini');
        break;
      case 'favorites':
        section = additionalBlocks.favorites ?? createFavoritesSection(hass, dashboardConfig);
        break;
      case 'alarm':
        section = additionalBlocks.clock ? null : (additionalBlocks.alarm ?? createAlarmSection(hass, dashboardConfig));
        break;
      case 'house_mode':
        section = additionalBlocks.house_mode ?? createHouseModeSection(dashboardConfig);
        break;
      case 'search':
        section = additionalBlocks.search ?? createSearchSection(dashboardConfig.show_search_card === true);
        break;
      case 'light_favorites':
        section = createLightFavoritesSection(hass, dashboardConfig);
        break;
      case 'overview':
        section = additionalBlocks.overview ?? null;
        break;
      case 'weather_current':
      case 'weather_hourly':
      case 'weather_daily':
        section = createWeatherBlock(item.type, weatherEntity, dashboardConfig, hass);
        break;
      case 'weather_details':
        section =
          additionalBlocks.weather_details ??
          (dashboardConfig.weather_sensors?.length || dashboardConfig.pollen_entities?.length
            ? createWeatherSection(
                weatherEntity,
                dashboardConfig.show_weather !== false,
                dashboardConfig.weather_sensors || [],
                (dashboardConfig.hidden_section_headings || []).includes('weather'),
                dashboardConfig.pollen_entities || []
              )
            : null);
        break;
      case 'energy':
        section =
          additionalBlocks.energy ??
          createEnergySection(
            dashboardConfig.show_energy !== false,
            dashboardConfig.energy_link_dashboard !== false,
            dashboardConfig.show_energy_distribution_card !== false,
            (dashboardConfig.hidden_section_headings || []).includes('energy')
          );
        break;
      case 'plants':
        section =
          additionalBlocks.plants ??
          createPlantsSection(
            hass,
            dashboardConfig.show_plants_section === true,
            (dashboardConfig.hidden_section_headings || []).includes('plants')
          );
        break;
      case 'agenda':
        section =
          additionalBlocks.agenda ??
          createAgendaSection(
            hass,
            dashboardConfig.show_agenda_section === true,
            dashboardConfig.agenda_calendar_entities,
            (dashboardConfig.hidden_section_headings || []).includes('agenda')
          );
        break;
      case 'todos':
        section =
          additionalBlocks.todos ??
          createTodosSection(
            hass,
            dashboardConfig.show_todos_section === true,
            dashboardConfig.todos_entities,
            (dashboardConfig.hidden_section_headings || []).includes('todos'),
            dashboardConfig.hide_completed_todos === true
          );
        break;
      case 'persons':
        section =
          additionalBlocks.persons ??
          createPersonsSection(
            hass,
            dashboardConfig.show_persons_section === true,
            (dashboardConfig.hidden_section_headings || []).includes('persons'),
            dashboardConfig.battery_critical_threshold
          );
        break;
      case 'vacuums':
        section =
          additionalBlocks.vacuums ??
          createVacuumsSection(
            hass,
            dashboardConfig.show_vacuums_section === true,
            (dashboardConfig.hidden_section_headings || []).includes('vacuums')
          );
        break;
      case 'maintenance':
        section =
          additionalBlocks.maintenance ??
          createMaintenanceSection(
            hass,
            dashboardConfig.show_maintenance_section === true,
            (dashboardConfig.hidden_section_headings || []).includes('maintenance')
          );
        break;
      case 'quick_actions':
      case 'media':
      case 'timers':
      case 'activity':
      case 'waste':
      case 'alerts':
        // Built once in generate() so section visibility and assigned custom cards apply.
        section = additionalBlocks[item.type] ?? null;
        break;
      case 'area': {
        const area = item.area_id ? areasById.get(item.area_id) : undefined;
        section = area ? { type: 'grid', cards: [buildAreaCard(area, hass, areaCardContext)] } : null;
        break;
      }
      case 'floor': {
        const floorAreas = visibleAreas.filter((area) =>
          item.floor_id ? area.floor_id === item.floor_id : !area.floor_id
        );
        if (floorAreas.length > 0) {
          const floor = item.floor_id ? hass.floors?.[item.floor_id] : undefined;
          section = {
            type: 'grid',
            cards: [
              {
                type: 'heading',
                heading_style: 'title',
                heading: item.title || floor?.name || localize('sections.areas_other'),
                icon: floor?.icon || getFloorIcon(floor?.level),
              },
              ...floorAreas.map((area) => buildAreaCard(area, hass, areaCardContext)),
            ],
          };
        }
        break;
      }
      case 'custom_card':
        section = renderParsedCustomCardAsSection(findCustomCard(dashboardConfig, item), 'subtitle');
        break;
      case 'custom_section':
        section = renderCustomSection(findCustomSection(dashboardConfig, item));
        break;
      default:
        section = null;
    }

    if (supportsCustomHeading(item.type)) section = withCustomHeading(section, item.title);
    const visibleSection = applyUserVisibility(item.type, section);
    appendSection(visibleSection, visibleSection?.visibility ? false : item.stack_with_previous);
  }

  return sections;
}

export function createWeatherStartSections(
  weatherEntity: string | null,
  areasSections: LovelaceSectionConfig | LovelaceSectionConfig[],
  customCardsSection: LovelaceSectionConfig | null,
  customSections: LovelaceSectionConfig[],
  dashboardConfig: Simon42StrategyConfig,
  hass: HomeAssistant,
  order: WeatherStartKey[],
  blocksConfig: Partial<Record<WeatherStartKey, WeatherStartBlockConfig>> = {},
  additionalBlocks: Partial<Record<WeatherStartKey, LovelaceSectionConfig | null>> = {}
): LovelaceSectionConfig[] {
  const compactDefaultPresentation = usesDefaultWeatherStartLayout(dashboardConfig);
  const normalizedOrder = mergeConfiguredOrder(order, DEFAULT_WEATHER_START_ORDER);

  const blockMap = new Map<WeatherStartKey, LovelaceSectionConfig | LovelaceSectionConfig[] | null>();

  blockMap.set(
    'clock',
    withBlockOverride(
      'clock',
      dashboardConfig.show_clock_card !== false
        ? {
            type: 'grid',
            cards: [createLargeTimeCard(compactDefaultPresentation)],
          }
        : null,
      blocksConfig
    )
  );

  blockMap.set(
    'date',
    withBlockOverride(
      'date',
      {
        type: 'grid',
        cards: [createLargeDateCard(hass, dashboardConfig, compactDefaultPresentation)],
      },
      blocksConfig
    )
  );

  blockMap.set(
    'summaries',
    withBlockOverride(
      'summaries',
      createWeatherStartSummariesSection(
        dashboardConfig,
        'mini',
        compactDefaultPresentation && dashboardConfig.compact_overview_summaries === true
      ),
      blocksConfig
    )
  );

  blockMap.set('light_favorites', createLightFavoritesSection(hass, dashboardConfig));
  blockMap.set('house_mode', createHouseModeSection(dashboardConfig));

  for (const key of ['weather_current', 'weather_hourly', 'weather_daily'] as const) {
    blockMap.set(
      key,
      withBlockOverride(key, createWeatherBlock(key, weatherEntity, dashboardConfig, hass), blocksConfig)
    );
  }

  blockMap.set('custom_cards', customCardsSection);
  blockMap.set('custom_sections', customSections.length > 0 ? customSections : null);
  blockMap.set('areas', areasSections);
  for (const [key, value] of Object.entries(additionalBlocks) as [WeatherStartKey, LovelaceSectionConfig | null][]) {
    blockMap.set(key, withBlockOverride(key, value, blocksConfig));
  }

  const sections: LovelaceSectionConfig[] = [];
  let previousKey: WeatherStartKey | null = null;
  for (const key of normalizedOrder) {
    const block = blockMap.get(key);
    if (!block) continue;
    const visibility = userVisibilityConditions(getSectionVisibleUsers(dashboardConfig, key));
    const decorated = Array.isArray(block) ? block : [block];
    if (visibility) {
      for (const section of decorated) section.visibility = [...(section.visibility ?? []), ...visibility];
    }
    appendWeatherStartBlock(
      sections,
      Array.isArray(block) ? decorated : decorated[0],
      visibility ? false : shouldStackWeatherStartBlock(key, previousKey)
    );
    previousKey = key;
  }

  return sections;
}
