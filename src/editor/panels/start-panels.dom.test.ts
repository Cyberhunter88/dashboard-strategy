// @vitest-environment happy-dom
import { beforeAll, expect, it } from 'vitest';
import type { HomeAssistant } from '../../types/homeassistant';
import type { Simon42StrategyConfig } from '../../types/strategy';
import { makeHass } from '../../../tests/fixtures/hass';
import { setupLocalize } from '../../utils/localize';
import '../StrategyEditor';

interface EditorElement extends HTMLElement {
  hass: HomeAssistant;
  updateComplete: Promise<boolean>;
  _expandedPanels: Set<string>;
  setConfig(config: Simon42StrategyConfig): void;
}

beforeAll(() => setupLocalize({ language: 'en', locale: { language: 'en' } } as HomeAssistant));

async function mount(config: Simon42StrategyConfig, panel: string) {
  const editor = document.createElement('dashboard-strategy-editor') as EditorElement;
  let saved = config;
  editor.addEventListener('config-changed', (event) => (saved = (event as CustomEvent).detail.config));
  editor._expandedPanels.add(panel);
  editor.setConfig(config);
  editor.hass = makeHass({
    entities: [
      { entity_id: 'lock.front' },
      { entity_id: 'cover.garage', attributes: { friendly_name: 'Garage' } },
      { entity_id: 'calendar.family', attributes: { friendly_name: 'Family' } },
      { entity_id: 'calendar.work', attributes: { friendly_name: 'Work' } },
    ],
  });
  document.body.replaceChildren(editor);
  await editor.updateComplete;
  const find = <T extends HTMLElement>(selector: string) => editor.shadowRoot!.querySelector<T>(selector);
  return {
    editor,
    find,
    saved: () => saved,
    tiles: () =>
      [...editor.shadowRoot!.querySelectorAll<HTMLElement>('.status-tile')].map((tile) => tile.dataset.tileKey),
    choose: async (selector: string, value: string) => {
      const select = find<HTMLSelectElement>(selector)!;
      select.value = value;
      select.dispatchEvent(new Event('change'));
      await editor.updateComplete;
    },
  };
}

it('selects and sorts the tiles of the house status without YAML', async () => {
  const config = {
    show_house_status: true,
    alarm_entity: 'alarm_control_panel.home',
    status_tile_entities: ['cover.garage'],
  };
  const { editor, find, tiles, saved } = await mount(config, 'summaries');
  expect(tiles().slice(0, 4)).toEqual(['alarm', 'locks', 'security', 'lights']);
  expect(tiles().slice(-1)[0]).toBe('cover.garage');

  find('[data-tile-key="lights"] .stack-move-button')!.click();
  await editor.updateComplete;
  expect(tiles().slice(0, 4)).toEqual(['alarm', 'locks', 'lights', 'security']);

  const locks = find<HTMLInputElement>('#show-lock-tiles')!;
  locks.checked = false;
  locks.dispatchEvent(new Event('change'));
  expect(saved().show_lock_tiles).toBe(false);

  find('[data-tile-key="cover.garage"] .btn-remove')!.click();
  await editor.updateComplete;
  expect(saved().status_tile_entities).toBeUndefined();
  expect(saved().status_tile_order).not.toContain('cover.garage');
});

it('leaves alarm and locks out of the plain summaries', async () => {
  const { tiles } = await mount({}, 'summaries');
  expect(tiles()).not.toContain('alarm');
  expect(tiles()).not.toContain('locks');
});

it('offers a windows tile only without the security tile', async () => {
  expect((await mount({ show_windows_summary: true }, 'summaries')).tiles()).not.toContain('windows');
  expect((await mount({ show_security_summary: false }, 'summaries')).tiles()).toContain('windows');
});

it('offers one place for content with a badge and a section', async () => {
  const { find, choose, saved } = await mount({}, 'overviewSections');
  const options = () => [...find<HTMLSelectElement>('#placement-media')!.options].map((option) => option.value);
  expect(options()).toEqual(['off', 'header', 'section']);
  await choose('#placement-media', 'section');
  expect(saved()).toEqual({ show_media_section: true });
  await choose('#placement-media', 'header');
  expect(saved()).toEqual({ show_now_playing_badge: true });
  await choose('#placement-persons', 'section');
  expect(saved()).toMatchObject({ show_person_badges: false, show_persons_section: true });
});

