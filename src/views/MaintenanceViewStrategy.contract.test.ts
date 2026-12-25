// ============================================================================
// Tests — Maintenance View Strategy + shared maintenance collectors
// ============================================================================
// Locks down the maintenance contracts: a device is only "unavailable"
// when ALL of its visible entities are unavailable (one tile per device),
// orphan entities are checked individually, categorized update entities
// (Shelly firmware = config etc.) still count, the built-in admin cards
// live in a sidebar gated to HA >= 2026.3 (with a tiles fallback for
// older frontends), the live card leads the view, and the count matches
// the view contents.
// ============================================================================

import { describe, it, expect, beforeEach } from 'vitest';

import {
  buildMaintenanceView,
  buildAdminCards,
  buildMaintenanceSidebar,
  buildMaintenanceActivitySection,
} from './MaintenanceViewStrategy';
import {
  buildMaintenanceScan,
  countMaintenanceItems,
  haVersionAtLeast,
  listCriticalBatteries,
  listUnavailableBlocks,
  pendingUpdateIds,
} from '../utils/maintenance-utils';
import { Registry } from '../Registry';
import { makeHass, type HassFixtureSpec } from '../../tests/fixtures/hass';
import type { HomeAssistant } from '../types/homeassistant';
import type { LovelaceCardConfig, LovelaceSectionConfig } from '../types/lovelace';

function maintenanceSpec(): HassFixtureSpec {
  return {
    areas: [{ area_id: 'wohnzimmer', name: 'Wohnzimmer' }],
    devices: [
      { id: 'dev_dead', area_id: 'wohnzimmer', name: 'Toter Sensor' },
      { id: 'dev_half', area_id: 'wohnzimmer', name: 'Halbtotes Gerät' },
    ],
    entities: [
      // Fully unavailable device → exactly ONE tile
      { entity_id: 'sensor.dead_temp', device_id: 'dev_dead', state: 'unavailable' },
      { entity_id: 'sensor.dead_humidity', device_id: 'dev_dead', state: 'unavailable' },
      // Partially unavailable device → NOT flagged
      { entity_id: 'sensor.half_temp', device_id: 'dev_half', state: 'unavailable' },
      { entity_id: 'sensor.half_humidity', device_id: 'dev_half', state: '55' },
      // Orphan (no device) → flagged individually
      { entity_id: 'sensor.template_kaputt', state: 'unavailable', attributes: { friendly_name: 'Template kaputt' } },
      // Healthy entity
      { entity_id: 'light.wohnzimmer', area_id: 'wohnzimmer', state: 'on' },
      // Pending + up-to-date updates. The pending one carries a config
      // entity_category (like Shelly firmware updates) — it must count.
      { entity_id: 'update.core', state: 'on', entity_category: 'config' },
      { entity_id: 'update.frontend', state: 'off' },
      // Critical + healthy battery
      {
        entity_id: 'sensor.tuer_batterie',
        state: '7',
        attributes: { device_class: 'battery', unit_of_measurement: '%' },
      },
      {
        entity_id: 'sensor.fenster_batterie',
        state: '90',
        attributes: { device_class: 'battery', unit_of_measurement: '%' },
      },
    ],
  };
}

function initHass(spec: HassFixtureSpec = maintenanceSpec()): HomeAssistant {
  const hass = makeHass(spec);
  Registry.resetForTesting();
  Registry.initialize(hass, {});
  return hass;
}

function setHaVersion(hass: HomeAssistant, version: string): void {
  (hass.config as { version?: string }).version = version;
}

function cardsOf(section: LovelaceSectionConfig | null): LovelaceCardConfig[] {
  return section?.cards || [];
}

beforeEach(function resetRegistry() {
  Registry.resetForTesting();
});

describe('maintenance collectors', () => {
  const collect = (spec?: HassFixtureSpec) => {
    const hass = initHass(spec);
    return { hass, scan: buildMaintenanceScan(hass, {}) };
  };

  it('keeps pending updates that carry a config entity_category', () => {
    const { hass, scan } = collect();
    expect(pendingUpdateIds(hass, scan)).toEqual(['update.core']);
  });

  it('lists a fully unavailable device once and skips partially available ones', () => {
    const { hass, scan } = collect();
    expect(listUnavailableBlocks(hass, scan)).toEqual([
      { representativeId: 'sensor.dead_temp', name: 'Toter Sensor', areaName: 'Wohnzimmer' },
      { representativeId: 'sensor.template_kaputt', name: 'Template kaputt', areaName: null },
    ]);
  });

  it('lists only batteries below the critical threshold', () => {
    const { hass, scan } = collect();
    expect(listCriticalBatteries(hass, scan, {})).toEqual(['sensor.tuer_batterie']);
    expect(listCriticalBatteries(hass, scan, { battery_critical_threshold: 5 })).toEqual([]);
  });
});

