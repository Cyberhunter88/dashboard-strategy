// ====================================================================
// VIEW STRATEGY — OVERVIEW (main dashboard view)
// ====================================================================
// Extracted from the dashboard entry point so HA can resolve this view
// concurrently with other view strategies via Promise.all, enabling
// progressive rendering instead of blocking on Registry init.
// ====================================================================

import type { HomeAssistant } from '../types/homeassistant';
import type { Simon42StrategyConfig, SectionKey, WeatherStartKey, CustomCard, HeadingKey } from '../types/strategy';
import { SECTION_META_BY_KEY, isSectionHiddenByConfig } from '../sections/section-registry';
import type { LovelaceViewConfig, LovelaceSectionConfig, LovelaceBadgeConfig } from '../types/lovelace';
import { Registry } from '../Registry';
import { collectPersons, findWeatherEntity } from '../utils/entity-filter';
import { getVisibleAreas, normalizeAreasDisplay } from '../utils/name-utils';
import { createPersonBadges } from '../utils/badge-builder';
import {
  createAlarmSection,
  createCustomCardsSection,
  createCustomSectionsArray,
  createFavoritesSection,
  createHouseModeSection,
  createSearchSection,
} from '../sections/OverviewSection';
import { createAreasSection } from '../sections/AreasSection';
import { createWeatherSection, createEnergySection } from '../sections/WeatherEnergySection';
import { createPlantsSection } from '../sections/PlantsSection';
import { createAgendaSection } from '../sections/AgendaSection';
import { createTodosSection } from '../sections/TodosSection';
import { createPersonsSection } from '../sections/PersonsSection';
import { createVacuumsSection } from '../sections/VacuumsSection';
import { createMaintenanceSection } from '../sections/MaintenanceSection';
import { createQuickActionsSection } from '../sections/QuickActionsSection';
import { createMediaSection } from '../sections/MediaSection';
import { createTimersSection } from '../sections/TimersSection';
import { createActivitySection } from '../sections/ActivitySection';
import { createOverviewView } from '../utils/view-builder';
import { getWeatherStartOrder, houseStatusShowsSummaries, usesHouseStatus } from '../utils/house-status-utils';
import { createHouseStatusSection, getHouseStatusEntities } from '../sections/HouseStatusSection';
import { createWasteSection } from '../sections/WasteSection';
import { createAlertsSection } from '../sections/AlertsSection';
import { getWeatherStartWeatherMode } from '../utils/weather-start-defaults';
import { localize } from '../utils/localize';
import { timeStart, timeEnd, debugLog } from '../utils/debug';
import { resolveAutomaticFeatures } from '../utils/feature-availability';
import { attachCustomCardsToSection } from '../utils/custom-card-section-utils';
import { renderParsedCustomCards, withSectionVisibility } from '../utils/lovelace-utils';
import { createWeatherStartSectionsFromItems, createWeatherStartSections } from './overview/weather-start-sections';
import {
  createNowPlayingBadges,
  createUnavailableBadge,
  createUpdatesBadge,
  createSunBadges,
} from './overview/overview-badges';

function hasAreaCard(section: LovelaceSectionConfig): boolean {
  return !!section.cards?.some((card) => card.type === 'custom:dashboard-strategy-area-card');
}

