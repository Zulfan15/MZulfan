/**
 * Pure character identity & gameplay profile for Fenriloogamon: Takemikazuchi.
 * Keep free of rendering or engine imports so external apps can read it anywhere.
 */
export const FENRILOOGAMON_TM_META = {
  id: 'fenriloogamon_tm',
  name: 'Fenriloogamon T.',
  title: 'Fenriloogamon: Takemikazuchi',
  tier: 4 as const,
  iconEmoji: '🐺',
  stage: 'Ultra' as const,
  attribute: 'Virus' as const,
  elementZone: 'aqua' as const,
  signatureMove: 'Ragnarok & Lightning Blade Takemikazuchi',
  lore:
    'A mythical azure flame wolf-knight gripping the sacred thunder sword Takemikazuchi in its jaws, unleashing tempestuous lightning slashes.',
  credit: 'Fenriloogamon: Takemikazuchi 3-Sheet 8-Directional Character Set',
  overworldTargetHeight: 35,
} as const;

export type FenriloogamonTmMeta = typeof FENRILOOGAMON_TM_META;
