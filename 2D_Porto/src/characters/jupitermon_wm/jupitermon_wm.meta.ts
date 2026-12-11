/**
 * Pure character identity & gameplay profile for Jupitermon (Wrath Mode).
 * Keep free of rendering or engine imports so external apps can read it anywhere.
 */
export const JUPITERMON_WM_META = {
  id: 'jupitermon_wm',
  name: 'Jupitermon WM',
  title: 'Jupitermon: Wrath Mode, Thunder King',
  tier: 4 as const,
  iconEmoji: '⚡',
  stage: 'Ultra' as const,
  attribute: 'Vaccine' as const,
  elementZone: 'holy' as const,
  signatureMove: 'Wide Plasment & Thunder Sword',
  lore:
    'Leader of the Olympos XII engulfed in golden lightning bolts, gripping a colossal thunder-forged greatsword.',
  credit: 'Jupitermon (Wrath Mode) 3-Sheet 8-Directional Character Set',
  overworldTargetHeight: 38,
} as const;

export type JupitermonWmMeta = typeof JUPITERMON_WM_META;
