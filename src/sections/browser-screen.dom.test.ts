// @vitest-environment happy-dom
import { expect, it } from 'vitest';
import { makeHass } from '../../tests/fixtures/hass';
import { Registry } from '../Registry';
import { buildAreaCard } from './AreasSection';

it('does not treat a Browser Mod screen as a lamp', () => {
  const area = { area_id: 'office', name: 'Office' };
  const screen = { entity_id: 'light.tablet_screen', state: 'on', platform: 'browser_mod', area_id: 'office' };
  const lamp = { entity_id: 'light.desk', state: 'off', platform: 'hue', area_id: 'office' };
  const setup = (entities: object[]) => {
    const hass = makeHass({ areas: [area], entities: entities as never });
    Registry.resetForTesting();
    Registry.initialize(hass, {});
    return buildAreaCard(hass.areas.office, hass);
  };

  const card = setup([screen, lamp]);
  expect(Registry.getVisibleEntityIdsForDomain('light')).toEqual(['light.desk']);
  expect(card.exclude_entities).toEqual(['light.tablet_screen']);
  expect(card.features).toEqual([{ type: 'area-controls', controls: ['light'] }]);
  // The room itself still offers the screen.
  expect(Registry.getVisibleEntitiesForArea('office').map((entity) => entity.entity_id)).toContain(
    'light.tablet_screen'
  );
  expect(setup([screen]).features).toEqual([]);
});
