import type { HomeAssistant } from '../types/homeassistant';
import type { AreaOptions, Simon42StrategyConfig } from '../types/strategy';
import { normalizeAreasDisplay } from '../utils/name-utils';

type LegacyAreaOptions = AreaOptions & { webrtc_cameras?: unknown };

export function stripLegacyAreaWebrtcCameras(
  areasOptions: Record<string, LegacyAreaOptions> | undefined
): Record<string, AreaOptions> | undefined {
  if (!areasOptions) return undefined;

  const cleanedAreasOptions: Record<string, AreaOptions> = {};
  for (const [areaId, areaOptions] of Object.entries(areasOptions)) {
    const cleanAreaOptions = { ...areaOptions } as LegacyAreaOptions;
    delete cleanAreaOptions.webrtc_cameras;
    if (Object.keys(cleanAreaOptions).length > 0) cleanedAreasOptions[areaId] = cleanAreaOptions;
  }

  return Object.keys(cleanedAreasOptions).length > 0 ? cleanedAreasOptions : undefined;
}

/** Options without any effect; dropped when the editor saves. */
type RemovedOptions = { show_video_tips?: unknown; search_card_variant?: unknown };

export function stripRemovedOptions(config: Simon42StrategyConfig): Simon42StrategyConfig {
  const cleaned: Simon42StrategyConfig & RemovedOptions = { ...config };
  delete cleaned.overview_layout;
  delete cleaned.sections_order;
  delete cleaned.show_video_tips;
  delete cleaned.search_card_variant;
  return cleaned;
}

function withoutYamlError<T extends { _yaml_error?: string }>(item: T): T {
  const clean = { ...item };
  delete clean._yaml_error;
  return clean;
}

/** Config as Home Assistant should store it: no editor-only fields, no unknown areas. */
export function buildPersistentConfig(
  config: Simon42StrategyConfig,
  hass: Pick<HomeAssistant, 'areas'> | null
): Simon42StrategyConfig {
  const clean = stripRemovedOptions(config);
  delete (clean as Record<string, unknown>).inline_editor;
  if (clean.custom_views) clean.custom_views = clean.custom_views.map(withoutYamlError);
  if (clean.custom_cards) clean.custom_cards = clean.custom_cards.map(withoutYamlError);
  if (clean.custom_badges) clean.custom_badges = clean.custom_badges.map(withoutYamlError);
  if (clean.custom_sections) {
    clean.custom_sections = clean.custom_sections.map((section) => ({
      ...withoutYamlError(section),
      cards: (section.cards || []).map(withoutYamlError),
    }));
  }
  if (clean.weather_start_layout_items) {
    clean.weather_start_layout_items = clean.weather_start_layout_items.map(withoutYamlError);
  }

  const areasDisplay = hass
    ? normalizeAreasDisplay(Object.values(hass.areas), clean.areas_display)
    : clean.areas_display;
  if (areasDisplay) clean.areas_display = areasDisplay;
  else delete clean.areas_display;

  if (clean.areas_options) {
    const validAreaIds = hass ? new Set(Object.keys(hass.areas || {})) : null;
    const areasOptions: Record<string, AreaOptions> = {};
    for (const [areaId, options] of Object.entries(stripLegacyAreaWebrtcCameras(clean.areas_options) || {})) {
      if (validAreaIds && !validAreaIds.has(areaId)) continue;
      const area: AreaOptions = { ...options };
      if (options.custom_cards) area.custom_cards = options.custom_cards.map(withoutYamlError);
      if (options.view_override) area.view_override = withoutYamlError(options.view_override);
      areasOptions[areaId] = area;
    }
    if (Object.keys(areasOptions).length > 0) clean.areas_options = areasOptions;
    else delete clean.areas_options;
  }
  return clean;
}
