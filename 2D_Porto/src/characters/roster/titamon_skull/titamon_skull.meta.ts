/**
 * Pure character identity & gameplay profile for Titamon + SkullBaluchimon.
 * Keep free of rendering or engine imports so external apps can read it anywhere.
 */
export const TITAMON_SKULL_META = {
  id: 'titamon_skull',
  name: 'Titamon & SkullB.',
  title: 'Titamon + SkullBaluchimon, Bone Titan',
  tier: 4 as const,
  iconEmoji: '🦴',
  stage: 'Ultra' as const,
  attribute: 'Virus' as const,
  elementZone: 'cyber' as const,
  signatureMove: 'Soul Chopper & Abyssal Trample',
  lore:
    'The furious Titan commander riding the winged mechanical bone-steed SkullBaluchimon with the colossal Soul Chopper blade.',
  credit: 'Titamon + SkullBaluchimon 3-Sheet 8-Directional Character Set',
  overworldTargetHeight: 36,
} as const;

export type TitamonSkullMeta = typeof TITAMON_SKULL_META;
