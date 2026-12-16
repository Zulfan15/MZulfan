/**
 * Pure character identity & gameplay profile for Powernamon.
 * Keep free of rendering or engine imports so external apps can read it anywhere.
 */
export const POWERNAMON_META = {
  id: 'powernamon',
  name: 'Powernamon',
  title: 'Powernamon, Polar Volt Behemoth',
  tier: 4 as const,
  iconEmoji: '⚡',
  stage: 'Mega' as const,
  attribute: 'Data' as const,
  elementZone: 'cyber' as const,
  signatureMove: 'Polar Volt Cannon',
  lore:
    'A three-headed electromagnetic dragon armored in dual-polarity battery gauntlets and horseshoe magnet pauldrons, surging with positive and negative high-voltage plasma.',
  credit: 'Powernamon 3-Sheet 8-Directional Character Set',
  overworldTargetHeight: 37,
} as const;

export type PowernamonMeta = typeof POWERNAMON_META;
