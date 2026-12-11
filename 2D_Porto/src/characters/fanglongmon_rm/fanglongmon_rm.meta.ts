/**
 * Pure character identity & gameplay profile for Fanglongmon (Ruin Mode).
 * Keep free of rendering or engine imports so external apps can read it anywhere.
 */
export const FANGLONGMON_RM_META = {
  id: 'fanglongmon_rm',
  name: 'Fanglongmon RM',
  title: 'Fanglongmon: Ruin Mode, Abyssal Wyrm',
  tier: 4 as const,
  iconEmoji: '🐲',
  stage: 'Ultra' as const,
  attribute: 'Virus' as const,
  elementZone: 'cyber' as const,
  signatureMove: 'Taiji Ruin & Blue Soul Orbs',
  lore:
    'The primordial Earth Sovereign Dragon tainted by dark ruin flames, crowned by four hovering azure spirit fires.',
  credit: 'Fanglongmon (Ruin Mode) 3-Sheet 8-Directional Character Set',
  overworldTargetHeight: 36,
} as const;

export type FanglongmonRmMeta = typeof FANGLONGMON_RM_META;
