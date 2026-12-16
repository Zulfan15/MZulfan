/**
 * Pure character identity & gameplay profile for Vortexdramon (X-Antibody).
 * Keep free of rendering or engine imports so external apps can read it anywhere.
 */
export const VORTEXDRAMON_X_META = {
  id: 'vortexdramon_x',
  name: 'Vortexdramon X',
  title: 'Vortexdramon (X-Antibody), Prism Gale Sovereign',
  tier: 4 as const,
  iconEmoji: '🌀',
  stage: 'Ultra' as const,
  attribute: 'Data' as const,
  elementZone: 'aqua' as const,
  signatureMove: 'Prism Tempest & Cyclone Lance X',
  lore:
    'An X-Antibody evolution of Vortexdramon crowned with emerald crest feathers and razor-edged prism wings, carving supersonic lightning gales across the upper stratosphere.',
  credit: 'Vortexdramon (X-Antibody) 3-Sheet 8-Directional Character Set',
  overworldTargetHeight: 37,
} as const;

export type VortexdramonXMeta = typeof VORTEXDRAMON_X_META;
