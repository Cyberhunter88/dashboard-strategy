import { describe, expect, it } from 'vitest';

import { buildPersistentConfig, stripLegacyAreaWebrtcCameras, stripRemovedOptions } from './editor-config-utils';

describe('stripLegacyAreaWebrtcCameras', () => {
  it('removes legacy go2rtc entries and drops areas left empty', () => {
    const result = stripLegacyAreaWebrtcCameras({
      driveway: {
        webrtc_cameras: [{ id: 'legacy', url: 'driveway' }],
      },
      living_room: {
        webrtc_cameras: [{ id: 'legacy', url: 'living_room' }],
        stacks_order: ['cameras', 'lights'],
      },
    });

    expect(result).toEqual({
      living_room: {
        stacks_order: ['cameras', 'lights'],
      },
    });
  });
});

describe('stripRemovedOptions', () => {
  it('removes obsolete fields while preserving weather-start configuration', () => {
    expect(
      stripRemovedOptions({
        overview_layout: 'default',
        sections_order: ['areas', 'weather'],
        weather_start_order: ['clock', 'areas'],
        show_energy: false,
        show_video_tips: false,
        search_card_variant: 'tip',
      } as Parameters<typeof stripRemovedOptions>[0])
    ).toEqual({
      weather_start_order: ['clock', 'areas'],
      show_energy: false,
    });
  });
});

describe('buildPersistentConfig', () => {
  it('drops editor-only fields and unknown areas without changing the input', () => {
    const invalidCard = { yaml: 'a: [', _yaml_error: 'Invalid YAML' };
    const config = {
      custom_cards: [{ ...invalidCard }],
      custom_sections: [{ title: 'Section', cards: [{ ...invalidCard }] }],
      areas_options: {
        living_room: { custom_cards: [{ ...invalidCard }] },
        removed_room: { custom_cards: [{ ...invalidCard }] },
      },
    };
    const before = structuredClone(config);

    const result = buildPersistentConfig(config, {
      areas: { living_room: { area_id: 'living_room', name: 'Living room' } },
    } as unknown as Parameters<typeof buildPersistentConfig>[1]);

    expect(result).toEqual({
      custom_cards: [{ yaml: 'a: [' }],
      custom_sections: [{ title: 'Section', cards: [{ yaml: 'a: [' }] }],
      areas_options: { living_room: { custom_cards: [{ yaml: 'a: [' }] } },
    });
    expect(config).toEqual(before);
  });
});
