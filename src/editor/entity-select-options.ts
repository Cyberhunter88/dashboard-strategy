// ====================================================================
// Entity options of the editor pickers — cached list and search
// ====================================================================

import type { HomeAssistant } from '../types/homeassistant';
import type { Simon42StrategyConfig } from '../types/strategy';
import { getEffectiveDeviceAreaId } from '../utils/device-utils';
import { localize } from '../utils/localize';
import { formatEntityDisplayName } from '../utils/name-utils';
import { isRestrictedEntity, isSelectableEntity, type ConfigDiagnostics } from './config-diagnostics';
import { haveEntityOptionSourcesChanged } from './entity-option-cache';
import type { EntitySelectOption } from './panels/option-panel-host';

export class EntitySelectOptions {
  private cache: {
    config: Simon42StrategyConfig;
    entities: HomeAssistant['entities'];
    devices: HomeAssistant['devices'];
    states: HomeAssistant['states'];
    options: EntitySelectOption[];
  } | null = null;

  constructor(private readonly diagnostics: ConfigDiagnostics) {}

  invalidate(): void {
    this.cache = null;
  }

  all(hass: HomeAssistant | null, config: Simon42StrategyConfig): EntitySelectOption[] {
    if (!hass) return [];
    if (
      this.cache &&
      this.cache.config === config &&
      this.cache.entities === hass.entities &&
      this.cache.devices === hass.devices &&
      !haveEntityOptionSourcesChanged(this.cache.states, hass.states)
    ) {
      this.cache.states = hass.states;
      return this.cache.options;
    }

    const entityMap = hass.entities || {};
    const devices = Object.values(hass.devices || {});

    // Build device-to-area lookup
    const devicesById = new Map(devices.map((device) => [device.id, device]));
    const deviceAreaMap = new Map<string, string>();
    devices.forEach((device) => {
      const areaId = getEffectiveDeviceAreaId(device, (id) => devicesById.get(id));
      if (areaId) deviceAreaMap.set(device.id, areaId);
    });

    const selected = new Set(this.diagnostics.analyze(config).references.map((ref) => ref.entityId));
    const options = [...new Set([...Object.keys(hass.states), ...selected])]
      .filter((id) => isSelectableEntity(hass, id, selected))
      .map((entityId) => {
        const entity = entityMap[entityId];

        let areaId = entity?.area_id;
        if (!areaId && entity?.device_id) {
          areaId = deviceAreaMap.get(entity.device_id) ?? null;
        }

        return {
          entity_id: entityId,
          name:
            formatEntityDisplayName(entityId, hass) +
            (isRestrictedEntity(hass, entityId) ? ` (${localize('editor.entity_existing_restricted')})` : ''),
          area_id: areaId,
          device_area_id: areaId,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
    this.cache = {
      config: config,
      entities: hass.entities,
      devices: hass.devices,
      states: hass.states,
      options,
    };
    return options;
  }

  filter(
    hass: HomeAssistant | null,
    config: Simon42StrategyConfig,
    query: string,
    filterWithArea = false
  ): EntitySelectOption[] {
    if (!hass || query.length < 2) return [];
    const q = query.toLowerCase();
    const all = this.all(hass, config);
    const filtered = all.filter((entity) => {
      if (filterWithArea && !entity.area_id && !entity.device_area_id) return false;
      return entity.name.toLowerCase().includes(q) || entity.entity_id.toLowerCase().includes(q);
    });
    // Prioritize: exact match > starts-with > contains
    filtered.sort((a, b) => {
      const aName = a.name.toLowerCase();
      const bName = b.name.toLowerCase();
      const aId = a.entity_id.toLowerCase();
      const bId = b.entity_id.toLowerCase();
      const aExact = aName === q || aId === q;
      const bExact = bName === q || bId === q;
      if (aExact !== bExact) return aExact ? -1 : 1;
      const aStarts = aName.startsWith(q) || aId.startsWith(q) || aId.split('.')[1]?.startsWith(q);
      const bStarts = bName.startsWith(q) || bId.startsWith(q) || bId.split('.')[1]?.startsWith(q);
      if (aStarts !== bStarts) return aStarts ? -1 : 1;
      return aName.localeCompare(bName);
    });
    return filtered.slice(0, 21);
  }
}
