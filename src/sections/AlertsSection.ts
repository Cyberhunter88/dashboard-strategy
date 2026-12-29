// ====================================================================
// Alerts — "important now" across the whole width of the overview
// ====================================================================
// The card finds its entities and hides itself; nothing is decided here,
// because the strategy only regenerates on registry changes.
// ====================================================================

import type { LovelaceSectionConfig } from '../types/lovelace';
import type { Simon42StrategyConfig } from '../types/strategy';
import { getAlertsConfig } from '../utils/alert-utils';
import { isUtilityViewEnabled } from '../utils/summary-view-utils';

export function createAlertsSection(config: Simon42StrategyConfig): LovelaceSectionConfig | null {
  if (config.show_alerts_section !== true) return null;
  return {
    type: 'grid',
    // Full width: without alerts not even an empty column remains on older versions.
    column_span: config.overview_max_columns ?? 3,
    cards: [
      {
        type: 'custom:dashboard-strategy-alerts-card',
        ...getAlertsConfig(config, isUtilityViewEnabled(config, 'security') ? 'security' : undefined),
        grid_options: { columns: 'full', rows: 'auto' },
      },
    ],
  };
}
