// ====================================================================
// VIEW STRATEGY — MAINTENANCE (Updates, Unavailable Devices, Batteries, Repairs)
// ====================================================================
// Admin-flavoured maintenance view behind the "Wartung" summary tile.
// Mirrors HA's Home strategy: the built-in repairs / updates /
// discovered-devices cards live in a right-hand SIDEBAR (HA >= 2026.3;
// the cards gate themselves to admins and hide when empty), together
// with a HACS quick link. Main content:
//   1. The live maintenance card: critical batteries, unavailable
//      devices, an all-clear message — and pending updates for
//      HA < 2026.3, which has no built-in updates card
//   2. Backup sensors and technical status
//   3. Without the sidebar: activity and the HACS link
// ====================================================================

import type { HomeAssistant } from '../types/homeassistant';
import type { Simon42StrategyConfig } from '../types/strategy';
import type {
  LovelaceViewConfig,
  LovelaceCardConfig,
  LovelaceSectionConfig,
  LovelaceViewSidebarConfig,
} from '../types/lovelace';
import { Registry } from '../Registry';
import { localize } from '../utils/localize';
import { defineViewStrategy } from './view-strategy-base';
import {
  buildMaintenanceScan,
  pendingUpdateIds,
  listUnavailableBlocks,
  criticalBatteryIds,
  haVersionAtLeast,
  getBackupEntityIds,
  getMaintenanceStatusEntityIds,
  type MaintenanceScan,
} from '../utils/maintenance-utils';

// -- Section builders (exported for unit tests) -------------------------

/** Small HACS quick link card — only when the integration is loaded. */
function hacsHintCard(hass: HomeAssistant): LovelaceCardConfig | null {
  if (!hass.config?.components?.includes('hacs')) return null;
  return {
    type: 'markdown',
    content: `🧩 ${localize('maintenance.hacs_hint')}\n\n[${localize('maintenance.hacs_open')}](/hacs)`,
  };
}

/**
 * HA built-in admin cards: repairs + updates + discovered devices, all
 * full width. They hide themselves for non-admins and when empty — but
 * the card TYPES only exist since HA 2026.3, so older frontends get
 * nothing here (an unknown card type would render as a red error card).
 */
export function buildAdminCards(hass: HomeAssistant): LovelaceCardConfig[] {
  if (!haVersionAtLeast(hass, 2026, 3)) return [];
  return [
    {
      type: 'repairs',
      hide_empty: true,
      grid_options: { columns: 'full' },
      tap_action: { action: 'navigate', navigation_path: '/config/repairs?historyBack=1' },
    },
    {
      type: 'updates',
      hide_empty: true,
      grid_options: { columns: 'full' },
      tap_action: { action: 'navigate', navigation_path: '/config/updates?historyBack=1' },
    },
    {
      type: 'discovered-devices',
      hide_empty: true,
      grid_options: { columns: 'full' },
    },
  ];
}

/** Logbook queries get heavy with long entity lists — bound it. */
const MAX_ACTIVITY_ENTITIES = 50;

/**
 * Activity log scoped to exactly the entities this view surfaces:
 * pending updates, unavailable devices (their representative entity)
 * and critical batteries. Opt-out via show_maintenance_activity;
 * auto-hides without the logbook integration or when nothing's wrong.
 */
export function buildMaintenanceActivitySection(
  hass: HomeAssistant,
  config: Simon42StrategyConfig,
  logbookRows?: number,
  scan: MaintenanceScan = buildMaintenanceScan(hass, config)
): LovelaceSectionConfig | null {
  if (config.show_maintenance_activity === false) return null;
  if (!hass.config?.components?.includes('logbook')) return null;

  const criticalThreshold = config.battery_critical_threshold ?? 20;
  const ids = new Set<string>([
    ...pendingUpdateIds(hass, scan),
    ...listUnavailableBlocks(hass, scan).map(function toRepresentative(block) {
      return block.representativeId;
    }),
    ...criticalBatteryIds(hass, scan, criticalThreshold),
  ]);
  if (ids.size === 0) return null;

  return {
    type: 'grid',
    cards: [
      {
        type: 'heading',
        heading: localize('maintenance.activity'),
        heading_style: 'title',
        icon: 'mdi:history',
      },
      {
        type: 'logbook',
        target: { entity_id: [...ids].slice(0, MAX_ACTIVITY_ENTITIES) },
        hours_to_show: 24,
        grid_options: { columns: 12, ...(logbookRows ? { rows: logbookRows } : {}) },
      },
    ],
  };
}

