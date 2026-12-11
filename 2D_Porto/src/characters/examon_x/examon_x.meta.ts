/**
 * Pure character identity & gameplay profile for Examon (X-Antibody).
 * Keep free of rendering or engine imports so external apps can read it anywhere.
 */
export const EXAMON_X_META = {
  id: 'examon_x',
  name: 'Examon X',
  title: 'Examon (X-Antibody), Dragon Emperor',
  tier: 4 as const,
  iconEmoji: '🐉',
  stage: 'Ultra' as const,
  attribute: 'Data' as const,
  elementZone: 'holy' as const,
  signatureMove: 'Pendragon’s Glory & Ambrosius Blade',
  lore:
    'The supreme Dragon Emperor Royal Knight empowered by the X-Antibody, commanding radiant emerald energy lances.',
  credit: 'Examon (X-Antibody) 3-Sheet 8-Directional Character Set',
  overworldTargetHeight: 37,
} as const;

export type ExamonXMeta = typeof EXAMON_X_META;
