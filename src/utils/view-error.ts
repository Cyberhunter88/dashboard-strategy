import type { LovelaceViewConfig } from '../types/lovelace';
import { localize } from './localize';

/** Stands in for a view that could not be built, so the rest of the dashboard stays usable. */
export function buildViewErrorView(error: unknown): LovelaceViewConfig {
  console.error('[dashboard-strategy] A view could not be built:', error);
  const reason = error instanceof Error ? error.message : String(error);
  const content = `**${localize('view_error.title')}**\n\n${localize('view_error.hint')}\n\n\`${reason.replace(/`/g, "'")}\``;
  return { type: 'sections', max_columns: 1, sections: [{ type: 'grid', cards: [{ type: 'markdown', content }] }] };
}
