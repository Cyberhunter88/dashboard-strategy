// ====================================================================
// VIEW STRATEGY — CLIMATE (Climate/Thermostat Overview)
// ====================================================================

import type { HomeAssistant } from '../types/homeassistant';
import type { Simon42StrategyConfig } from '../types/strategy';
import type { LovelaceViewConfig, LovelaceSectionConfig } from '../types/lovelace';
import { Registry } from '../Registry';
import { createSectionsView } from '../utils/view-builder';
import { buildAirQualitySection } from './ClimateAirQuality';

class Simon42ViewClimateStrategy extends HTMLElement {
  static async generate(config: { config?: Simon42StrategyConfig }, hass: HomeAssistant): Promise<LovelaceViewConfig> {
    // Ensure Registry is initialized (idempotent — no-op if already done)
    const strategyConfig = config.config || {};
    if (!Registry.isCurrent(hass, strategyConfig)) {
      Registry.initialize(hass, strategyConfig);
    }

    const sections: LovelaceSectionConfig[] = [];
    const airQuality = buildAirQualitySection(hass, strategyConfig);
    if (airQuality) sections.push(airQuality);

    // Heating/cooling/idle changes between regenerations, so the card groups live.
    if (Registry.getVisibleEntityIdsForDomain('climate').some((id) => hass.states[id] !== undefined)) {
      sections.push({
        type: 'grid',
        column_span: 4,
        cards: [
          {
            type: 'custom:dashboard-strategy-climate-group-card',
            config: strategyConfig,
            grid_options: { columns: 'full', rows: 'auto' },
          },
        ],
      });
    }

    return createSectionsView(sections, strategyConfig, { max_columns: 4 });
  }
}

customElements.define('ll-strategy-dashboard-strategy-view-climate', Simon42ViewClimateStrategy);
