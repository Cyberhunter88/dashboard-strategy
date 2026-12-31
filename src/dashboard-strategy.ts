// ====================================================================
// SIMON42 DASHBOARD STRATEGY — Main Entry Point
// ====================================================================
// Minimal entry point for fast custom element registration.
// Cards, views, and heavy dependencies are lazy-loaded in generate().
// This ensures customElements.define() runs before HA's 5s timeout.
// ====================================================================

import type { HomeAssistant } from './types/homeassistant';
import type { Simon42StrategyConfig } from './types/strategy';
import type { LovelaceConfig, LovelaceSectionConfig, LovelaceViewConfig } from './types/lovelace';
import type { RoomSectionStrategyConfig } from './sections/RoomSection';
import { isRoomViewVisible } from './utils/room-visibility';
import { normalizeStrategyConfig } from './utils/strategy-config';
import { registerCustomStrategy, type CustomStrategyEntry } from './utils/custom-strategy-registry';

const STRATEGY_VERSION = '1.56.2'; // synchronized from package.json

declare let __webpack_public_path__: string;
declare let __webpack_get_script_filename__: (chunkId: number | string) => string;

// HA can import this resource while an unrelated card is the last script in
// the document. Find this entry's URL instead of relying on Webpack's 'auto'
// public path, which would request chunks from that other card's directory.
const entryName = 'dashboard-strategy.js';
const entryUrls = [
  document.currentScript instanceof HTMLScriptElement ? document.currentScript.src : '',
  ...Array.from(performance.getEntriesByType('resource'), (entry) => entry.name).reverse(),
  ...Array.from(document.querySelectorAll<HTMLScriptElement>('script[src]'), (script) => script.src).reverse(),
];
for (const candidate of entryUrls) {
  if (!candidate) continue;
  const url = new URL(candidate, document.baseURI);
  if (url.origin === location.origin && url.pathname.endsWith(`/${entryName}`)) {
    // Webpack consumes this assignment while generating async chunk requests.
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    __webpack_public_path__ = url.href.slice(0, url.href.lastIndexOf('/') + 1);
    break;
  }
}

// Home Assistant serves Marketplace/HACS files with a long-lived cache policy.
// The entry resource carries the installer's `?v=`/`hacstag` cache buster, but
// Webpack's lazy chunks did not.
// Keep emitted filenames unchanged while versioning every chunk request as well.
const getChunkScriptFilename = __webpack_get_script_filename__;
__webpack_get_script_filename__ = (chunkId) => `${getChunkScriptFilename(chunkId)}?v=${STRATEGY_VERSION}`;

const DEBUG = new URLSearchParams(window.location.search).has('s42_debug');
const T0 = performance.now();
const t = (label: string) => {
  if (DEBUG) console.log(`[s42-timing] ${label}: ${(performance.now() - T0).toFixed(0)}ms`);
};
let generateCallCount = 0;

type StrategyGenerator = {
  generate(config: Record<string, unknown>, hass: HomeAssistant): Promise<LovelaceViewConfig>;
};

// Start loading all runtime chunks IMMEDIATELY. The two loader modules avoid
// creating one mostly-empty async chunk for every card and view module.
const modulesPromise = Promise.all([import('./loaders/core-modules'), import('./loaders/view-modules')]).catch(
  (error: unknown) => {
    const detail = error instanceof Error ? `: ${error.message}` : '';
    throw new Error(`Dashboard Strategy runtime modules could not be loaded${detail}`);
  }
);

function getStrategy(tag: string): StrategyGenerator {
  const strategy = customElements.get(tag) as (CustomElementConstructor & Partial<StrategyGenerator>) | undefined;
  if (!strategy || typeof strategy.generate !== 'function') {
    throw new Error(`Dashboard Strategy module registration missing: ${tag}`);
  }
  return strategy as CustomElementConstructor & StrategyGenerator;
}

