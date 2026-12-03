import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { Registry } from '../Registry';
import type { HomeAssistant } from '../types/homeassistant';
import type { EntityRegistryEntry } from '../types/registries';

let buildSecurityActivitySidebar: typeof import('./SecurityViewStrategy').buildSecurityActivitySidebar;

beforeAll(async () => {
  Object.assign(globalThis, {
    HTMLElement: class {},
    customElements: { define: () => undefined },
  });
  ({ buildSecurityActivitySidebar } = await import('./SecurityViewStrategy'));
});

beforeEach(() => Registry.resetForTesting());

function hass(withLogbook: boolean): HomeAssistant {
  const entities = {
    'binary_sensor.door': { entity_id: 'binary_sensor.door', labels: [], hidden: false },
    'binary_sensor.private': { entity_id: 'binary_sensor.private', labels: ['no_seclog'], hidden: false },
  } as unknown as Record<string, EntityRegistryEntry>;
  const instance = {
    states: {
      'binary_sensor.door': { entity_id: 'binary_sensor.door', state: 'on', attributes: { device_class: 'door' } },
      'binary_sensor.private': {
        entity_id: 'binary_sensor.private',
        state: 'on',
        attributes: { device_class: 'door' },
      },
    },
    entities,
    devices: {},
    areas: {},
    floors: {},
    config: { components: withLogbook ? ['logbook'] : [] },
    locale: { language: 'en' },
  } as unknown as HomeAssistant;
  Registry.initialize(instance, {});
  return instance;
}

describe('security activity', () => {
  const config = { show_security_activity: true, group_security_by_areas: true };

  it('is opt-in and requires logbook', () => {
    expect(buildSecurityActivitySidebar(hass(true), { group_security_by_areas: true })).toBeUndefined();
    expect(buildSecurityActivitySidebar(hass(false), config)).toBeUndefined();
  });

  it('excludes entities labelled no_seclog', () => {
    const sidebar = buildSecurityActivitySidebar(hass(true), config);
    const logbook = sidebar?.sections?.[0].cards?.find((card) => card.type === 'logbook');
    expect(logbook?.target).toEqual({ entity_id: ['binary_sensor.door'] });
  });
});
