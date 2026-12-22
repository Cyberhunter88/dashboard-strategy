import { describe, expect, it } from 'vitest';
import type { HomeAssistant } from '../types/homeassistant';
import {
  createAlarmSection,
  createFavoritesSection,
  createLightFavoritesSection,
  createHouseModeSection,
  createSearchSection,
} from './OverviewSection';

const hass = {
  states: {
    'light.favorite': {
      entity_id: 'light.favorite',
      state: 'on',
      attributes: { friendly_name: 'Favorite Light' },
    },
  },
} as unknown as HomeAssistant;

describe('weather-start overview blocks', () => {
  it('creates a full-width native house-mode selector', () => {
    expect(createHouseModeSection({ house_mode_entity: 'input_select.house_mode' })?.cards).toEqual([
      {
        type: 'tile',
        entity: 'input_select.house_mode',
        hide_state: true,
        vertical: false,
        features: [{ type: 'select-options' }],
        features_position: 'inline',
        grid_options: { columns: 'full' },
      },
    ]);
    expect(createHouseModeSection({})).toBeNull();
  });

  it('creates favorites as an independent section', () => {
    const section = createFavoritesSection(hass, { favorite_entities: ['light.favorite'] });
    expect(section?.cards?.some((card: any) => card.entity === 'light.favorite')).toBe(true);
    const withoutHeading = createFavoritesSection(hass, {
      favorite_entities: ['light.favorite'],
      hidden_section_headings: ['favorites'],
    });
    expect(withoutHeading?.cards).toMatchObject([{ type: 'tile', entity: 'light.favorite' }]);
  });

  it('omits unavailable alarm entities and disabled search', () => {
    expect(createAlarmSection(hass, { alarm_entity: 'alarm_control_panel.missing' })).toBeNull();
    expect(createSearchSection(false)).toBeNull();
    expect(createSearchSection(true)?.cards?.some((card: any) => card.type === 'custom:search-card')).toBe(true);
    expect(createSearchSection(true, 'tip')?.cards?.some((card: any) => card.type === 'markdown')).toBe(true);
  });

  it('creates light favorites only from existing light entities', () => {
    expect(
      createLightFavoritesSection(hass, { light_favorite_entities: ['light.favorite', 'sensor.missing'] })?.cards?.some(
        (card: any) => card.entity === 'light.favorite'
      )
    ).toBe(true);
    expect(createLightFavoritesSection(hass, { light_favorite_entities: [] })).toBeNull();
  });
});
