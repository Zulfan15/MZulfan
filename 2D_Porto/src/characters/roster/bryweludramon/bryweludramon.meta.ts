/**
 * Pure character identity & gameplay profile for Bryweludramon.
 * Keep free of rendering or engine imports so external apps can read it anywhere.
 */
export const BRYWELUDRAMON_META = {
  id: 'bryweludramon',
  name: 'Bryweludramon',
  title: 'Bryweludramon, Scarlet Shield Dragon',
  tier: 2 as const,
  iconEmoji: '🛡️',
  stage: 'Mega' as const,
  attribute: 'Data' as const,
  elementZone: 'flame' as const,
  signatureMove: 'Red Flare & Blast Shield',
  lore:
    'An impenetrable red-armored fortress dragon bearing twin towering Chrome Digizoid shields and blue solar flames.',
  credit: 'Bryweludramon 3-Sheet 8-Directional Character Set',
  overworldTargetHeight: 35,
} as const;

export type BryweludramonMeta = typeof BRYWELUDRAMON_META;
