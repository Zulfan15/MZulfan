/**
 * Pure character identity & gameplay profile for Craniamon (X-Antibody).
 * Keep free of rendering or engine imports so external apps can read it anywhere.
 */
export const CRANIAMON_X_META = {
  id: 'craniamon_x',
  name: 'Craniamon X',
  title: 'Craniamon (X-Antibody), Soul Guard',
  tier: 2 as const,
  iconEmoji: '💀',
  stage: 'Mega' as const,
  attribute: 'Vaccine' as const,
  elementZone: 'cyber' as const,
  signatureMove: 'End Waltz & Avalon Barrier',
  lore:
    'An X-Antibody Royal Knight clad in violet skeletal armor wielding the twin-headed spear Claíomh Solais.',
  credit: 'Craniamon (X-Antibody) 3-Sheet 8-Directional Character Set',
  overworldTargetHeight: 35,
} as const;

export type CraniamonXMeta = typeof CRANIAMON_X_META;
