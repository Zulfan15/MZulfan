/**
 * Pure character identity & gameplay profile for Amaterasumon.
 * Keep free of rendering or engine imports so external apps can read it anywhere.
 */
export const AMATERASUMON_META = {
  id: 'amaterasumon',
  name: 'Amaterasumon',
  title: 'Amaterasumon, Solar Radiance Sovereign',
  tier: 4 as const,
  iconEmoji: '☀️',
  stage: 'Ultra' as const,
  attribute: 'Vaccine' as const,
  elementZone: 'holy' as const,
  signatureMove: 'Heavenly Mirror of Dawn',
  lore:
    'A celestial sun goddess framed by twin golden wing-fans bearing sacred balance crests and radiant halos.',
  credit: 'Amaterasumon 3-Sheet 8-Directional Character Set',
  overworldTargetHeight: 36,
} as const;

export type AmaterasumonMeta = typeof AMATERASUMON_META;
