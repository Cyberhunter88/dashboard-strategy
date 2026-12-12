// @vitest-environment happy-dom
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { makeHass } from '../../tests/fixtures/hass';
import { Registry } from '../Registry';
import type { HomeAssistant } from '../types/homeassistant';
import type { Simon42StrategyConfig } from '../types/strategy';
import { buildClimateTileCardConfig, CLIMATE_TILE_CARD_TYPE } from '../utils/tile-card-utils';

type TestCard = HTMLElement & {
  hass?: HomeAssistant;
  setConfig(config: Record<string, unknown>): void;
  getGridOptions(): Record<string, unknown>;
  updateComplete: Promise<boolean>;
};

class FakeNativeCard extends HTMLElement {
  config?: Record<string, any>;
  hass?: HomeAssistant;
  setConfig(config: Record<string, unknown>): void {
    this.config = config;
  }
  getGridOptions(): Record<string, unknown> {
    return { columns: 6, rows: 1, min_columns: 12 };
  }
}

const settle = async (card: TestCard): Promise<void> => {
  await card.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 0));
};

beforeAll(async () => {
  for (const tag of ['hui-tile-card', 'hui-heading-card']) {
    if (!customElements.get(tag)) customElements.define(tag, class extends FakeNativeCard {});
  }
  await import('./ClimateTileCard');
  await import('./ClimateGroupCard');
  await import('./SummaryCard');
});

beforeEach(() => Registry.resetForTesting());

function climateHass(actions: Record<string, string | undefined>): HomeAssistant {
  return makeHass({
    entities: Object.entries(actions).map(([id, hvac_action]) => ({
      entity_id: `climate.${id}`,
      state: 'heat',
      attributes: hvac_action ? { hvac_action } : {},
    })),
  });
}

/** Only the state object changes, like a live update without regeneration. */
function withAction(hass: HomeAssistant, id: string, hvac_action: string): HomeAssistant {
  const before = hass.states[id];
  return {
    ...hass,
    states: { ...hass.states, [id]: { ...before, attributes: { ...before.attributes, hvac_action } } },
  } as HomeAssistant;
}

async function mount(tag: string, config: Record<string, unknown>, hass: HomeAssistant): Promise<TestCard> {
  const card = document.createElement(tag) as TestCard;
  card.setConfig(config);
  card.hass = hass;
  document.body.appendChild(card);
  await settle(card);
  return card;
}

const nativeTile = (card: TestCard) => card.shadowRoot!.querySelector('hui-tile-card') as unknown as FakeNativeCard;

describe('climate tile', () => {
  const config = { type: CLIMATE_TILE_CARD_TYPE, entity: 'climate.a', visibility: [{ condition: 'state' }] };

  it('highlights heating live and reuses the native tile', async () => {
    const hass = climateHass({ a: 'idle' });
    const card = await mount('dashboard-strategy-climate-tile-card', config, hass);
    const tile = nativeTile(card);
    expect(card.shadowRoot!.querySelector('.tint')).toBeNull();
    expect(tile.config).toMatchObject({ type: 'tile', color: 'grey' });
    expect(tile.config?.visibility).toBeUndefined();

    const heating = withAction(hass, 'climate.a', 'heating');
    card.hass = heating;
    await settle(card);
    expect(card.shadowRoot!.querySelector('.tint.heating')).toBeTruthy();
    expect(nativeTile(card)).toBe(tile);
    expect(tile.config?.color).toContain('--state-climate-heat-color');
    expect(tile.hass).toBe(heating);

    card.hass = withAction(heating, 'climate.a', 'idle');
    await settle(card);
    expect(card.shadowRoot!.querySelector('.tint')).toBeNull();
  });

  it('keeps the native look without hvac_action and respects a custom color', async () => {
    const plain = await mount('dashboard-strategy-climate-tile-card', config, climateHass({ a: undefined }));
    expect(nativeTile(plain).config).not.toHaveProperty('color');
    expect(plain.shadowRoot!.querySelector('.tint')).toBeNull();

    const custom = { ...config, color: 'pink' };
    const colored = await mount('dashboard-strategy-climate-tile-card', custom, climateHass({ a: 'heating' }));
    expect(nativeTile(colored).config?.color).toBe('pink');
  });

  it('passes the native grid options through', async () => {
    const card = await mount('dashboard-strategy-climate-tile-card', config, climateHass({ a: 'idle' }));
    expect(card.getGridOptions()).toEqual({ columns: 6, rows: 1, min_columns: 12 });
  });

  it('is only used for climate entities and can be switched off', () => {
    const hass = climateHass({ a: 'idle' });
    expect(buildClimateTileCardConfig(hass, 'climate.a', {}).type).toBe(CLIMATE_TILE_CARD_TYPE);
    expect(buildClimateTileCardConfig(hass, 'climate.a', { show_climate_activity: false }).type).toBe('tile');
    expect(buildClimateTileCardConfig(hass, 'light.a', {}).type).toBe('tile');
  });
});

describe('climate group card', () => {
  const groups = (card: TestCard): Record<string, { heading: string; entities: string[] }> =>
    Object.fromEntries(
      [...card.shadowRoot!.querySelectorAll('[data-activity]')].map((section) => [
        section.getAttribute('data-activity'),
        {
          heading: (section.querySelector('hui-heading-card') as unknown as FakeNativeCard).config?.heading,
          entities: [...section.querySelector('.tiles')!.children].map(
            (tile) => ((tile as any)._config ?? (tile as any).config).entity
          ),
        },
      ])
    );

  it.each([{}, { show_climate_activity: false }] as Simon42StrategyConfig[])(
    'regroups live when a thermostat starts heating (%o)',
    async (config) => {
      const hass = climateHass({ a: 'idle', b: 'idle' });
      Registry.initialize(hass, config);
      const card = await mount('dashboard-strategy-climate-group-card', { config }, hass);
      expect(groups(card).idle.entities).toEqual(['climate.a', 'climate.b']);
      const tile = card.shadowRoot!.querySelector('.tiles')!.children[0];

      card.hass = withAction(hass, 'climate.a', 'heating');
      await settle(card);
      expect(groups(card).heating.entities).toEqual(['climate.a']);
      expect(groups(card).heating.heading).toContain('(1)');
      expect(groups(card).idle.entities).toEqual(['climate.b']);
      expect(card.shadowRoot!.querySelector('[data-activity="heating"] .tiles')!.children[0]).toBe(tile);
    }
  );
});

it('climate summary names the thermostats that are heating', async () => {
  const hass = climateHass({ a: 'heating', b: 'idle' });
  Registry.initialize(hass, {});
  const card = await mount('dashboard-strategy-summary-card', { summary_type: 'climate' }, hass);
  expect(card.shadowRoot!.textContent).toContain('1 thermostat heating');

  card.hass = withAction(hass, 'climate.a', 'idle');
  await settle(card);
  expect(card.shadowRoot!.textContent).not.toContain('heating');
});