// Attach a rejection handler immediately so an early network failure does not
// surface as an unhandled promise rejection before Home Assistant calls generate().
void modulesPromise
  .then(() => {
    t('all chunks loaded');
  })
  .catch(() => undefined);

class Simon42DashboardStrategy extends HTMLElement {
  // HA 2026.7+: tell the dashboard picker/runtime which registry updates
  // require regeneration. This matches the data the singleton Registry tracks.
  static registryDependencies = ['entities', 'devices', 'areas', 'floors'] as const;

  // HA 2026.5+: suggested title/icon when creating a new dashboard from the UI.
  static getCreateSuggestions(): { title: string; icon: string } {
    return { title: 'Dashboard Strategy', icon: 'mdi:view-dashboard' };
  }

  static async generate(config: Simon42StrategyConfig, hass: HomeAssistant): Promise<LovelaceConfig> {
    config = normalizeStrategyConfig(config);
    generateCallCount++;
    t(`generate() called (#${generateCallCount})`);

    const [runtime] = await modulesPromise;
    t('modules ready');

    const {
      Registry,
      getVisibleAreasFromHass,
      loadLanguage,
      localize,
      normalizeAreasDisplay,
      withUnavailableEntitiesHidden,
      applyViewVisibility,
      insertCustomViews,
      resolveCustomViews,
      applyDesign,
      isUtilityViewEnabled,
      resolveAutomaticFeatures,
      applyDashboardLabelExclusion,
      toView,
      withValidContent,
      buildViewErrorView,
    } = runtime;
    // One broken view must not take the whole dashboard with it.
    const safely = async (build: () => Promise<LovelaceViewConfig>): Promise<LovelaceViewConfig> => {
      try {
        return withUnavailableEntitiesHidden(withValidContent(await build()), config);
      } catch (error) {
        return buildViewErrorView(error);
      }
    };
    t('imports done');

    // Strict no_dboard rule: drop labeled entities from every entity option
    // before any view or the Registry sees the config.
    config = applyDashboardLabelExclusion(config, hass);

    // Non-English translations are separate chunks; load before views are resolved.
    await loadLanguage(hass);
    t('language ready');

    Registry.initialize(hass, config);
    t('registry initialized');

    // Resolve only capability-aware defaults. Explicit user values remain
    // authoritative, while generated views can react to the live HA setup.
    config = resolveAutomaticFeatures(config, hass);
    Registry.initialize(hass, config);
    t('automatic features resolved');

    const normalizedAreasDisplay = normalizeAreasDisplay(Object.values(hass.areas), config.areas_display);
    const visibleAreas = getVisibleAreasFromHass(hass, normalizedAreasDisplay, config.use_default_area_sort);
    const roomAreas = visibleAreas.filter((area) => isRoomViewVisible(config, hass, area.area_id));

    const showSummaryViews = config.show_summary_views === true;
    const showRoomViews = config.show_room_views === true;
    const showCctvView = config.show_cctv_view === true;
    const showMaintenanceView = config.show_maintenance_view === true;
    const navItems = new Set(normalizedAreasDisplay?.nav_items || []);
    // Pre-resolve ALL views upfront (like HA's Home Panel does)
    const overviewConfig = await safely(() =>
      getStrategy('ll-strategy-dashboard-strategy-view-overview').generate({ dashboardConfig: config }, hass)
    );
    t('overview resolved');

    // Only resolve utility views for enabled summaries
    const utilityViewDefs = [
      {
        enabled: isUtilityViewEnabled(config, 'lights'),
        title: localize('views.lights'),
        path: 'lights',
        icon: 'mdi:lamps',
        resolve: () => getStrategy('ll-strategy-dashboard-strategy-view-lights').generate({ config }, hass),
      },
      {
        enabled: isUtilityViewEnabled(config, 'covers'),
        title: localize('views.covers'),
        path: 'covers',
        icon: 'mdi:blinds-horizontal',
        resolve: () =>
          getStrategy('ll-strategy-dashboard-strategy-view-covers').generate(
            { device_classes: ['awning', 'blind', 'curtain', 'shade', 'shutter', 'window'], config },
            hass
          ),
      },
      {
        enabled: isUtilityViewEnabled(config, 'security'),
        title: localize('views.security'),
        path: 'security',
        icon: 'mdi:security',
        resolve: () => getStrategy('ll-strategy-dashboard-strategy-view-security').generate({ config }, hass),
      },
      {
        enabled: isUtilityViewEnabled(config, 'batteries'),
        title: localize('views.batteries'),
        path: 'batteries',
        icon: 'mdi:battery-alert',
        resolve: () => getStrategy('ll-strategy-dashboard-strategy-view-batteries').generate({ config }, hass),
      },
      {
        enabled: isUtilityViewEnabled(config, 'climate'),
        title: localize('views.climate'),
        path: 'climate',
        icon: 'mdi:thermostat',
        resolve: () => getStrategy('ll-strategy-dashboard-strategy-view-climate').generate({ config }, hass),
      },
      {
        enabled: config.show_energy_view === true,
        title: localize('views.energy'),
        path: 'energy',
        icon: 'mdi:lightning-bolt',
        resolve: () => getStrategy('ll-strategy-dashboard-strategy-view-energy').generate({ config }, hass),
      },
      {
        enabled: showCctvView,
        title: localize('views.cctv'),
        path: 'cctv',
        icon: 'mdi:cctv',
        resolve: () => getStrategy('ll-strategy-dashboard-strategy-view-cctv').generate({ config }, hass),
      },
      {
        enabled: showMaintenanceView,
        title: localize('views.maintenance'),
        path: 'maintenance',
        icon: 'mdi:wrench-outline',
        resolve: () => getStrategy('ll-strategy-dashboard-strategy-view-maintenance').generate({ config }, hass),
      },
    ];

    const enabledDefs = utilityViewDefs.filter((d) => d.enabled);
    const utilityConfigs = await Promise.all(enabledDefs.map((d) => safely(async () => d.resolve())));
    t('utility views resolved');

    const roomStrategy = getStrategy('ll-strategy-dashboard-strategy-view-room');
    const roomConfigs = await Promise.all(
      roomAreas.map((area) => {
        const areaOptions = config.areas_options?.[area.area_id];
        return safely(
          async () =>
            toView(areaOptions?.view_override?.parsed_config) ??
            roomStrategy.generate(
              {
                area,
                groups_options: areaOptions?.groups_options || {},
                custom_cards: areaOptions?.custom_cards || [],
                dashboardConfig: config,
              },
              hass
            )
        );
      })
    );
    t(`${roomAreas.length} room views resolved`);

    const views: LovelaceViewConfig[] = [
      {
        title: localize('views.overview'),
        path: 'home',
        icon: 'mdi:home',
        ...overviewConfig,
      },
      ...enabledDefs.map((def, i) => ({
        title: def.title,
        path: def.path,
        icon: def.icon,
        subview: !showSummaryViews,
        ...utilityConfigs[i],
      })),
      ...roomAreas.map((area, i) => ({
        ...roomConfigs[i],
        title: area.name,
        path: area.area_id,
        icon: area.icon || 'mdi:floor-plan',
        subview: !showRoomViews && !navItems.has(area.area_id),
      })),
    ];

    const customViews = config.custom_views || [];
    const ownViews = await resolveCustomViews(customViews, hass);
    insertCustomViews(
      views,
      customViews,
      await Promise.all(
        ownViews.map(async (view) => {
          const { title, path, icon } = view;
          return { ...(await safely(async () => view)), title, path, icon };
        })
      )
    );
    t('custom views resolved');

    t(`generate() done — ${views.length} views`);

    return {
      title: localize('dashboard.title'),
      views: views.map((view) => applyViewVisibility(applyDesign(view, config), config)),
    };
  }

