/**
 * Pure character identity & gameplay profile for Titamon + SkullBaluchimon (3D Live).
 * 4-directional 8-frame HD Idle + 8-frame HD Move alpha-transparent 3D animated edition.
 */
export const TITAMON_SKULL_3D_META = {
  id: 'titamon_skull_3d',
  name: 'Titamon & SkullB. (3D)',
  title: 'Titamon + SkullBaluchimon · 3D Live Edition',
  tier: 4 as const,
  iconEmoji: '🦴',
  stage: 'Ultra' as const,
  attribute: 'Virus' as const,
  elementZone: 'cyber' as const,
  signatureMove: 'Soul Chopper · Abyssal Live',
  lore:
    'Live 3D-animated Titan commander mounted atop the winged bone-steed SkullBaluchimon, featuring distinct 4-directional HD Idle breathing and sweeping Move flight/stride animations.',
  credit: 'Titamon + SkullBaluchimon 4-Dir HD Idle + Move Live Alpha Animated Sheets',
  overworldTargetHeight: 45,
} as const;

export type TitamonSkull3dMeta = typeof TITAMON_SKULL_3D_META;
