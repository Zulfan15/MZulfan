/**
 * Pure character identity & gameplay profile for GraceNovamon.
 * Keep free of rendering or engine imports so external apps can read it anywhere.
 */
export const GRACENOVAMON_META = {
  id: 'gracenovamon',
  name: 'GraceNovamon',
  title: 'GraceNovamon, Galactic Nova Colossus',
  tier: 4 as const,
  iconEmoji: '🌌',
  stage: 'Ultra' as const,
  attribute: 'Vaccine' as const,
  elementZone: 'plaza' as const,
  signatureMove: 'Caloris Tempest & Finger of Dawn',
  lore:
    'Jogress of Apollomon and Dianamon whose flowing cloak contains spinning nebulae and solar-lunar gauntlets.',
  credit: 'GraceNovamon 3-Sheet 8-Directional Character Set',
  overworldTargetHeight: 36,
} as const;

export type GraceNovamonMeta = typeof GRACENOVAMON_META;
