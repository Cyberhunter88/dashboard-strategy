// @vitest-environment happy-dom
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { makeHass } from '../tests/fixtures/hass';
import type { HomeAssistant } from './types/homeassistant';
import type { LovelaceConfig } from './types/lovelace';

type Strategy = { generate(config: unknown, hass: HomeAssistant): Promise<LovelaceConfig> };
type Item = Record<string, any>;

let strategy: Strategy;
beforeAll(async () => {
  vi.stubGlobal('__webpack_get_script_filename__', () => 'chunk.js');
  vi.stubGlobal('__webpack_public_path__', '');
  await import('./dashboard-strategy');
  strategy = customElements.get('ll-strategy-dashboard-strategy') as unknown as Strategy;
}, 30_000);

const OWN = { type: 'markdown', content: 'own card' };
const hass = () =>
  ({
    ...makeHass({
      areas: [{ area_id: 'kitchen', name: 'Kitchen' }] as never,
      entities: [{ entity_id: 'light.kitchen', state: 'on', area_id: 'kitchen' }] as never,
    }),
    language: 'en',
    locale: { language: 'en' },
  }) as unknown as HomeAssistant;

/** Everything Home Assistant cannot render, as readable paths. */
function problems(item: Item, path: string): string[] {
  return (['sections', 'cards', 'badges'] as const).flatMap((key) =>
    (Array.isArray(item[key]) ? (item[key] as unknown[]) : []).flatMap((value, index) => {
      const place = `${path}.${key}[${index}]`;
      if (!value || typeof value !== 'object' || Array.isArray(value)) return [`${place} is no object`];
      const entry = value as Item;
      return [
        ...(key === 'sections' && entry.type !== 'grid' ? [`${place} is a ${entry.type}`] : []),
        ...(key !== 'sections' && !entry.type ? [`${place} has no type`] : []),
        ...(entry.visibility !== undefined && !Array.isArray(entry.visibility) ? [`${place} visibility`] : []),
        ...problems(entry, place),
      ];
    })
  );
}

const block = (parsed_config: unknown) => ({
  weather_start_layout_items: [{ id: 'own', type: 'custom_section', yaml: 'x', parsed_config }],
});
const card = (parsed_config: unknown) => ({ custom_cards: [{ parsed_config }] });
const view = (parsed_config: unknown) => ({ custom_views: [{ title: 'Own', path: 'own', parsed_config }] });
const room = (options: unknown) => ({ areas_options: { kitchen: options } });
const section = { type: 'grid', cards: [null, OWN] };

describe.each([true, false])('own content with hide_unavailable_entities: %s', (hide_unavailable_entities) => {
  it.each<[string, Item]>([
    ['an empty entry in a list of cards', card([OWN, null])],
    ['an empty entry in a stack', card({ type: 'vertical-stack', cards: [OWN, null] })],
    ['text between cards', card(['light.kitchen', OWN])],
    ['a view pasted as a card', card({ title: 'View', sections: [section] })],
    ['a section pasted as a card', card({ type: 'grid', cards: [{ type: 'heading', heading: 'Own' }, OWN] })],
    ['one condition without a list', card({ ...OWN, visibility: { condition: 'screen', media_query: '' } })],
    ['a stack in the place of a section', block({ type: 'vertical-stack', cards: [OWN] })],
    ['empty sections and cards', block({ sections: [null, section] })],
    ['a list of badges', { custom_badges: [{ parsed_config: [null, { type: 'entity', name: 'own card' }] }] }],
    ['a view with an empty section', view({ type: 'sections', sections: [null, section] })],
    ['a card in the place of a view', view(OWN)],
    ['a list of cards in the place of a view', view([OWN, null])],
    ['a room view that is only a card', room({ view_override: { parsed_config: OWN } })],
    ['empty cards in a room section', room({ custom_cards: [{ mode: 'section', parsed_config: section }] })],
    ['empty cards in a room', room({ custom_cards: [{ mode: 'yaml', parsed_config: [null, OWN] }] })],
  ])('survives %s', async (_name, config) => {
    const log = vi.spyOn(console, 'error');
    const { views } = await strategy.generate({ ...config, hide_unavailable_entities }, hass());
    expect(log).not.toHaveBeenCalled();
    expect(views.flatMap((entry) => problems(entry, entry.path!))).toEqual([]);
    expect(views.every((entry) => !entry.type || entry.type === 'sections')).toBe(true);
    expect(JSON.stringify(views)).toContain('own card');
  });
});

it('keeps the other pages when one cannot be built', async () => {
  const log = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const broken = {};
  Object.defineProperty(broken, 'type', {
    enumerable: true,
    get: () => {
      throw new Error('broken `card`');
    },
  });
  const { views } = await strategy.generate(room({ custom_cards: [{ parsed_config: broken }] }), hass());
  expect(log).toHaveBeenCalledOnce();
  log.mockRestore();
  expect(JSON.stringify(views.find((entry) => entry.path === 'kitchen'))).toContain('This page could not be built');
  expect(views.find((entry) => entry.path === 'kitchen')?.title).toBe('Kitchen');
  expect(JSON.stringify(views.find((entry) => entry.path === 'home'))).toContain('dashboard-strategy-area-card');
});