describe('admin cards + sidebar (HA version gate)', () => {
  it('returns no admin cards when hass has no version (older HA)', () => {
    const hass = initHass();
    expect(buildAdminCards(hass)).toEqual([]);
    expect(buildMaintenanceSidebar(hass, {})).toBeUndefined();
  });

  it('puts repairs + updates + discovered-devices full-width into the sidebar on HA >= 2026.3', () => {
    const hass = initHass();
    setHaVersion(hass, '2026.7.1');
    const sidebar = buildMaintenanceSidebar(hass, {});
    const cards = sidebar?.sections?.[0]?.cards || [];
    expect(
      cards.map(function toType(c) {
        return c.type;
      })
    ).toEqual(['repairs', 'updates', 'discovered-devices']);
    expect(
      cards.every(function isFullWidth(c) {
        return c.hide_empty === true && c.grid_options?.columns === 'full';
      })
    ).toBe(true);
  });

  it('appends the HACS quick link to the sidebar when hacs is loaded', () => {
    const hass = initHass({ ...maintenanceSpec(), components: ['hacs'] });
    setHaVersion(hass, '2026.7.1');
    const cards = buildMaintenanceSidebar(hass, {})?.sections?.[0]?.cards || [];
    expect(cards[cards.length - 1].type).toBe('markdown');
  });
});

describe('haVersionAtLeast', () => {
  it('compares major.minor correctly', () => {
    const hass = initHass();
    const cfg = hass.config as { version?: string };
    cfg.version = '2026.3.0';
    expect(haVersionAtLeast(hass, 2026, 3)).toBe(true);
    cfg.version = '2026.2.5';
    expect(haVersionAtLeast(hass, 2026, 3)).toBe(false);
    cfg.version = '2027.1.0';
    expect(haVersionAtLeast(hass, 2026, 3)).toBe(true);
    cfg.version = undefined;
    expect(haVersionAtLeast(hass, 2026, 3)).toBe(false);
  });
});

describe('buildMaintenanceActivitySection', () => {
  it('scopes the logbook to exactly the reported entities', () => {
    const hass = initHass({ ...maintenanceSpec(), components: ['logbook'] });
    const cards = cardsOf(buildMaintenanceActivitySection(hass, {}));
    const logbook = cards.find(function isLogbook(c) {
      return c.type === 'logbook';
    });
    expect(logbook).toBeDefined();
    const ids: string[] = logbook?.target?.entity_id ?? [];
    // pending update + dead-device representative + orphan + critical battery …
    expect(ids).toContain('update.core');
    expect(ids).toContain('sensor.dead_temp');
    expect(ids).toContain('sensor.template_kaputt');
    expect(ids).toContain('sensor.tuer_batterie');
    // … but no healthy entities
    expect(ids).not.toContain('light.wohnzimmer');
    expect(ids).not.toContain('sensor.fenster_batterie');
  });

  it('hides without the logbook integration, when disabled, or when all clear', () => {
    const noLogbook = initHass();
    expect(buildMaintenanceActivitySection(noLogbook, {})).toBeNull();

    const withLogbook = initHass({ ...maintenanceSpec(), components: ['logbook'] });
    expect(buildMaintenanceActivitySection(withLogbook, { show_maintenance_activity: false })).toBeNull();

    const allClear = initHass({
      components: ['logbook'],
      entities: [{ entity_id: 'light.ok', state: 'on' }],
    });
    expect(buildMaintenanceActivitySection(allClear, {})).toBeNull();
  });

  it('renders in the sidebar after the admin cards', () => {
    const hass = initHass({ ...maintenanceSpec(), components: ['logbook'] });
    setHaVersion(hass, '2026.7.1');
    const sidebarIcons = (buildMaintenanceSidebar(hass, {})?.sections || []).map(function headingIcon(s) {
      return s.cards?.[0]?.icon ?? s.cards?.[0]?.type;
    });
    expect(sidebarIcons).toEqual(['repairs', 'mdi:history']);
  });
});

describe('buildMaintenanceView', () => {
  const leadingTypes = (sections: LovelaceSectionConfig[] | undefined) =>
    (sections || []).map((section) => section.cards?.[0]?.icon ?? section.cards?.[0]?.type);

  it('leads with the live card including updates when there is no sidebar', () => {
    const view = buildMaintenanceView(initHass(), {});
    expect(view.type).toBe('sections');
    expect(view.sidebar).toBeUndefined();
    expect(leadingTypes(view.sections)).toEqual(['custom:dashboard-strategy-maintenance-card']);
    expect(view.sections?.[0].cards?.[0].show_updates).toBe(true);
  });

  it('leaves updates to the sidebar on HA >= 2026.3', () => {
    const hass = initHass();
    setHaVersion(hass, '2026.7.1');
    const view = buildMaintenanceView(hass, {});
    expect(leadingTypes(view.sections)).toEqual(['custom:dashboard-strategy-maintenance-card']);
    expect(view.sections?.[0].cards?.[0]).not.toHaveProperty('show_updates');
    expect(leadingTypes(view.sidebar?.sections)).toEqual(['repairs']);
  });
});

describe('summary count parity (countMaintenanceItems)', () => {
  it('counts pending updates + unavailable device/orphan + critical batteries', () => {
    const hass = initHass();
    const scan = buildMaintenanceScan(hass, {});
    // 1 pending update (config category!) + 1 dead device + 1 dead orphan
    // + 1 critical battery
    expect(countMaintenanceItems(hass, scan, 20)).toBe(4);
  });

  it('respects the configurable critical threshold', () => {
    const hass = initHass();
    const scan = buildMaintenanceScan(hass, {});
    // Threshold 5: the 7% battery is no longer critical
    expect(countMaintenanceItems(hass, scan, 5)).toBe(3);
  });
});