  static async getConfigElement(): Promise<HTMLElement> {
    const [, translations] = await Promise.all([
      import('./editor/StrategyEditor'),
      import('./editor/editor-translations'),
    ]);
    // Show the editor in the user's language right away instead of English first.
    await translations.editorTranslationsReady;
    await customElements.whenDefined('dashboard-strategy-editor');
    return document.createElement('dashboard-strategy-editor');
  }
}

/**
 * HA 2026.11+ section strategy `custom:dashboard-strategy-room`: one generated
 * room as a section that any manual sections dashboard can embed via
 * "Automatic section" → "Community sections".
 */
class DashboardStrategyRoomSection extends HTMLElement {
  static async generate(config: RoomSectionStrategyConfig, hass: HomeAssistant): Promise<LovelaceSectionConfig> {
    const [runtime] = await modulesPromise;
    const { areaId, showHeading, dashboardConfig: rawConfig } = runtime.splitRoomSectionConfig(config);
    let dashboardConfig = runtime.applyDashboardLabelExclusion(normalizeStrategyConfig(rawConfig), hass);
    await runtime.loadLanguage(hass);
    runtime.Registry.initialize(hass, dashboardConfig);
    dashboardConfig = runtime.resolveAutomaticFeatures(dashboardConfig, hass);
    runtime.Registry.initialize(hass, dashboardConfig);

    const area = areaId ? hass.areas[areaId] : undefined;
    if (!area) return runtime.buildMissingAreaSection(areaId);

    const areaOptions = dashboardConfig.areas_options?.[area.area_id];
    const view = await getStrategy('ll-strategy-dashboard-strategy-view-room').generate(
      {
        area,
        groups_options: areaOptions?.groups_options || {},
        custom_cards: areaOptions?.custom_cards || [],
        dashboardConfig,
      },
      hass
    );
    return runtime.buildRoomSection(
      runtime.withUnavailableEntitiesHidden(runtime.withValidContent(view), dashboardConfig),
      area,
      showHeading
    );
  }

