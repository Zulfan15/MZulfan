/**
 * Pure character identity & gameplay profile for Vortexdramon.
 * Keep free of rendering or engine imports so external apps can read it anywhere.
 */
export const VORTEXDRAMON_META = {
  id: 'vortexdramon',
  name: 'Vortexdramon',
  title: 'Vortexdramon, Azure Tempest Wyrm',
  tier: 3 as const,
  iconEmoji: '🌪️',
  stage: 'Mega' as const,
  attribute: 'Data' as const,
  elementZone: 'aqua' as const,
  signatureMove: 'Cyclone Lance & Prism Gales',
  lore:
    'A sleek winged sea-sky dragon surfing high-altitude winds with iridescent crystal pinions and coiled storm tail.',
  credit: 'Vortexdramon 3-Sheet 8-Directional Character Set',
  overworldTargetHeight: 35,
} as const;

export type VortexdramonMeta = typeof VORTEXDRAMON_META;
