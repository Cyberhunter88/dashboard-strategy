import { html, type TemplateResult } from 'lit';
import { localize } from '../../utils/localize';
import type { OptionPanelHost } from './option-panel-host';
import { renderRoomVisibilityPanel, renderUserVisibilityPanel } from './VisibilityPanels';

export interface ViewsPanelOptions {
  showSummaryViews: boolean;
  showRoomViews: boolean;
  showCctvView: boolean;
  cctvShowActivity: boolean;
  showCameraEvents: boolean;
  showCamerasInSecurity: boolean;
  showMaintenanceActivity: boolean;
  showEnergyView: boolean;
  showMaintenanceView: boolean;
  checkbox: (id: string, label: string, checked: boolean, change: (checked: boolean) => void) => TemplateResult;
  change: (key: string, checked: boolean, defaultValue?: boolean) => void;
}

export function renderViewsPanel(options: ViewsPanelOptions): TemplateResult {
  const row = (id: string, key: string, checked: boolean, defaultValue = false): TemplateResult => html`
    ${options.checkbox(id, localize(`editor.${key}`), checked, (value) => options.change(key, value, defaultValue))}
    <div class="description">${localize(`editor.${key}_desc`)}</div>
  `;
  return html`<div class="section">
    ${row('show-summary-views', 'show_summary_views', options.showSummaryViews)}
    ${row('show-room-views', 'show_room_views', options.showRoomViews)}
    ${row('show-energy-view', 'show_energy_view', options.showEnergyView)}
    ${row('show-cctv-view', 'show_cctv_view', options.showCctvView)}
    ${row('cctv-show-activity', 'cctv_show_activity', options.cctvShowActivity)}
    ${row('show-camera-events', 'show_camera_events', options.showCameraEvents)}
    ${row('show-cameras-in-security', 'show_cameras_in_security', options.showCamerasInSecurity)}
    ${row('show-maintenance-view', 'show_maintenance_view', options.showMaintenanceView)}
    ${row('show-maintenance-activity', 'show_maintenance_activity', options.showMaintenanceActivity, true)}
  </div>`;
}

/** The views panel including the per-view and per-room visibility rules. */
export function renderViewsSection(host: OptionPanelHost): TemplateResult {
  const config = host.config;
  const showSummaryViews = config.show_summary_views === true;
  const showRoomViews = config.show_room_views === true;
  const showCctvView = config.show_cctv_view === true;
  const cctvShowActivity = config.cctv_show_activity === true;
  const showCameraEvents = config.show_camera_events ?? cctvShowActivity;
  const showCamerasInSecurity = config.show_cameras_in_security === true;
  const showMaintenanceView = config.show_maintenance_view !== false;
  const showMaintenanceActivity = config.show_maintenance_activity !== false;
  const showEnergyView = config.show_energy_view === true;

  return html`${renderViewsPanel({
    showSummaryViews,
    showRoomViews,
    showCctvView,
    cctvShowActivity,
    showCameraEvents,
    showCamerasInSecurity,
    showMaintenanceView,
    showMaintenanceActivity,
    showEnergyView,
    checkbox: host.checkbox,
    change: (key, checked, defaultValue = false) => {
      if (key === 'show_camera_events') {
        host.update((next) => Object.assign(next, { show_camera_events: checked }));
      } else if (key === 'cctv_show_activity' && config.show_camera_events === undefined) {
        host.update((next) => Object.assign(next, { cctv_show_activity: checked, show_camera_events: false }));
      } else {
        host.toggle(key, checked, defaultValue);
      }
    },
  })}${renderRoomVisibilityPanel(host.editor)}${renderUserVisibilityPanel(host.editor)}`;
}
