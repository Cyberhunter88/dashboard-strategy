// ====================================================================
// Custom views — own YAML views and references to other dashboards
// ====================================================================

import type { AreaRegistryEntry } from '../../types/registries';
import type { CustomView, Simon42StrategyConfig } from '../../types/strategy';
import { localize } from '../../utils/localize';
import { withParsedYaml, withYaml } from '../editor-yaml';
import type { CustomViewsPanelHost, RefDashboardOption } from '../panels/CustomViewsPanel';
import { EditorController } from './editor-controller';

export class CustomViewsController extends EditorController implements CustomViewsPanelHost {
  _refDashboards: RefDashboardOption[] | null = null;
  private _refDashboardsLoading = false;

  _getSortedAreas(): AreaRegistryEntry[] {
    return this.editor._getSortedAreas();
  }

  _addCustomView = (): void => {
    const customViews: CustomView[] = [...(this._config.custom_views || [])];
    customViews.push({
      title: localize('editor.new_view'),
      path: `custom-view-${customViews.length + 1}`,
      icon: 'mdi:card-text-outline',
      yaml: '',
      parsed_config: undefined,
    } as CustomView);

    const newConfig: Simon42StrategyConfig = { ...this._config, custom_views: customViews };
    this._applyConfig(newConfig);
  };

  _addCustomRefView = (): void => {
    const customViews: CustomView[] = [...(this._config.custom_views || [])];
    customViews.push({ title: '', path: '', icon: '', ref_dashboard: '', ref_view: '' });
    const newConfig = { ...this._config, custom_views: customViews };
    this._applyConfig(newConfig);
    void this._loadRefDashboards();
  };

  async _loadRefDashboards(): Promise<void> {
    if (this._refDashboardsLoading || !this._hass) return;
    this._refDashboardsLoading = true;
    const options: RefDashboardOption[] = [];
    try {
      const list = await this._hass.callWS<Array<{ url_path: string; title: string }>>({
        type: 'lovelace/dashboards/list',
      });
      const candidates = [
        { url_path: 'lovelace', title: localize('editor.ref_default_dashboard') },
        ...list.filter((dashboard) => dashboard.url_path && dashboard.url_path !== 'lovelace'),
      ];
      await Promise.all(
        candidates.map(async (candidate) => {
          try {
            const config = await this._hass!.callWS<{
              views?: Array<Record<string, unknown>>;
              strategy?: unknown;
            }>({
              type: 'lovelace/config',
              url_path: candidate.url_path === 'lovelace' ? null : candidate.url_path,
            });
            if (config.strategy) return;
            const views = (config.views || []).map((view, index) => ({
              path: typeof view.path === 'string' ? view.path : undefined,
              title: typeof view.title === 'string' ? view.title : undefined,
              icon: typeof view.icon === 'string' ? view.icon : undefined,
              index,
            }));
            if (views.length) options.push({ ...candidate, views });
          } catch {
            // Missing or inaccessible dashboards are not offered.
          }
        })
      );
    } catch {
      // Keep an empty list; the editor shows a non-blocking message.
    }
    options.sort((a, b) => a.title.localeCompare(b.title));
    this._refDashboards = options;
    this._refDashboardsLoading = false;
    this.requestUpdate();
  }

  _refDashboardChanged(index: number, urlPath: string): void {
    const customViews = [...(this._config.custom_views || [])];
    if (!customViews[index]) return;
    customViews[index] = { ...customViews[index], ref_dashboard: urlPath, ref_view: '' };
    const newConfig = { ...this._config, custom_views: customViews };
    this._applyConfig(newConfig);
  }

  _refViewChanged(index: number, refView: string): void {
    const customViews = [...(this._config.custom_views || [])];
    const existing = customViews[index];
    if (!existing) return;
    const dashboard = this._refDashboards?.find((item) => item.url_path === existing.ref_dashboard);
    const source = dashboard?.views.find((item) => (item.path ?? String(item.index)) === refView);
    const updated: CustomView = { ...existing, ref_view: refView };
    if (!updated.title) updated.title = source?.title || localize('editor.new_view');
    if (!updated.icon) updated.icon = source?.icon || 'mdi:link-variant';
    if (!updated.path) updated.path = this._uniqueCustomViewPath(source?.path || `custom-view-${index + 1}`, index);
    customViews[index] = updated;
    const newConfig = { ...this._config, custom_views: customViews };
    this._applyConfig(newConfig);
  }

  private _uniqueCustomViewPath(base: string, excludeIndex: number): string {
    const taken = new Set([
      'home',
      'lights',
      'covers',
      'security',
      'batteries',
      'climate',
      'maintenance',
      'cctv',
      ...Object.keys(this._hass?.areas || {}),
      ...(this._config.custom_views || [])
        .filter((_, index) => index !== excludeIndex)
        .map((view) => view.path)
        .filter((path): path is string => !!path),
    ]);
    if (!taken.has(base)) return base;
    let suffix = 1;
    let candidate = `${base}-ref`;
    while (taken.has(candidate)) candidate = `${base}-ref${++suffix}`;
    return candidate;
  }

  _removeCustomView(index: number): void {
    const customViews: CustomView[] = [...(this._config.custom_views || [])];
    customViews.splice(index, 1);

    const newConfig: Simon42StrategyConfig = { ...this._config };
    if (customViews.length === 0) {
      delete newConfig.custom_views;
    } else {
      newConfig.custom_views = customViews;
    }

    this._applyConfig(newConfig);
  }

  _updateCustomViewField(index: number, field: string, value: string): void {
    const customViews: CustomView[] = [...(this._config.custom_views || [])];
    if (!customViews[index]) return;

    customViews[index] = { ...customViews[index], [field]: value };

    const newConfig: Simon42StrategyConfig = { ...this._config, custom_views: customViews };
    this._applyConfig(newConfig);
  }

  _updateCustomViewAfterView(index: number, value: string): void {
    const customViews: CustomView[] = [...(this._config.custom_views || [])];
    const existing = customViews[index];
    if (!existing) return;

    const updated = { ...existing };
    if (value) updated.after_view = value;
    else delete updated.after_view;
    customViews[index] = updated;

    const newConfig: Simon42StrategyConfig = { ...this._config, custom_views: customViews };
    this._applyConfig(newConfig);
  }

  _updateCustomViewYaml(index: number, yamlString: string): void {
    withYaml(() => {
      const customViews: CustomView[] = [...(this._config.custom_views || [])];
      if (!customViews[index]) return;
      customViews[index] = withParsedYaml(customViews[index], yamlString, 'YAML muss ein Objekt ergeben');
      this._applyConfig({ ...this._config, custom_views: customViews });
    });
  }
}