class Simon42ViewOverviewStrategy extends HTMLElement {
  static async generate(
    config: { dashboardConfig?: Simon42StrategyConfig },
    hass: HomeAssistant
  ): Promise<LovelaceViewConfig> {
    timeStart('overview-generate');
    const rawDashboardConfig: Simon42StrategyConfig = config.dashboardConfig || {};

    // Initialize Registry (idempotent — skips if already done by another view)
    if (!Registry.isCurrent(hass, rawDashboardConfig)) {
      Registry.initialize(hass, rawDashboardConfig);
    }
    const dashboardConfig = resolveAutomaticFeatures(rawDashboardConfig, hass);

    // Visible areas (filtered + sorted by config)
    const normalizedAreasDisplay = normalizeAreasDisplay(Registry.areas, dashboardConfig.areas_display);
    const visibleAreas = getVisibleAreas(Registry.areas, normalizedAreasDisplay, dashboardConfig.use_default_area_sort);

    // Collect data for overview
    const persons = collectPersons(hass, dashboardConfig);
    const weatherEntity = dashboardConfig.weather_entity || findWeatherEntity(hass);

    // The house status card already shows persons, power and the alarm.
    const houseStatus = usesHouseStatus(dashboardConfig);
    const personBadges =
      !houseStatus && dashboardConfig.show_person_badges !== false
        ? createPersonBadges(persons, hass, dashboardConfig.person_badge_layout || 'with_state')
        : [];
    const hiddenHeadings = new Set(dashboardConfig.hidden_section_headings || []);

    // Config flags
    const showSearchCard = dashboardConfig.show_search_card === true;
    const groupByFloors = dashboardConfig.group_by_floors === true;

    // Group custom cards by target section
    const allCustomCards = dashboardConfig.custom_cards || [];
    const customCardsBySection = new Map<SectionKey, CustomCard[]>();
    for (const card of allCustomCards) {
      const target = card.target_section || 'custom_cards';
      const list = customCardsBySection.get(target) || [];
      list.push(card);
      customCardsBySection.set(target, list);
    }

    // Build sections. The free layout places its area cards itself.
    const usesFreeLayout = !!dashboardConfig.weather_start_layout_items?.length;
    const areasSections = usesFreeLayout
      ? []
      : [
          createAreasSection(
            visibleAreas,
            groupByFloors,
            hass,
            hiddenHeadings.has('areas'),
            hiddenHeadings.has('areas_other')
          ),
        ].flat();
    // Custom cards of the areas section join the last section with area cards
    // below; without any area card they get their own section.
    const areaExtras = renderParsedCustomCards(customCardsBySection.get('areas') || [], 'subtitle');
    if (areaExtras.length > 0 && !areasSections.some(hasAreaCard)) {
      areasSections.push({
        type: 'grid',
        cards: [
          ...(hiddenHeadings.has('areas')
            ? []
            : [
                {
                  type: 'heading',
                  heading: localize('sections.areas'),
                  heading_style: 'title' as const,
                  icon: 'mdi:floor-plan',
                },
              ]),
          ...areaExtras,
        ],
      });
    }

    const customBadges = (dashboardConfig.custom_badges || [])
      .filter((b) => b.parsed_config)
      .map((b) => b.parsed_config as LovelaceBadgeConfig);
    const powerBadges: LovelaceBadgeConfig[] = [];
    const powerEntity = dashboardConfig.power_badge_entity;
    if (!houseStatus && powerEntity && hass.states[powerEntity]) {
      powerBadges.push({
        type: 'entity',
        entity: powerEntity,
        show_name: false,
        color: 'orange',
      });
    }

    const nowPlayingBadges =
      dashboardConfig.show_now_playing_badge === true
        ? createNowPlayingBadges(Registry.getVisibleEntityIdsForDomain('media_player'))
        : [];
    // The weather block of the house status already shows sunrise and sunset.
    const sunInWeather =
      houseStatus &&
      !!weatherEntity &&
      dashboardConfig.show_weather !== false &&
      dashboardConfig.show_sun_tiles !== false &&
      getWeatherStartWeatherMode(dashboardConfig) === 'compact_hourly';
    const sunBadges =
      dashboardConfig.show_sun_badge === true && !sunInWeather && hass.states['sun.sun'] ? createSunBadges() : [];

    const overviewBadges = [
      ...personBadges,
      ...powerBadges,
      ...createUnavailableBadge(dashboardConfig),
      ...nowPlayingBadges,
      ...sunBadges,
      ...createUpdatesBadge(dashboardConfig),
      ...customBadges,
    ];

    const applyVisibility = (key: SectionKey, section: LovelaceSectionConfig | null): LovelaceSectionConfig | null => {
      if (!section) return null;
      return withSectionVisibility(section, dashboardConfig.section_visibility?.[key]);
    };
    const decorateBlock = (key: SectionKey, section: LovelaceSectionConfig | null): LovelaceSectionConfig | null => {
      const assigned = customCardsBySection.get(key);
      // Media, timers and updates hide themselves while idle. Assigned custom
      // cards must stay, so then only the generated cards hide.
      if (section?.visibility && assigned?.length) section = { ...section, visibility: undefined };
      let result = applyVisibility(key, section);
      if (!result && assigned?.length && !isSectionHiddenByConfig(key, dashboardConfig)) {
        const meta = SECTION_META_BY_KEY.get(key);
        if (meta) {
          result = attachCustomCardsToSection(null, assigned, {
            title: localize(meta.labelKey),
            icon: meta.icon,
            showHeading: !hiddenHeadings.has(key as HeadingKey),
          });
          if (result) result = withSectionVisibility(result, dashboardConfig.section_visibility?.[key]);
          return result;
        }
      }
      return attachCustomCardsToSection(result, assigned || []);
    };
    // Favorites repeat no status tile, unless some users do not see that tile.
    const userRules = dashboardConfig.section_visible_users ?? {};
    const statusEntities =
      houseStatus && !userRules.clock && !userRules.alarm
        ? Object.values(getHouseStatusEntities(hass, dashboardConfig)).flat()
        : [];
    const favoritesConfig = statusEntities.length
      ? {
          ...dashboardConfig,
          favorite_entities: dashboardConfig.favorite_entities?.filter((id) => !statusEntities.includes(id)),
        }
      : dashboardConfig;
    const layoutItems = dashboardConfig.weather_start_layout_items;
    const favoritesVisible =
      !userRules.favorites &&
      !dashboardConfig.section_visibility?.overview &&
      (!layoutItems?.length || layoutItems.some((item) => item.type === 'favorites'));
    const additionalBlocks: Partial<Record<WeatherStartKey, LovelaceSectionConfig | null>> = {
      ...(houseStatus
        ? {
            clock: createHouseStatusSection(
              hass,
              dashboardConfig,
              weatherEntity ?? null,
              persons.map((person) => person.entity_id)
            ),
            date: null,
            ...(houseStatusShowsSummaries(dashboardConfig) ? { summaries: null } : {}),
          }
        : {}),
      favorites: applyVisibility('overview', createFavoritesSection(hass, favoritesConfig)),
      alarm: houseStatus ? null : applyVisibility('overview', createAlarmSection(hass, dashboardConfig)),
      house_mode: applyVisibility('overview', createHouseModeSection(dashboardConfig)),
      search: applyVisibility('overview', createSearchSection(showSearchCard)),
      overview: decorateBlock(
        'overview',
        createCustomCardsSection(
          customCardsBySection.get('overview') || [],
          localize('sections.overview'),
          'mdi:overscan',
          hiddenHeadings.has('overview')
        )
      ),
      weather_details: decorateBlock(
        'weather',
        dashboardConfig.weather_sensors?.length ||
          dashboardConfig.pollen_entities?.length ||
          customCardsBySection.get('weather')?.length
          ? createWeatherSection(
              weatherEntity ?? null,
              dashboardConfig.show_weather !== false,
              dashboardConfig.weather_sensors || [],
              hiddenHeadings.has('weather'),
              dashboardConfig.pollen_entities || []
            )
          : null
      ),
      energy: decorateBlock(
        'energy',
        createEnergySection(
          dashboardConfig.show_energy !== false,
          dashboardConfig.energy_link_dashboard !== false,
          dashboardConfig.show_energy_distribution_card !== false,
          hiddenHeadings.has('energy')
        )
      ),
      plants: decorateBlock(
        'plants',
        createPlantsSection(hass, dashboardConfig.show_plants_section === true, hiddenHeadings.has('plants'))
      ),
      agenda: decorateBlock(
        'agenda',
        createAgendaSection(
          hass,
          dashboardConfig.show_agenda_section === true,
          dashboardConfig.agenda_calendar_entities,
          hiddenHeadings.has('agenda')
        )
      ),
      todos: decorateBlock(
        'todos',
        createTodosSection(
          hass,
          dashboardConfig.show_todos_section === true,
          dashboardConfig.todos_entities,
          hiddenHeadings.has('todos'),
          dashboardConfig.hide_completed_todos === true
        )
      ),
      persons: decorateBlock(
        'persons',
        createPersonsSection(
          hass,
          dashboardConfig.show_persons_section === true,
          hiddenHeadings.has('persons'),
          dashboardConfig.battery_critical_threshold
        )
      ),
      vacuums: decorateBlock(
        'vacuums',
        createVacuumsSection(hass, dashboardConfig.show_vacuums_section === true, hiddenHeadings.has('vacuums'))
      ),
      maintenance: decorateBlock(
        'maintenance',
        createMaintenanceSection(
          hass,
          dashboardConfig.show_maintenance_section === true,
          hiddenHeadings.has('maintenance')
        )
      ),
      quick_actions: decorateBlock(
        'quick_actions',
        createQuickActionsSection(hass, dashboardConfig, hiddenHeadings.has('quick_actions'))
      ),
      media: decorateBlock(
        'media',
        createMediaSection(
          hass,
          dashboardConfig.show_media_section === true,
          hiddenHeadings.has('media'),
          favoritesVisible ? favoritesConfig.favorite_entities : []
        )
      ),
      timers: decorateBlock(
        'timers',
        createTimersSection(hass, dashboardConfig.show_timers_section === true, hiddenHeadings.has('timers'))
      ),
      activity: decorateBlock(
        'activity',
        createActivitySection(hass, dashboardConfig.show_activity_section === true, hiddenHeadings.has('activity'))
      ),
      alerts: decorateBlock('alerts', createAlertsSection(dashboardConfig)),
      waste: decorateBlock('waste', createWasteSection(hass, dashboardConfig, hiddenHeadings.has('waste'))),
    };

    const overviewSections = usesFreeLayout
      ? createWeatherStartSectionsFromItems(
          dashboardConfig.weather_start_layout_items ?? [],
          weatherEntity ?? null,
          visibleAreas,
          dashboardConfig,
          hass,
          additionalBlocks
        )
      : createWeatherStartSections(
          weatherEntity ?? null,
          areasSections,
          createCustomCardsSection(
            customCardsBySection.get('custom_cards') || [],
            dashboardConfig.custom_cards_heading,
            dashboardConfig.custom_cards_icon,
            hiddenHeadings.has('custom_cards')
          ),
          createCustomSectionsArray(dashboardConfig.custom_sections || [], hiddenHeadings.has('custom_sections')),
          dashboardConfig,
          hass,
          getWeatherStartOrder(dashboardConfig),
          dashboardConfig.weather_start_blocks_config ?? {},
          additionalBlocks
        );
    if (areaExtras.length > 0) {
      for (let index = overviewSections.length - 1; index >= 0; index--) {
        if (!hasAreaCard(overviewSections[index])) continue;
        overviewSections[index].cards?.push(...areaExtras);
        break;
      }
    }
    const totalCards = overviewSections.reduce((sum, s) => sum + (s.cards?.length || 0), 0);
    timeEnd('overview-generate');
    debugLog(`Weather start: ${overviewSections.length} sections, ${totalCards} cards, ${personBadges.length} badges`);

    return createOverviewView(overviewSections, overviewBadges, dashboardConfig);
  }
}

customElements.define('ll-strategy-dashboard-strategy-view-overview', Simon42ViewOverviewStrategy);