/**
 * Sidebar with the admin cards + HACS link + activity log —
 * HA-Home-style placement (HA puts repairs/updates/discovered in the
 * overview sidebar too). Only on HA >= 2026.3; older frontends have no
 * built-in cards to show, so everything stays in the main content there.
 */
export function buildMaintenanceSidebar(
  hass: HomeAssistant,
  config: Simon42StrategyConfig,
  scan?: MaintenanceScan
): LovelaceViewSidebarConfig | undefined {
  const adminCards = buildAdminCards(hass);
  if (adminCards.length === 0) return undefined;

  const cards: LovelaceCardConfig[] = [...adminCards];
  const hacsCard = hacsHintCard(hass);
  if (hacsCard) cards.push(hacsCard);

  const sections: LovelaceSectionConfig[] = [{ type: 'grid', cards }];
  const activitySection = buildMaintenanceActivitySection(hass, config, 8, scan);
  if (activitySection) sections.push(activitySection);

  return {
    sections,
    content_label: localize('maintenance.content_label'),
    sidebar_label: localize('maintenance.sidebar_label'),
  };
}

/** Backup sensors are discovered by semantic name, never by personal IDs. */
export function buildBackupSection(hass: HomeAssistant): LovelaceSectionConfig | null {
  const backupIds = getBackupEntityIds(hass);
  if (backupIds.length === 0) return null;

  return {
    type: 'grid',
    cards: [
      {
        type: 'heading',
        heading: localize('maintenance.backups'),
        heading_style: 'title',
        icon: 'mdi:backup-restore',
      },
      ...backupIds.map((entityId) => ({
        type: 'tile' as const,
        entity: entityId,
        vertical: false,
        state_content: ['state', 'last_changed'],
      })),
    ],
  };
}

/** Small, non-sensitive technical status block for the maintenance view. */
export function buildTechnicalStatusSection(hass: HomeAssistant): LovelaceSectionConfig | null {
  const statusIds = getMaintenanceStatusEntityIds(hass);
  if (statusIds.length === 0) return null;

  return {
    type: 'grid',
    cards: [
      {
        type: 'heading',
        heading: localize('maintenance.technical_status'),
        heading_style: 'title',
        icon: 'mdi:server-network',
      },
      ...statusIds.map((entityId) => ({
        type: 'tile' as const,
        entity: entityId,
        vertical: false,
        state_content: ['state', 'last_changed'],
      })),
    ],
  };
}

export function buildMaintenanceView(hass: HomeAssistant, config: Simon42StrategyConfig): LovelaceViewConfig {
  // One registry scan for every section of this view.
  const scan = buildMaintenanceScan(hass, config);
  const sidebar = buildMaintenanceSidebar(hass, config, scan);
  const sections: LovelaceSectionConfig[] = [];

  // Batteries and devices fail between two generations, so this card lists
  // them live. Updates only without the sidebar (built-in updates card).
  sections.push({
    type: 'grid',
    column_span: 2,
    cards: [
      {
        type: 'custom:dashboard-strategy-maintenance-card',
        config,
        ...(sidebar ? {} : { show_updates: true }),
        grid_options: { columns: 'full', rows: 'auto' },
      },
    ],
  });

  const backupSection = buildBackupSection(hass);
  if (backupSection) sections.push(backupSection);

  const technicalStatusSection = buildTechnicalStatusSection(hass);
  if (technicalStatusSection) sections.push(technicalStatusSection);

  // Without the sidebar, activity + HACS link trail the main content
  if (!sidebar) {
    const activitySection = buildMaintenanceActivitySection(hass, config, undefined, scan);
    if (activitySection) sections.push(activitySection);
    const hacsCard = hacsHintCard(hass);
    if (hacsCard) sections.push({ type: 'grid', cards: [hacsCard] });
  }

  return {
    type: 'sections',
    max_columns: 2,
    sections,
    ...(sidebar ? { sidebar } : {}),
  };
}

// -- Strategy element ----------------------------------------------------

async function generateMaintenanceView(
  config: { config?: Simon42StrategyConfig },
  hass: HomeAssistant
): Promise<LovelaceViewConfig> {
  // Ensure Registry is initialized (idempotent — no-op if already done)
  Registry.initialize(hass, config.config || {});
  return buildMaintenanceView(hass, config.config || {});
}

defineViewStrategy('ll-strategy-dashboard-strategy-view-maintenance', generateMaintenanceView);