it('keeps "both" for dashboards that already use it', async () => {
  const { find } = await mount({ show_media_section: true, show_now_playing_badge: true }, 'overviewSections');
  expect(find('#placement-media option[value="both"]')!.hasAttribute('selected')).toBe(true);
});

it('picks calendars from a menu and alert kinds with switches', async () => {
  const config = { show_agenda_section: true, show_alerts_section: true };
  const { find, choose, saved } = await mount(config, 'overviewSections');
  await choose('#agenda-calendar-entities + .entity-menu', 'calendar.work');
  expect(saved().agenda_calendar_entities).toEqual(['calendar.work']);
  const menu = find<HTMLSelectElement>('#agenda-calendar-entities + .entity-menu')!;
  expect([...menu.options].map((option) => option.value)).toEqual(['', 'calendar.family']);

  const waste = find<HTMLInputElement>('#alert-waste')!;
  waste.checked = false;
  waste.dispatchEvent(new Event('change'));
  expect(saved().alerts_hidden).toEqual(['waste']);
});

it('offers the quick start only until own choices exist', async () => {
  const { editor, find, saved } = await mount({}, 'header');
  find<HTMLButtonElement>('.preset')!.click();
  await editor.updateComplete;
  expect(saved()).toEqual({ show_house_status: true, show_alerts_section: true });
  expect(find('.preset')!.getAttribute('aria-pressed')).toBe('true');
  // The editor ignores its own change until the next tick.
  await new Promise((resolve) => setTimeout(resolve, 0));
  editor.setConfig({ ...saved(), show_weather: false });
  await editor.updateComplete;
  expect(find('.preset')).toBeNull();
});

it('keeps the weather of the house status apart from the weather section', async () => {
  const both = await mount({ show_house_status: true }, 'header');
  expect(both.find<HTMLInputElement>('#show-house-status-weather')!.hasAttribute('checked')).toBe(true);
  expect(both.find('#weather-entity')).toBeNull();
  // Without the section, its weather entity stays reachable here.
  const cardOnly = await mount({ show_house_status: true, show_weather: false }, 'header');
  expect(cardOnly.find('#weather-entity')).not.toBeNull();
  expect((await mount({}, 'header')).find('#show-house-status-weather')).toBeNull();
});

it('lists the house status in a saved layout without the clock', async () => {
  const config = { show_house_status: true, weather_start_layout_items: [{ id: 'waste', type: 'waste' as const }] };
  const { editor } = await mount({ ...config, show_waste_section: true }, 'sectionOrder');
  const blocks = [...editor.shadowRoot!.querySelectorAll('.section-order-item')].map((item) => ({
    text: item.textContent!.replace(/\s+/g, ' ').trim(),
    removable: item.querySelector('[icon="mdi:delete-outline"]') !== null,
  }));
  expect(blocks[0]).toMatchObject({ text: expect.stringContaining('House status'), removable: false });
  expect(blocks[1]).toMatchObject({ text: expect.stringContaining('Waste'), removable: true });
});

it('offers sunrise and sunset also while the weather is off', async () => {
  const on = await mount({ show_house_status: true }, 'overviewSections');
  expect(on.find('#show-sun-tiles')!.hasAttribute('checked')).toBe(true);

  const off = await mount({ show_house_status: true, show_weather: false }, 'overviewSections');
  const toggle = off.find<HTMLInputElement>('#show-sun-tiles')!;
  expect(toggle.hasAttribute('checked')).toBe(false);
  toggle.checked = true;
  toggle.dispatchEvent(new Event('change'));
  expect(off.saved()).toMatchObject({ show_weather: false, show_sun_tiles: true });

  const items = [{ id: 'weather', type: 'weather_current' as const }];
  const config = { show_weather: false, show_sun_tiles: true, weather_start_layout_items: items };
  const { editor } = await mount(config, 'sectionOrder');
  const block = editor.shadowRoot!.querySelector('.section-order-item')!;
  expect(block.textContent).toContain('Sun');
  expect(block.classList.contains('disabled')).toBe(false);
});
