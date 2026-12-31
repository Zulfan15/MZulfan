/**
 * Pure character identity & gameplay profile for Jesmon X (3D Live).
 * 4-directional 8-frame HD smooth alpha-transparent 3D animated showcase edition.
 */
export const JESMON_X_3D_META = {
  id: 'jesmon_x_3d',
  name: 'Jesmon X (3D Live)',
  title: 'Jesmon (X Antibody) · 3D Live Edition',
  tier: 4 as const,
  iconEmoji: '⚔️',
  stage: 'Ultra' as const,
  attribute: 'Data' as const,
  elementZone: 'holy' as const,
  signatureMove: 'Tekken Seibai · OS Live',
  lore:
    'Live 3D-animated Royal Knight awakened by the X-Antibody, featuring crisp HD 4-directional hovering wing motion, flowing crimson X-scarves, and sweeping energy blades.',
  credit: 'Jesmon (X Antibody) 4-Dir 8-Frame HD Live Alpha Animated Sheet',
  overworldTargetHeight: 36,
} as const;

export type JesmonX3dMeta = typeof JESMON_X_3D_META;
