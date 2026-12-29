// ====================================================================
// ROOM VIEW — Custom cards of an area
// ====================================================================

import type { HomeAssistant } from '../../types/homeassistant';
import type { LovelaceCardConfig, LovelaceSectionConfig } from '../../types/lovelace';
import type { AreaCustomCard } from '../../types/strategy';
import { createHeadingCard } from '../../utils/lovelace-utils';
import { toCards, toSections } from '../../utils/own-content';
import { buildAdaptiveTileCardConfig } from '../../utils/tile-card-utils';

/**
 * Baut aus den AreaCustomCard-Einträgen einer Position (top/bottom) genau
 * eine grid-Sammel-Section. Gibt [] zurück, wenn keine gültige Karte vorliegt.
 * Defensiv: ungültige/leere Einträge werden übersprungen (kein Crash).
 */
export function buildAreaCustomCardSection(
  cards: AreaCustomCard[],
  hass: HomeAssistant,
  position: 'top' | 'bottom'
): LovelaceSectionConfig[] {
  const sections: LovelaceSectionConfig[] = [];
  const built: LovelaceCardConfig[] = [];

  function flushCards(): void {
    if (built.length === 0) return;
    sections.push({ type: 'grid', cards: built.splice(0) });
  }

  for (const card of cards) {
    if ((card.position || 'bottom') !== position) continue;

    const mode = card.mode || 'yaml';
    if (mode === 'section') {
      if (!card.parsed_config || card._yaml_error) continue;
      const parsed = Array.isArray(card.parsed_config) ? card.parsed_config : [card.parsed_config];
      const validSections = parsed.flatMap(toSections);
      if (validSections.length === 0) continue;
      flushCards();

      validSections.forEach((section, index) => {
        const sectionConfig: LovelaceSectionConfig = { ...section };
        if (card.title && index === 0) {
          sectionConfig.cards = [
            createHeadingCard(card.title),
            ...((sectionConfig.cards || []) as LovelaceCardConfig[]),
          ];
        }
        sections.push(sectionConfig);
      });
      continue;
    }

    if (mode === 'tile') {
      if (card.entity) {
        if (card.title) {
          built.push(createHeadingCard(card.title));
        }
        built.push(buildAdaptiveTileCardConfig(hass, card.entity));
      }
    } else {
      // YAML-Modus: nur fehlerfreie, geparste Configs verwenden
      if (card.parsed_config && !card._yaml_error && typeof card.parsed_config === 'object') {
        if (card.title) {
          built.push(createHeadingCard(card.title));
        }
        built.push(...toCards(card.parsed_config));
      }
    }
  }

  flushCards();
  return sections;
}