  static async getStubConfig(hass: HomeAssistant): Promise<RoomSectionStrategyConfig> {
    const [runtime] = await modulesPromise;
    const area = runtime.pickStubArea(hass);
    return { type: runtime.ROOM_SECTION_STRATEGY_TYPE, ...(area ? { area } : {}) };
  }

  static async getConfigElement(): Promise<HTMLElement> {
    await import('./editor/RoomSectionEditor');
    return document.createElement('dashboard-strategy-room-section-editor');
  }
}

// Register strategy custom elements IMMEDIATELY — no heavy imports needed.
// This ensures HA's 5-second timeout is satisfied even on slow networks.
customElements.define('ll-strategy-dashboard-strategy', Simon42DashboardStrategy);
customElements.define('ll-strategy-section-dashboard-strategy-room', DashboardStrategyRoomSection);

declare global {
  interface Window {
    customStrategies?: CustomStrategyEntry[];
  }
}

const DOCUMENTATION_URL = 'https://github.com/Cyberhunter88/dashboard-strategy';
const customStrategies = (window.customStrategies = window.customStrategies || []);
registerCustomStrategy(customStrategies, {
  type: 'dashboard-strategy',
  strategyType: 'dashboard',
  name: 'Dashboard Strategy',
  description: 'Automatically generated dashboard from areas, devices and entities with summaries and room views.',
  documentationURL: DOCUMENTATION_URL,
});
registerCustomStrategy(customStrategies, {
  type: 'dashboard-strategy-room',
  strategyType: 'section',
  name: 'Dashboard Strategy: Room',
  description: 'One room generated like a Dashboard Strategy room view: lights, climate, covers, media and more.',
  documentationURL: DOCUMENTATION_URL,
});

// Keep the version literal in the production bundle: the CI artifact check
// validates this exact marker before the release is published.
console.log(`Dashboard Strategy v${STRATEGY_VERSION} loaded`);
