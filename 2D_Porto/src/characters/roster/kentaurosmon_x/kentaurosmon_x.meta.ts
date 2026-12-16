/**
 * Pure character identity & gameplay profile for Kentaurosmon (X-Antibody).
 * Keep free of rendering or engine imports so external apps can read it anywhere.
 */
export const KENTAUROSMON_X_META = {
  id: 'kentaurosmon_x',
  name: 'Kentaurosmon X',
  title: 'Kentaurosmon (X-Antibody), Radiant Bow',
  tier: 4 as const,
  iconEmoji: '🏹',
  stage: 'Mega' as const,
  attribute: 'Vaccine' as const,
  elementZone: 'holy' as const,
  signatureMove: 'Bifrost & Odin’s Breath',
  lore:
    'An evolved Sleipmon clad in scarlet draconic barding drawing an incandescent holy star-bow across the battlefield.',
  credit: 'Kentaurosmon (X-Antibody) 3-Sheet 8-Directional Character Set',
  overworldTargetHeight: 36,
} as const;

export type KentaurosmonXMeta = typeof KENTAUROSMON_X_META;
