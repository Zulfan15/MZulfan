import { TILE_SIZE } from '../sprites';
import {
  KINGDOM_MICRO_SPOTS,
  KINGDOM_PROPS,
  KINGDOM_RETURN_GATE,
  KINGDOM_STRUCTURES,
} from '../kingdomMap';
import {
  drawPixelEllipse,
  drawPixelLine,
  drawPixelRadialGlow,
  hash2,
  pxRect,
} from '../skyCastle/skyCastleArtHelpers';
import { getKingdomTimeMode } from '../kingdomInteriorShared';
import type { KingdomDynamicFxSnapshot } from './kingdomEvents';

const T = TILE_SIZE;

function visible(
  view: { x0: number; y0: number; x1: number; y1: number },
  px: number,
  py: number,
  pad = 48
): boolean {
  return px >= view.x0 - pad && px <= view.x1 + pad && py >= view.y0 - pad && py <= view.y1 + pad;
}

/** Crisp 1px-outlined miniature 3/4 villager / knight sprite with ground shadow & step bob. */
function drawAmbientPerson(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tick: number,
  opts: {
    tunic: string;
    cloak: string;
    head: string;
    knight?: boolean;
    facingDir?: number;
    weaponRaise?: number;
  }
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const stride = Math.round(Math.sin(tick * 0.22) * 1.2);
  drawPixelEllipse(ctx, rx, ry + 1, 5, 2, 'rgba(15, 23, 42, 0.34)');

  // Legs alternating step
  pxRect(ctx, rx - 3, ry - 4 + (stride > 0 ? 0 : 1), 2, 4, '#1e293b');
  pxRect(ctx, rx + 1, ry - 4 + (stride > 0 ? 1 : 0), 2, 4, '#334155');

  // Outlined torso tunic + cloak
  pxRect(ctx, rx - 4, ry - 11, 8, 8, '#2d241e');
  pxRect(ctx, rx - 3, ry - 10, 6, 6, opts.tunic);
  pxRect(ctx, rx - 3, ry - 9, 2, 5, opts.cloak);

  // Head / Steel Helm with Crimson Plume
  pxRect(ctx, rx - 3, ry - 16, 6, 6, '#2d241e');
  pxRect(ctx, rx - 2, ry - 15, 4, 4, opts.knight ? '#cbd5e1' : opts.head);
  if (opts.knight) {
    pxRect(ctx, rx - 1, ry - 18, 3, 2, '#dc2626'); // Knight plume
    pxRect(ctx, rx - 1, ry - 14, 3, 1, '#334155'); // Visor slit
    // Upright Halberd / Spear
    const hx = (opts.facingDir ?? 1) >= 0 ? rx + 4 : rx - 5;
    pxRect(ctx, hx, ry - 21, 1, 19, '#451a03');
    pxRect(ctx, hx - 1, ry - 23, 3, 3, '#e2e8f0');
  } else if (opts.weaponRaise !== undefined) {
    // Hammer or Sword Swing Arm
    const lift = opts.weaponRaise;
    pxRect(ctx, rx + 3, ry - 12 - lift, 3, 5, '#64748b');
    pxRect(ctx, rx + 2, ry - 14 - lift, 5, 3, '#cbd5e1');
  }
}

/** 1px sharp Barracks Knight Swordsman & Forest-Green Ranger Archer (~24px tall). */
function drawBarracksSoldierSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  role: 'swordsman' | 'archer',
  tick: number
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  drawPixelEllipse(ctx, rx, ry + 2, 7, 3, 'rgba(28, 22, 18, 0.30)');

  // Separated armored greaves or ranger boots
  pxRect(ctx, rx - 5, ry - 6, 4, 7, '#1e293b');
  pxRect(ctx, rx - 4, ry - 6, 2, 4, role === 'swordsman' ? '#94a3b8' : '#78350f');
  pxRect(ctx, rx + 1, ry - 6, 4, 7, '#1e293b');
  pxRect(ctx, rx + 2, ry - 6, 2, 4, role === 'swordsman' ? '#cbd5e1' : '#92400e');

  if (role === 'swordsman') {
    // Flowing sapphire cape + steel-and-silver knight torso + gold belt
    pxRect(ctx, rx - 7, ry - 15, 3, 9, '#1e3a8a');
    pxRect(ctx, rx - 6, ry - 17, 12, 12, '#2d241e');
    pxRect(ctx, rx - 5, ry - 16, 10, 10, '#1d4ed8');
    pxRect(ctx, rx - 4, ry - 16, 7, 6, '#94a3b8');
    pxRect(ctx, rx - 3, ry - 15, 4, 4, '#e2e8f0');
    pxRect(ctx, rx - 5, ry - 9, 10, 2, '#451a03');
    pxRect(ctx, rx - 1, ry - 9, 2, 2, '#fde047');
    pxRect(ctx, rx - 7, ry - 16, 3, 4, '#cbd5e1');
    pxRect(ctx, rx + 4, ry - 16, 3, 4, '#94a3b8');

    // Knight helm with gold brow trim & crimson-gold plume
    pxRect(ctx, rx - 4, ry - 24, 8, 8, '#2d241e');
    pxRect(ctx, rx - 3, ry - 23, 6, 6, '#94a3b8');
    pxRect(ctx, rx - 3, ry - 23, 4, 3, '#e2e8f0');
    pxRect(ctx, rx - 3, ry - 22, 6, 1, '#e5b84b');
    pxRect(ctx, rx - 2, ry - 20, 4, 1, '#0f172a');
    pxRect(ctx, rx - 1, ry - 26, 3, 2, '#dc2626');
    pxRect(ctx, rx, ry - 27, 2, 1, '#fde047');

    // Crimson-gold heater shield + crisp #2d241e-outlined swinging broadsword
    pxRect(ctx, rx - 9, ry - 15, 5, 7, '#2d241e');
    pxRect(ctx, rx - 8, ry - 14, 3, 5, '#9e1b24');
    pxRect(ctx, rx - 7, ry - 13, 1, 3, '#fde047');

    const slash = Math.floor(tick * 0.16) % 3 === 0;
    if (slash) {
      pxRect(ctx, rx + 5, ry - 15, 3, 5, '#2d241e');
      pxRect(ctx, rx + 6, ry - 14, 1, 3, '#e5b84b');
      pxRect(ctx, rx + 7, ry - 13, 7, 3, '#2d241e');
      pxRect(ctx, rx + 8, ry - 12, 5, 1, '#f8fafc');
    } else {
      pxRect(ctx, rx + 5, ry - 23, 4, 11, '#2d241e');
      pxRect(ctx, rx + 6, ry - 22, 2, 9, '#e2e8f0');
      pxRect(ctx, rx + 6, ry - 22, 1, 8, '#ffffff');
      pxRect(ctx, rx + 5, ry - 13, 4, 2, '#e5b84b');
    }
  } else {
    // Forest-green & brown-leather Ranger Archer garb
    pxRect(ctx, rx - 6, ry - 17, 12, 12, '#2d241e');
    pxRect(ctx, rx - 5, ry - 16, 10, 10, '#166534');
    pxRect(ctx, rx - 4, ry - 15, 8, 6, '#78350f');
    pxRect(ctx, rx - 3, ry - 14, 5, 4, '#92400e');
    pxRect(ctx, rx - 5, ry - 9, 10, 2, '#451a03');
    pxRect(ctx, rx - 1, ry - 9, 2, 2, '#e5b84b');
    pxRect(ctx, rx - 7, ry - 16, 2, 4, '#14532d');
    pxRect(ctx, rx + 5, ry - 15, 2, 3, '#78350f');

    // Hooded ranger head with clear face
    pxRect(ctx, rx - 4, ry - 24, 8, 8, '#2d241e');
    pxRect(ctx, rx - 3, ry - 23, 6, 3, '#14532d');
    pxRect(ctx, rx - 3, ry - 20, 6, 3, '#fed7aa');
    pxRect(ctx, rx + 1, ry - 20, 1, 1, '#1e293b');
    // Back arrow quiver
    pxRect(ctx, rx - 7, ry - 19, 3, 9, '#2d241e');
    pxRect(ctx, rx - 6, ry - 18, 1, 7, '#78350f');
    pxRect(ctx, rx - 7, ry - 21, 2, 2, '#dc2626');
    // True 1px-outlined curved oak longbow aimed east + taut bowstring
    pxRect(ctx, rx + 6, ry - 21, 3, 3, '#2d241e');
    pxRect(ctx, rx + 8, ry - 19, 3, 3, '#2d241e');
    pxRect(ctx, rx + 9, ry - 16, 3, 6, '#2d241e');
    pxRect(ctx, rx + 8, ry - 10, 3, 3, '#2d241e');
    pxRect(ctx, rx + 6, ry - 8, 3, 3, '#2d241e');
    pxRect(ctx, rx + 7, ry - 20, 1, 2, '#a66734');
    pxRect(ctx, rx + 9, ry - 18, 1, 2, '#a66734');
    pxRect(ctx, rx + 10, ry - 16, 1, 6, '#78350f');
    pxRect(ctx, rx + 9, ry - 10, 1, 2, '#a66734');
    pxRect(ctx, rx + 7, ry - 8, 1, 2, '#a66734');
    pxRect(ctx, rx + 6, ry - 19, 1, 12, '#e2e8f0');
  }
}

/** 1px-sharp multi-variant Excalibur Plaza townsfolk sprite (~20px tall, distinct headwear & step). */
function drawPlazaCitizenSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tick: number,
  variant: 0 | 1 | 2 | 3
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const stride = Math.round(Math.sin(tick * 0.22 + variant * 1.4) * 1.3);
  drawPixelEllipse(ctx, rx, ry + 1, 6, 2, 'rgba(28, 22, 18, 0.28)');

  // Separated leather/clad legs in walking stride
  pxRect(ctx, rx - 4, ry - 5 + (stride > 0 ? 0 : 1), 3, 5, '#1e293b');
  pxRect(ctx, rx - 3, ry - 5 + (stride > 0 ? 0 : 1), 1, 3, '#475569');
  pxRect(ctx, rx + 1, ry - 5 + (stride > 0 ? 1 : 0), 3, 5, '#334155');

  // Detailed torso attire per citizen role
  const tunics = ['#b91c1c', '#f5eedc', '#1d4ed8', '#b45309'] as const;
  const cloaks = ['#7f1d1d', '#15803d', '#1e3a8a', '#fef3c7'] as const;
  const hats = ['#991b1b', '#14532d', '#eab308', '#92400e'] as const;

  pxRect(ctx, rx - 5, ry - 14, 10, 10, '#2d241e');
  pxRect(ctx, rx - 4, ry - 13, 8, 8, tunics[variant]);
  pxRect(ctx, rx - 4, ry - 12, 3, 7, cloaks[variant]);
  pxRect(ctx, rx - 4, ry - 8, 8, 1, variant === 3 ? '#78350f' : '#e5b84b');
  if (variant === 2) {
    pxRect(ctx, rx - 5, ry - 13, 2, 3, '#cbd5e1');
    pxRect(ctx, rx + 3, ry - 13, 2, 3, '#cbd5e1');
  }

  // Head + crisp distinctive hair / beret / scholar hood / braided cap
  pxRect(ctx, rx - 4, ry - 20, 8, 7, '#2d241e');
  pxRect(ctx, rx - 3, ry - 18, 6, 4, '#fed7aa');
  pxRect(ctx, rx - 2, ry - 17, 1, 1, '#1e293b');
  pxRect(ctx, rx + 1, ry - 17, 1, 1, '#1e293b');
  pxRect(ctx, rx - 4, ry - 21, 8, 3, '#2d241e');
  pxRect(ctx, rx - 3, ry - 20, 6, 2, hats[variant]);
  if (variant === 0) {
    pxRect(ctx, rx + 2, ry - 22, 2, 2, '#fde047'); // Noble crimson beret feather
  } else if (variant === 1) {
    pxRect(ctx, rx - 4, ry - 18, 1, 5, '#15803d'); // Emerald hood drape
    pxRect(ctx, rx + 3, ry - 18, 1, 5, '#15803d');
  } else if (variant === 3) {
    pxRect(ctx, rx - 4, ry - 18, 1, 4, '#78350f'); // Artisan braid
  }
}

/** Crisp 1px Royal Forecourt Spear Guard with silver-crimson surcoat, helm plume & halberd (~24px). */
function drawRoyalSpearGuardSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tick: number,
  facingDir = 1
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const stride = Math.round(Math.sin(tick * 0.22) * 1.2);
  drawPixelEllipse(ctx, rx, ry + 2, 7, 3, 'rgba(28, 22, 18, 0.30)');

  // Separated steel-greaved legs & dark boots
  pxRect(ctx, rx - 4, ry - 6 + (stride > 0 ? 0 : 1), 3, 7, '#1e293b');
  pxRect(ctx, rx - 3, ry - 6 + (stride > 0 ? 0 : 1), 1, 4, '#94a3b8');
  pxRect(ctx, rx + 1, ry - 6 + (stride > 0 ? 1 : 0), 3, 7, '#1e293b');
  pxRect(ctx, rx + 2, ry - 6 + (stride > 0 ? 1 : 0), 1, 4, '#cbd5e1');

  // Silver-and-crimson royal surcoat with gold belt & pauldrons
  pxRect(ctx, rx - 5, ry - 17, 10, 12, '#2d241e');
  pxRect(ctx, rx - 4, ry - 16, 8, 10, '#991b1b');
  pxRect(ctx, rx - 3, ry - 16, 6, 6, '#cbd5e1');
  pxRect(ctx, rx - 2, ry - 15, 3, 4, '#f8fafc');
  pxRect(ctx, rx - 4, ry - 9, 8, 2, '#e5b84b');
  pxRect(ctx, rx - 6, ry - 16, 3, 4, '#fde047');
  pxRect(ctx, rx + 3, ry - 16, 3, 4, '#e5b84b');

  // Crested Knight Helm with Visor & Crimson Plume
  pxRect(ctx, rx - 4, ry - 24, 8, 8, '#2d241e');
  pxRect(ctx, rx - 3, ry - 23, 6, 6, '#cbd5e1');
  pxRect(ctx, rx - 3, ry - 23, 3, 4, '#f8fafc');
  pxRect(ctx, rx - 2, ry - 20, 4, 1, '#0f172a');
  pxRect(ctx, rx - 1, ry - 27, 3, 3, '#dc2626');
  pxRect(ctx, rx, ry - 27, 2, 1, '#fde047');

  // Kite Shield on opposite side of upright Royal Halberd
  const hx = facingDir >= 0 ? rx + 6 : rx - 7;
  const sx = facingDir >= 0 ? rx - 8 : rx + 4;
  pxRect(ctx, sx, ry - 15, 4, 7, '#2d241e');
  pxRect(ctx, sx + 1, ry - 14, 2, 5, '#1d4ed8');
  pxRect(ctx, sx + 1, ry - 13, 1, 3, '#fde047');

  pxRect(ctx, hx, ry - 28, 2, 27, '#593012');
  pxRect(ctx, hx - 1, ry - 32, 4, 5, '#e2e8f0');
  pxRect(ctx, hx, ry - 33, 2, 2, '#fde047');
}

/** 1px-sharp caparisoned Warhorse + Lanced Tournament Knight galloping in Jousting Lists (~28x20px). */
function drawMountedJoustingKnight(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: 1 | -1,
  faction: 'crimson' | 'sapphire',
  tick: number
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const stride = Math.round(Math.sin(tick * 0.34) * 2);
  const bob = Math.abs(stride) > 1 ? -1 : 0;

  const cloth = faction === 'crimson' ? '#9e1b24' : '#1d4ed8';
  const trim = faction === 'crimson' ? '#fde047' : '#e2e8f0';
  const coat = faction === 'crimson' ? '#7c2d12' : '#f1f5f9';
  const horseShade = faction === 'crimson' ? '#451a03' : '#94a3b8';

  drawPixelEllipse(ctx, rx, ry + 2, 12, 3, 'rgba(28, 22, 18, 0.32)');
  // Sand hoof dust puffs behind galloping charger
  if (Math.floor(tick * 0.4) % 2 === 0) {
    pxRect(ctx, rx - dir * 13, ry, 3, 2, 'rgba(229, 214, 176, 0.72)');
    pxRect(ctx, rx - dir * 16, ry - 2, 2, 2, 'rgba(229, 214, 176, 0.5)');
  }

  // Animated galloping horse legs
  pxRect(ctx, rx - 8 + stride, ry - 4, 2, 5, horseShade);
  pxRect(ctx, rx - 4 - stride, ry - 4, 2, 5, coat);
  pxRect(ctx, rx + 4 + stride, ry - 4, 2, 5, horseShade);
  pxRect(ctx, rx + 7 - stride, ry - 4, 2, 5, coat);

  // Caparisoned warhorse torso & flowing cloth Skirt
  pxRect(ctx, rx - 10, ry - 12 + bob, 20, 9, '#2d241e');
  pxRect(ctx, rx - 9, ry - 11 + bob, 18, 4, coat);
  pxRect(ctx, rx - 9, ry - 8 + bob, 18, 4, cloth);
  pxRect(ctx, rx - 7, ry - 6 + bob, 14, 1, trim);
  // Warhorse tail
  pxRect(ctx, dir > 0 ? rx - 12 : rx + 9, ry - 10 + bob, 3, 5, horseShade);

  // Armored horse neck, steel chanfron & bridle facing dir
  const headX = dir > 0 ? rx + 6 : rx - 12;
  pxRect(ctx, headX, ry - 16 + bob, 7, 7, '#2d241e');
  pxRect(ctx, headX + 1, ry - 15 + bob, 5, 5, coat);
  pxRect(ctx, dir > 0 ? headX + 4 : headX - 2, ry - 15 + bob, 4, 4, '#cbd5e1');
  pxRect(ctx, dir > 0 ? headX + 2 : headX + 3, ry - 17 + bob, 2, 2, cloth);

  // Seated Knight in steel plate, plumed greathelm & lowered jousting lance
  pxRect(ctx, rx - 4, ry - 19 + bob, 8, 8, '#2d241e');
  pxRect(ctx, rx - 3, ry - 18 + bob, 6, 6, '#94a3b8');
  pxRect(ctx, rx - 2, ry - 17 + bob, 4, 4, cloth);
  pxRect(ctx, rx - 3, ry - 25 + bob, 6, 6, '#2d241e');
  pxRect(ctx, rx - 2, ry - 24 + bob, 4, 4, '#cbd5e1');
  pxRect(ctx, rx - 1, ry - 27 + bob, 3, 2, trim); // Helm plume
  // Knight shield
  pxRect(ctx, rx - 3, ry - 17 + bob, 5, 6, '#2d241e');
  pxRect(ctx, rx - 2, ry - 16 + bob, 3, 4, cloth);
  pxRect(ctx, rx - 1, ry - 15 + bob, 1, 2, trim);
  // Extended striped wooden lance pointing in ride direction
  const lanceX0 = rx + dir * 2;
  const lanceX1 = rx + dir * 20;
  drawPixelLine(ctx, lanceX0, ry - 14 + bob, lanceX1, ry - 14 + bob, '#593012', 2);
  pxRect(ctx, Math.min(lanceX0, lanceX1) + (dir > 0 ? 15 : 0), ry - 15 + bob, 3, 2, '#f8fafc');
}

/** 1px-sharp seated adventurer/patron at Griffin Tavern outdoor Beer Garden oak benches. */
function drawSeatedTavernPatron(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tick: number,
  seatIdx: number
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  const tunics = ['#9e1b24', '#1d4ed8', '#15803d', '#b45309'] as const;
  const hats = ['#78350f', '#991b1b', '#1e3a8a', '#f5eedc'] as const;
  const toast = (Math.floor(tick * 0.08 + seatIdx * 3) % 5) === 0;

  pxRect(ctx, rx - 4, ry - 9, 8, 7, '#2d241e');
  pxRect(ctx, rx - 3, ry - 8, 6, 5, tunics[seatIdx % 4]);
  pxRect(ctx, rx - 3, ry - 15, 6, 6, '#2d241e');
  pxRect(ctx, rx - 2, ry - 13, 4, 3, '#fed7aa');
  pxRect(ctx, rx - 3, ry - 16, 6, 3, '#2d241e');
  pxRect(ctx, rx - 2, ry - 15, 4, 2, hats[seatIdx % 4]);
  if (toast) {
    pxRect(ctx, rx + 3, ry - 11, 3, 4, '#b45309');
    pxRect(ctx, rx + 3, ry - 12, 3, 1, '#fffbeb');
  }
}

/** 1px-sharp Iron & Gold Bound Secret Royal Treasure Chest (closed + sparkles or open lid). */
function drawRoyalChestSprite(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  isOpen: boolean,
  tick: number
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  drawPixelEllipse(ctx, rx + 8, ry + 13, 7, 3, 'rgba(28, 22, 18, 0.30)');
  if (isOpen) {
    pxRect(ctx, rx + 1, ry - 2, 14, 7, '#2d241e');
    pxRect(ctx, rx + 2, ry - 1, 12, 5, '#593012');
    pxRect(ctx, rx + 1, ry + 5, 14, 9, '#2d241e');
    pxRect(ctx, rx + 2, ry + 6, 12, 7, '#381d0b');
    pxRect(ctx, rx + 3, ry + 7, 10, 4, '#78350f');
    pxRect(ctx, rx + 2, ry + 5, 12, 1, '#e5b84b');
    return;
  }
  pxRect(ctx, rx + 1, ry + 2, 14, 12, '#2d241e');
  pxRect(ctx, rx + 2, ry + 3, 12, 4, '#b45309');
  pxRect(ctx, rx + 2, ry + 7, 12, 6, '#78350f');
  pxRect(ctx, rx + 2, ry + 6, 12, 2, '#e5b84b');
  pxRect(ctx, rx + 6, ry + 5, 4, 4, '#2d241e');
  pxRect(ctx, rx + 7, ry + 6, 2, 2, '#fde047');
  const sp = Math.floor(tick * 0.16) % 4;
  if (sp < 2) {
    pxRect(ctx, rx + 3 + sp * 7, ry - 1, 2, 2, '#fef08a');
  }
}

/** 1px-sharp Travelling Emerald-Gold Royal Caravan Wagon + Horse + Merchant Captain. */
function drawMerchantCaravanWagon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  tick: number
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  drawPixelEllipse(ctx, rx + 4, ry + 4, 24, 6, 'rgba(28, 22, 18, 0.34)');
  // Packhorse facing west
  pxRect(ctx, rx - 24, ry - 8, 12, 8, '#2d241e');
  pxRect(ctx, rx - 23, ry - 7, 10, 6, '#9a3412');
  pxRect(ctx, rx - 27, ry - 12, 6, 6, '#2d241e');
  pxRect(ctx, rx - 26, ry - 11, 4, 4, '#c2410c');
  pxRect(ctx, rx - 22, ry, 2, 4, '#451a03');
  pxRect(ctx, rx - 15, ry, 2, 4, '#451a03');
  // Gilded Caravan Wagon Bed + Striped Emerald-Ivory Canopy
  pxRect(ctx, rx - 10, ry - 14, 34, 16, '#2d241e');
  pxRect(ctx, rx - 9, ry - 5, 32, 6, '#78350f');
  pxRect(ctx, rx - 9, ry - 13, 32, 8, '#f5eedc');
  for (let stripe = -7; stripe < 22; stripe += 6) {
    pxRect(ctx, rx + stripe, ry - 13, 3, 8, '#047857');
  }
  pxRect(ctx, rx - 9, ry - 14, 32, 2, '#e5b84b');
  for (const wx of [rx - 5, rx + 15]) {
    pxRect(ctx, wx, ry, 7, 7, '#2d241e');
    pxRect(ctx, wx + 1, ry + 1, 5, 5, '#e5b84b');
  }
  // Glowing caravan front lantern
  pxRect(ctx, rx - 12, ry - 8, 3, 4, '#fbbf24');
  // Waving Royal Merchant Captain
  drawPlazaCitizenSprite(ctx, rx - 12, ry + 7, tick, 2);
}

/** 1px horizontal water ripple reflections (fires, forge, stained glass, lantern light). */
function drawWaterRippleReflection(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  rows: number,
  rgb: string,
  tick: number,
  alphaScale: number
): void {
  const rx = Math.round(x);
  const ry = Math.round(y);
  for (let i = 0; i < rows; i++) {
    const sway = Math.round(Math.sin(tick * 0.08 + i * 1.3 + x * 0.05) * 1.5);
    const rw = Math.max(2, w - Math.abs(i - Math.floor(rows / 2)) * 2);
    const col = `rgba(${rgb}, ${(0.28 * alphaScale).toFixed(2)})`;
    pxRect(ctx, rx - Math.floor(rw / 2) + sway, ry + i * 3, rw, 1, col);
  }
}

export function renderKingdomLiveFx(
  ctx: CanvasRenderingContext2D,
  tick: number,
  view: { x0: number; y0: number; x1: number; y1: number },
  excaliburAwakened = false,
  events?: KingdomDynamicFxSnapshot,
  playerPx?: { x: number; y: number }
): void {
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  const mode = getKingdomTimeMode();

  // 0. Stronger Multi-Lobe Drifting Pixel-Art Cloud Shadows across the 100x100 Capital
  const cloudAlphaMain = mode === 'day' ? 0.064 : mode === 'golden' ? 0.044 : 0.016;
  const cloudAlphaSub = mode === 'day' ? 0.042 : mode === 'golden' ? 0.030 : 0.010;
  const clouds: ReadonlyArray<[number, number, number, number, number]> = [
    [180, 220, 84, 38, 0.28],
    [680, 480, 96, 42, 0.21],
    [1180, 760, 88, 38, 0.25],
    [410, 1080, 98, 44, 0.19],
    [960, 1340, 86, 36, 0.23],
    [1420, 340, 76, 34, 0.26],
  ];
  for (const [bx, by, rx, ry, spd] of clouds) {
    const cx = ((bx + tick * spd) % 1920) - 160;
    if (visible(view, cx, by, 160)) {
      drawPixelEllipse(ctx, cx, by, rx, ry, `rgba(28, 22, 18, ${cloudAlphaMain})`);
      drawPixelEllipse(ctx, cx - 32, by + 7, Math.floor(rx * 0.65), Math.floor(ry * 0.65), `rgba(28, 22, 18, ${cloudAlphaSub})`);
      drawPixelEllipse(ctx, cx + 34, by - 5, Math.floor(rx * 0.55), Math.floor(ry * 0.55), `rgba(28, 22, 18, ${cloudAlphaSub})`);
    }
  }

  // 1. Flowing 3-Tone Moat Shimmer, East/West Canal Ripples & Arched Sluice Gate Waterfalls
  const flowShift = Math.floor(tick * 0.25) % 16;
  for (let x = 7; x <= 92; x += 4) {
    if (x >= 46 && x <= 53) continue;
    const py = 8 * T + 8 + ((x * 5) % 24);
    const px = x * T + flowShift;
    if (visible(view, px, py)) {
      pxRect(ctx, px, py, 6, 1, 'rgba(186, 230, 253, 0.44)');
      if (x % 8 === 3) pxRect(ctx, px + 3, py + 5, 3, 1, 'rgba(224, 242, 254, 0.35)');
    }
  }
  const canalDrop = Math.floor(tick * 0.35) % 16;
  for (const cx of [7, 92]) {
    for (let y = 13; y <= 98; y += 4) {
      const px = cx * T + ((y * 3) % 10) - 4;
      const py = y * T + canalDrop;
      if (!visible(view, px, py)) continue;
      if (y >= 63 && y <= 65) {
        const fallOffset = Math.floor(tick * 0.55) % 12;
        const gateBaseX = (cx === 7 ? 6 : 92) * T;
        pxRect(ctx, gateBaseX + 6, 64 * T + fallOffset, 2, 5, '#e0f2fe');
        pxRect(ctx, gateBaseX + 14, 64 * T + ((fallOffset + 6) % 12), 2, 5, '#ffffff');
        pxRect(ctx, gateBaseX + 22, 64 * T + ((fallOffset + 3) % 12), 2, 5, '#bae6fd');
        pxRect(ctx, gateBaseX + 4 + ((tick + y) % 18), 65 * T + 1, 5, 2, 'rgba(248, 250, 252, 0.72)');
      } else if (y >= 94) {
        pxRect(ctx, px, py, 4, 2, 'rgba(240, 249, 255, 0.65)');
      } else {
        pxRect(ctx, px, py, 1, 5, 'rgba(186, 230, 253, 0.38)');
      }
    }
  }

  // 1b. Shimmering 1px Horizontal Water Reflections (Forge, Lanterns, Bastions, Portal & Excalibur)
  const refIntensity = mode === 'night' ? 1.15 : mode === 'golden' ? 0.78 : 0.45;
  const reflections: ReadonlyArray<[number, number, number, number, string]> = [
    [7.2 * T, 23.0 * T, 14, 7, '249, 115, 22'], // West Canal: Blacksmith Forge glare
    [7.6 * T, 26.8 * T, 10, 4, '253, 224, 71'], // West Canal: Pier lantern & boat
    [7.4 * T, 46.8 * T, 10, 4, '253, 224, 71'], // West Canal: Postern bridgehead lantern
    [92.2 * T, 26.5 * T, 12, 5, '253, 224, 71'], // East Canal: Griffin Tavern warm light
    [92.2 * T, 32.3 * T, 10, 4, '253, 224, 71'], // East Canal: Tavern Pier & boat
    [92.4 * T, 46.8 * T, 10, 4, '253, 224, 71'], // East Canal: Postern bridgehead lantern
    [50.0 * T, 8.6 * T, 24, 6, '56, 189, 248'],  // North Moat: Digi-Portal azure shimmer
    [46.3 * T, 10.6 * T, 10, 4, '56, 189, 248'], // North Moat: West Portal brazier
    [53.7 * T, 10.6 * T, 10, 4, '56, 189, 248'], // North Moat: East Portal brazier
    [25.5 * T, 9.2 * T, 12, 4, '251, 146, 60'],  // North Moat: West Water Bastion
    [74.5 * T, 9.2 * T, 12, 4, '251, 146, 60'],  // North Moat: East Water Bastion
  ];
  for (const [rx, ry, rw, rows, rgb] of reflections) {
    if (visible(view, rx, ry, 40)) {
      drawWaterRippleReflection(ctx, rx, ry, rw, rows, rgb, tick, refIntensity);
    }
  }
  const exCenterX = (KINGDOM_STRUCTURES.excalibur_shrine.x + KINGDOM_STRUCTURES.excalibur_shrine.w / 2) * T;
  const exCenterY = (KINGDOM_STRUCTURES.excalibur_shrine.y + 2.4) * T;
  if (visible(view, exCenterX, exCenterY, 50)) {
    drawWaterRippleReflection(
      ctx,
      exCenterX,
      exCenterY + 6,
      16,
      5,
      excaliburAwakened ? '253, 224, 71' : '125, 211, 252',
      tick,
      refIntensity * 1.1
    );
  }

  // 1c. Four Hidden Interactive Royal Treasure Chests (glint sparkles until opened)
  const openedSet = new Set(events?.openedChests ?? []);
  for (const sp of KINGDOM_MICRO_SPOTS) {
    if (!sp.id.endsWith('-chest')) continue;
    const cx = sp.x * T;
    const cy = sp.y * T;
    if (visible(view, cx, cy, 32)) {
      drawRoyalChestSprite(ctx, cx, cy, openedSet.has(sp.id), tick);
    }
  }
  // 2. Royal Stairway Post Lantern Flicker + Braziers & Banners
  const stairLanterns: ReadonlyArray<[number, number]> = [
    [29, 19],
    [32, 19],
    [68, 19],
    [71, 19],
    [47, 37],
    [53, 37],
    [47, 39],
    [53, 39],
    [22, 63],
    [26, 63],
    [47, 63],
    [53, 63],
    [74, 63],
    [78, 63],
  ];
  for (const [lx, ly] of stairLanterns) {
    const px = lx * T;
    const py = ly * T;
    if (!visible(view, px, py)) continue;
    if ((Math.floor(tick * 0.2) + lx + ly) % 3 !== 0) {
      pxRect(ctx, px - 2, py - 13, 4, 3, 'rgba(254, 240, 138, 0.52)');
      pxRect(ctx, px - 1, py - 12, 2, 2, '#fffbeb');
    }
  }
  for (const prop of KINGDOM_PROPS) {
    const px = prop.x * T;
    const py = prop.y * T;
    if (!visible(view, px, py)) continue;
    const phase = (prop.x * 7 + prop.y * 13 + Math.floor(tick * 0.16)) % 4;
    if (prop.kind === 'brazier') {
      const h = 3 + (phase % 3);
      pxRect(ctx, px + 6, py + 2 - (phase % 2), 4, h, phase % 2 === 0 ? '#fbbf24' : '#f97316');
      pxRect(ctx, px + 7, py + 1 - (phase % 2), 2, 2, '#fef9c3');
    } else if (prop.kind === 'banner') {
      const shift = phase % 2 === 0 ? 1 : 0;
      pxRect(ctx, px + 5, py - 2 + shift, 7, 3, prop.variant === 1 ? '#1d4ed8' : '#dc2626');
      pxRect(ctx, px + 7, py - 1 + shift, 3, 1, '#fde047');
    }
  }
  // 2b. North Portal Twin Entrance Braziers flicker (46.3, 11.4 & 53.7, 11.4)
  for (const bxT of [46.3, 53.7]) {
    const px = Math.round(bxT * T);
    const py = Math.round(11.4 * T);
    if (visible(view, px, py)) {
      const f = Math.floor(tick * 0.22 + bxT) % 3;
      pxRect(ctx, px - 2, py - 12 - (f % 2), 4, 3 + (f % 2), f === 0 ? '#7dd3fc' : '#38bdf8');
      pxRect(ctx, px - 1, py - 12, 2, 2, '#f0f9ff');
    }
  }

  // 3. Royal Blacksmith: Spinning Canal Waterwheel + White Foam, Chimney Plumes, Arched Forge & Smithing
  const wCx = Math.round(8.15 * T);
  const wCy = Math.round(19.6 * T);
  if (visible(view, wCx, wCy, 96)) {
    const rot = tick * 0.08;
    for (let i = 0; i < 6; i++) {
      const a = rot + (i * Math.PI) / 3;
      const sx = wCx + Math.round(Math.cos(a) * 8);
      const sy = wCy + Math.round(Math.sin(a) * 14);
      pxRect(ctx, sx - 2, sy - 1, 5, 3, '#b45309');
      pxRect(ctx, sx - 1, sy, 3, 1, '#fde68a');
    }
    // Churning white foam & splash spray where lower paddles strike West Canal
    const sp = Math.floor(tick * 0.35) % 4;
    drawPixelEllipse(ctx, wCx, wCy + 17, 9 + (sp % 2), 4, 'rgba(224, 242, 254, 0.78)');
    drawPixelEllipse(ctx, wCx - 1, wCy + 16, 6, 3, '#ffffff');
    pxRect(ctx, wCx - 7 + sp * 3, wCy + 12, 3, 2, '#e0f2fe');
    pxRect(ctx, wCx + 4 - (sp % 2) * 2, wCy + 13, 2, 2, '#ffffff');
    // Downstream drifting white canal foam streaks in X=8
    for (let d = 0; d < 3; d++) {
      const fy = wCy + 22 + ((Math.floor(tick * 0.4) + d * 9) % 24);
      pxRect(ctx, wCx - 4 + (d % 2) * 5, fy, 4, 2, 'rgba(248, 250, 252, 0.72)');
    }
  }

  const bs = KINGDOM_STRUCTURES.blacksmith_forge;
  const smX = (bs.x + 2) * T + 8;
  const smY = (bs.y - 1) * T - 2;
  if (visible(view, smX, smY, 160)) {
    // Rich clustered chimney smoke billowing gently northeast
    for (let i = 0; i < 6; i++) {
      const drift = (Math.floor(tick * 0.22) + i * 7) % 42;
      const sx = smX + Math.round(drift * 0.22 + Math.sin((tick + i * 9) * 0.08) * 3);
      const sy = smY - drift;
      const sz = 4 + Math.min(4, drift >> 3);
      const smokeCol =
        drift < 12
          ? 'rgba(100, 116, 139, 0.62)'
          : drift < 28
            ? 'rgba(203, 213, 225, 0.56)'
            : 'rgba(241, 245, 249, 0.34)';
      drawPixelEllipse(ctx, sx, sy, sz, Math.max(2, sz - 1), smokeCol);
    }
    if (Math.floor(tick * 0.2) % 7 === 0) {
      pxRect(ctx, smX + (tick % 7) - 3, smY - 6, 2, 2, '#fb923c');
    }

    // Flickering flames behind the arched stone forge iron grate
    const fTick = Math.floor(tick * 0.22);
    const flX = bs.x * T + 26;
    const flY = bs.y * T + 162;
    for (let i = 0; i < 3; i++) {
      const fh = 6 + ((fTick + i * 2) % 5);
      pxRect(ctx, flX + 4 + i * 6, flY + 14 - fh, 3, fh, (fTick + i) % 2 === 0 ? '#fbbf24' : '#f97316');
      pxRect(ctx, flX + 5 + i * 6, flY + 13 - Math.floor(fh * 0.6), 1, 3, '#fef9c3');
    }
    // Pulsing coal heap embers on left fuel terrace (15.3*T, 28.4*T)
    if (Math.floor(tick * 0.16) % 2 === 0) {
      pxRect(ctx, Math.round(15.2 * T), Math.round(28.4 * T), 2, 2, '#fbbf24');
      pxRect(ctx, Math.round(15.5 * T), Math.round(28.5 * T), 2, 1, '#f97316');
    }
    // Subtle quench trough steam wisps on right terrace (27.2*T, 28.4*T)
    const steamOff = Math.floor(tick * 0.18) % 10;
    pxRect(ctx, Math.round(27.0 * T), Math.round(28.4 * T) - steamOff, 2, 2, 'rgba(241, 245, 249, 0.56)');
    pxRect(ctx, Math.round(27.4 * T), Math.round(28.3 * T) - ((steamOff + 5) % 10), 2, 2, 'rgba(241, 245, 249, 0.45)');

    // Hammering Blacksmith NPC beside horned anvil (24.4*T, 29.0*T)
    const strikePhase = Math.floor(tick * 0.14) % 4;
    const isStrike = strikePhase === 0;
    drawAmbientPerson(ctx, Math.round(24.4 * T), Math.round(29.0 * T), 0, {
      tunic: '#78350f',
      cloak: '#451a03',
      head: '#fed7aa',
      weaponRaise: isStrike ? 0 : strikePhase,
    });
    if (isStrike) {
      for (let i = 0; i < 5; i++) {
        pxRect(
          ctx,
          Math.round(25.4 * T) + ((i * 3 + tick) % 7) - 3,
          Math.round(28.5 * T) - ((i * 2 + (tick % 5)) % 6),
          2,
          2,
          i % 2 === 0 ? '#fde047' : '#fb923c'
        );
      }
    }
  }

  // 4. Griffin Tavern Cozy Chimney Smoke & Warm Beer-Garden Lanterns
  const tavSmX = Math.round(84.75 * T);
  const tavSmY = Math.round(14.5 * T);
  if (visible(view, tavSmX, tavSmY, 120)) {
    for (let i = 0; i < 5; i++) {
      const drift = (Math.floor(tick * 0.17) + i * 8) % 38;
      const sx = tavSmX + Math.round(drift * 0.14 + Math.cos((tick + i * 11) * 0.07) * 2.5);
      const sy = tavSmY - drift;
      const sz = 3 + Math.min(3, Math.floor(drift / 11));
      const smokeCol =
        drift < 12
          ? 'rgba(203, 213, 225, 0.52)'
          : drift < 24
            ? 'rgba(226, 232, 240, 0.38)'
            : 'rgba(241, 245, 249, 0.22)';
      drawPixelEllipse(ctx, sx, sy, sz, Math.max(2, sz - 1), smokeCol);
    }
  }
  for (const [lx, ly] of [
    [78.3, 27.7],
    [81.7, 27.7],
    [75.3, 28.1],
    [84.4, 28.1],
  ] as const) {
    const px = Math.round(lx * T);
    const py = Math.round(ly * T);
    if (visible(view, px, py) && (Math.floor(tick * 0.18) + Math.round(lx)) % 3 !== 0) {
      pxRect(ctx, px - 2, py, 4, 3, 'rgba(253, 224, 71, 0.48)');
    }
  }

  // 5. Mage Tower Faceted Amethyst Crystal inside Rotating Astrolabe Ring, Ritual Sigil & Portal Torches
  const mt = KINGDOM_STRUCTURES.mage_tower;
  const mCx = (mt.x + mt.w / 2) * T;
  const mCy = mt.y * T - 30 + Math.round(Math.sin(tick * 0.06) * 3);
  if (visible(view, mCx, mCy + 60, 140)) {
    // Back arc of tilted golden astrolabe ring
    for (let i = 0; i < 12; i++) {
      const a = Math.PI + (i / 11) * Math.PI;
      const rx = Math.round(mCx + Math.cos(a) * 18);
      const ry = Math.round(mCy + Math.sin(a) * 8);
      pxRect(ctx, rx, ry, 2, 2, i % 3 === 0 ? '#e5b84b' : '#b8860b');
    }
    // Sharp 1px-outlined octahedral faceted amethyst crystal hovering cleanly inside astrolabe
    pxRect(ctx, mCx - 5, mCy - 6, 10, 12, '#240d3d');
    pxRect(ctx, mCx - 3, mCy - 9, 6, 3, '#240d3d');
    pxRect(ctx, mCx - 3, mCy + 6, 6, 3, '#240d3d');
    pxRect(ctx, mCx - 1, mCy - 10, 2, 1, '#240d3d');
    pxRect(ctx, mCx - 1, mCy + 9, 2, 1, '#240d3d');
    pxRect(ctx, mCx - 4, mCy - 5, 4, 10, '#a855f7');
    pxRect(ctx, mCx, mCy - 5, 4, 10, '#6b21a8');
    pxRect(ctx, mCx - 2, mCy - 8, 2, 16, '#f0abfc');
    pxRect(ctx, mCx, mCy - 8, 2, 16, '#9333ea');
    pxRect(ctx, mCx - 2, mCy - 6, 2, 6, '#ffffff');
    // Front arc of golden astrolabe ring + 6 orbiting rune sparks
    for (let i = 0; i < 12; i++) {
      const a = (i / 11) * Math.PI;
      const rx = Math.round(mCx + Math.cos(a) * 18);
      const ry = Math.round(mCy + Math.sin(a) * 8);
      pxRect(ctx, rx, ry, 2, 2, i % 2 === 0 ? '#fde047' : '#e5b84b');
    }
    for (let i = 0; i < 6; i++) {
      const ang = tick * 0.05 + (i * Math.PI * 2) / 6;
      const ox = Math.round(Math.cos(ang) * 23);
      const oy = Math.round(Math.sin(ang) * 9);
      pxRect(ctx, mCx + ox - 1, mCy + oy - 1, 3, 3, i % 2 === 0 ? '#fde047' : '#e879f9');
    }
    // Twin flickering violet crystal flames on Arcane Portal torches
    for (const bx of [mCx - 28, mCx + 28]) {
      const fShift = (Math.floor(tick * 0.2) + bx) % 2;
      pxRect(ctx, bx - 2, (mt.y + mt.h) * T - 36 - fShift, 4, 5 + fShift, '#e879f9');
      pxRect(ctx, bx - 1, (mt.y + mt.h) * T - 35, 2, 3, '#fdf4ff');
    }
  }
  // Gentle breathing pulse on West Ritual Rune Circle center sigil (13.3*T, 47.8*T)
  const rcFxX = Math.round(13.3 * T);
  const rcFxY = Math.round(47.8 * T);
  if (visible(view, rcFxX, rcFxY, 90)) {
    const rPulse = Math.floor(tick * 0.14) % 4;
    if (rPulse < 2) {
      pxRect(ctx, rcFxX - 2, rcFxY - 2, 4, 4, '#fdf4ff');
      pxRect(ctx, rcFxX + (rPulse === 0 ? 12 : -12), rcFxY - 6, 2, 2, '#fde047');
    }
  }
  for (const lx of [15.3, 24.7]) {
    const px = Math.round(lx * T);
    const py = Math.round(55.2 * T - 16);
    if (visible(view, px, py) && (Math.floor(tick * 0.2) + Math.round(lx)) % 2 === 0) {
      pxRect(ctx, px - 2, py, 4, 3, 'rgba(232, 121, 249, 0.5)');
    }
  }

  // 6. Excalibur Shrine Smooth Multi-Tier Light Pillar, Pool Ripples & Rising Motes
  const ex = KINGDOM_STRUCTURES.excalibur_shrine;
  const exX = (ex.x + ex.w / 2) * T;
  const exY = (ex.y + 1) * T;
  if (visible(view, exX, exY, 130)) {
    const pulse = 0.5 + 0.5 * Math.sin(tick * 0.055);
    const beamH = excaliburAwakened ? 66 : 48;
    const beamBaseY = exY - 6;
    const rgb = excaliburAwakened ? '253, 224, 71' : '56, 189, 248';
    pxRect(ctx, exX - 11, beamBaseY - Math.round(beamH * 0.55), 22, Math.round(beamH * 0.55), `rgba(${rgb}, ${(0.045 + pulse * 0.025).toFixed(3)})`);
    pxRect(ctx, exX - 7, beamBaseY - Math.round(beamH * 0.78), 14, Math.round(beamH * 0.78), `rgba(${rgb}, ${(0.075 + pulse * 0.035).toFixed(3)})`);
    pxRect(ctx, exX - 4, beamBaseY - beamH, 8, beamH, `rgba(254, 249, 195, ${(0.095 + pulse * 0.05).toFixed(3)})`);
    pxRect(ctx, exX - 2, beamBaseY - beamH + 4, 4, beamH - 4, `rgba(255, 255, 255, ${(0.14 + pulse * 0.07).toFixed(3)})`);
    pxRect(ctx, exX - 1, beamBaseY - beamH + 10, 2, beamH - 10, `rgba(255, 255, 255, ${(0.18 + pulse * 0.08).toFixed(3)})`);

    // 3-tone animated water ripples gently shimmering in reflection pool
    for (let i = 0; i < 4; i++) {
      const rx = exX - 26 + i * 15 + Math.round(Math.sin(tick * 0.05 + i) * 3);
      const ry = exY + 20 + (i % 2 === 0 ? -9 : 11);
      pxRect(ctx, rx, ry, 5 + (i % 2) * 2, 1, i % 2 === 0 ? '#bae6fd' : '#7dd3fc');
    }

    // 8 slowly rising golden & azure motes ascending along Excalibur pillar
    const count = excaliburAwakened ? 10 : 8;
    for (let i = 0; i < count; i++) {
      const rise = (tick * 0.24 + i * 8) % 52;
      const sx = exX + Math.round(Math.sin(tick * 0.04 + i * 1.9) * (excaliburAwakened ? 20 : 14));
      const sy = exY + 8 - Math.round(rise);
      pxRect(ctx, sx, sy, 2, 2, i % 2 === 0 ? '#fde047' : '#bae6fd');
    }
    // 8 Drifting Ivory-Gold Petals & Luminous Motes in Excalibur Plaza
    for (let p = 0; p < 8; p++) {
      const pxP = exX - 110 + ((p * 37 + Math.floor(tick * 0.35)) % 220);
      const pyP = exY - 50 + ((p * 23 + Math.floor(tick * 0.25)) % 120);
      pxRect(ctx, pxP, pyP, 2, 2, p % 2 === 0 ? '#fef3c7' : '#bae6fd');
    }
    if (excaliburAwakened) {
      drawPixelEllipse(ctx, exX, exY + 12, 15, 7, 'rgba(253, 224, 71, 0.22)');
    }
  }

  // 7. North Digi-World Portal Gentle Ripple Ring
  const pX = KINGDOM_RETURN_GATE.centerX * T;
  const pY = Math.round(5.05 * T);
  if (visible(view, pX, pY, 80)) {
    const pOrb = (tick * 0.08) % (Math.PI * 2);
    for (let i = 0; i < 4; i++) {
      const a = pOrb + i * 1.57;
      const h = hash2(i, Math.floor(tick / 12));
      pxRect(
        ctx,
        pX + Math.round(Math.cos(a) * 24),
        pY + Math.round(Math.sin(a) * 12),
        2,
        2,
        h % 2 === 0 ? '#e0f2fe' : '#38bdf8'
      );
    }
  }

  // 8. Royal Castle Gatehouse Torches, Spire Pennants & Animated Side Rose-Garden Fountains
  const rc = KINGDOM_STRUCTURES.royal_castle;
  const rcX = (rc.x + rc.w / 2) * T;
  const rcY = rc.y * T;
  if (visible(view, rcX, rcY + 120, 240)) {
    for (const [idx, tx] of [
      [0, 47.2 * T],
      [1, 52.8 * T],
    ] as const) {
      const ty = 29 * T;
      const f = Math.floor(tick * 0.22 + idx) % 3;
      pxRect(ctx, tx - 2, ty - 4 - (f % 2), 4, 4 + (f % 2), f === 0 ? '#fbbf24' : '#f97316');
      pxRect(ctx, tx - 1, ty - 4, 2, 2, '#fef9c3');
    }
    const flutter = Math.floor(tick * 0.14) % 2;
    pxRect(ctx, rcX + 2, rcY - 73 + flutter, 10, 4, '#ef4444');
    pxRect(ctx, rcX + 4, rcY - 72 + flutter, 5, 2, '#fde047');
    for (const [fxOff, fCol] of [
      [-96, '#be2530'],
      [96, '#be2530'],
      [-160, '#2563eb'],
      [160, '#2563eb'],
    ] as const) {
      const sy = Math.abs(fxOff) > 120 ? rcY + 2 : rcY - 30;
      pxRect(ctx, rcX + fxOff + 2, sy + ((flutter + 1) % 2), 8, 3, fCol);
      pxRect(ctx, rcX + fxOff + 4, sy + ((flutter + 1) % 2), 3, 1, '#fde047');
    }
    // Animated water jet sparkles & ripples on both Side Parterre Fountains
    for (const [idx, gxT] of [
      [0, 35.1],
      [1, 64.8],
    ] as const) {
      const fx = Math.round(gxT * T);
      const fy = Math.round(24.0 * T);
      const fTick = Math.floor(tick * 0.26 + idx * 3) % 4;
      pxRect(ctx, fx - 1, fy - 17 - (fTick % 2), 2, 2, '#e0f2fe');
      pxRect(ctx, fx - 4 + (fTick % 3), fy - 12 + (fTick % 3), 1, 2, '#bae6fd');
      pxRect(ctx, fx + 3 - (fTick % 3), fy - 12 + ((fTick + 1) % 3), 1, 2, '#bae6fd');
      pxRect(ctx, fx - 5 + fTick * 2, fy - 1, 3, 1, '#ffffff');
    }
  }

  // 9. Royal Chapel Brass Bell Glint/Clapper Sway, Portal/Gate Lanterns & Double Prayer Fountain
  const ch = KINGDOM_STRUCTURES.royal_chapel;
  const bellX = ch.x * T + 42;
  const bellY = ch.y * T + 22;
  if (visible(view, bellX, bellY, 100)) {
    const chimePhase = Math.floor(tick * 0.1) % 6;
    if (chimePhase < 2) {
      pxRect(ctx, bellX - 3, bellY - 3, 4, 3, '#fef9c3');
    }
    pxRect(ctx, bellX - 1 + (chimePhase % 2 === 0 ? 1 : -1), bellY + 8, 2, 3, '#fde047');
  }
  const pfX = Math.round(69.8 * T);
  const pfY = Math.round(84.2 * T);
  if (visible(view, pfX, pfY, 64)) {
    const drop = Math.floor(tick * 0.3) % 5;
    pxRect(ctx, pfX - 1, pfY - 19 - (drop % 3), 2, 2, '#e0f2fe');
    pxRect(ctx, pfX - 4 + drop, pfY - 14 + drop, 1, 2, '#bae6fd');
    pxRect(ctx, pfX + 4 - drop, pfY - 13 + ((drop + 2) % 4), 1, 2, '#e0f2fe');
    if (drop % 2 === 0) pxRect(ctx, pfX - 6 + drop, pfY - 2, 2, 1, '#ffffff');
  }
  for (const [lx, ly] of [
    [72.75, 81.6],
    [77.25, 81.6],
    [72.4, 84.3],
    [77.6, 84.3],
  ] as const) {
    const fx = Math.round(lx * T);
    const fy = Math.round(ly * T);
    if (visible(view, fx, fy) && (Math.floor(tick * 0.18) + Math.round(lx * 10)) % 2 === 0) {
      pxRect(ctx, fx - 1, fy - 1, 3, 2, '#fffbeb');
    }
  }

  // 9b. Jousting Arena Drifting Sand Motes, Fluttering Pennants & Gate Lanterns
  const jxMid = 25 * T;
  const jyMid = 80 * T;
  if (visible(view, jxMid, jyMid, 260)) {
    for (let i = 0; i < 8; i++) {
      const lx = Math.round(14 * T + ((i * 49 + tick * 0.45) % (22 * T)));
      const ly = Math.round((i % 2 === 0 ? 77.6 : 82.4) * T + Math.sin(tick * 0.08 + i) * 3);
      if (visible(view, lx, ly, 32)) {
        pxRect(ctx, lx, ly, 2, 1, 'rgba(244, 226, 182, 0.65)');
      }
    }
    const fl = Math.floor(tick * 0.14) % 2;
    for (const [fx, fy, col] of [
      [12.6, 65.4, '#be2530'],
      [25.0, 64.5, '#be2530'],
      [37.4, 65.4, '#2563eb'],
      [12.9, 73.7, '#be2530'],
      [36.9, 73.7, '#2563eb'],
    ] as const) {
      pxRect(ctx, Math.round(fx * T) + 2, Math.round(fy * T) + fl, 8, 3, col);
    }
    for (const [gx, gy] of [
      [39.5, 78.3],
      [39.5, 81.8],
      [22.3, 86.5],
      [27.5, 86.5],
    ] as const) {
      if ((Math.floor(tick * 0.2) + Math.round(gx)) % 2 === 0) {
        pxRect(ctx, Math.round(gx * T) - 1, Math.round(gy * T - 20), 3, 2, '#fffbeb');
      }
    }
  }

  // 10. Plaza Street & South Gatehouse Lanterns + Entrance Fire Braziers
  for (const [lx, ly, oy] of [
    [41.5, 45.2, -18],
    [58.5, 45.2, -18],
    [41.5, 58.2, -18],
    [58.5, 58.2, -18],
    [46.8, 90.3, -5],
    [53.2, 90.3, -5],
    [46.8, 94.8, -5],
    [53.2, 94.8, -5],
  ] as const) {
    const px = Math.round(lx * T);
    const py = Math.round(ly * T + oy);
    if (!visible(view, px, py)) continue;
    if ((Math.floor(tick * 0.18) + Math.round(lx + ly)) % 3 !== 0) {
      pxRect(ctx, px - 2, py, 4, 3, 'rgba(254, 240, 138, 0.48)');
      pxRect(ctx, px - 1, py + 1, 2, 2, '#fffbeb');
    }
  }
  for (const [idx, bxT, byT] of [
    [0, 46.2, 95.6],
    [1, 53.8, 95.6],
  ] as const) {
    const fx = Math.round(bxT * T);
    const fy = Math.round(byT * T);
    if (visible(view, fx, fy, 40)) {
      const f = Math.floor(tick * 0.24 + idx) % 3;
      pxRect(ctx, fx - 3, fy - 14 - (f % 2), 6, 4 + (f % 2), f === 0 ? '#fbbf24' : '#f97316');
      pxRect(ctx, fx - 1, fy - 14, 2, 3, '#fef9c3');
    }
  }

  // 11. Living Ambient Citizens, Patrolling Royal Knights & Drilling Soldiers
  // 11a. 2 Armored Knights Patrolling King's Avenue (X: 47.2 & 52.8, Y: 67.5..84.5)
  const kPhaseA = 0.5 + 0.5 * Math.sin(tick * 0.014);
  const kPhaseB = 0.5 + 0.5 * Math.sin(tick * 0.014 + Math.PI);
  for (const [kx, ky, dir] of [
    [47.2 * T, (67.5 + kPhaseA * 17) * T, Math.cos(tick * 0.014)],
    [52.8 * T, (67.5 + kPhaseB * 17) * T, Math.cos(tick * 0.014 + Math.PI)],
  ] as const) {
    if (visible(view, kx, ky)) {
      drawRoyalSpearGuardSprite(ctx, kx, ky, tick, dir >= 0 ? 1 : -1);
    }
  }
  // 11b. 2 Royal Spear Guards Patrolling Castle Forecourt (Y: 35.1)
  const cPhase = 0.5 + 0.5 * Math.sin(tick * 0.02);
  const cDir = Math.cos(tick * 0.02) >= 0 ? 1 : -1;
  for (const [kx, ky, dir] of [
    [(39 + cPhase * 6) * T, 35.1 * T, cDir],
    [(61 - cPhase * 6) * T, 35.1 * T, -cDir],
  ] as const) {
    if (visible(view, kx, ky)) {
      drawRoyalSpearGuardSprite(ctx, kx, ky, tick + 12, dir);
    }
  }
  // 11c. 4 Strolling Citizens around Excalibur Plaza
  const plazaPaths: ReadonlyArray<[number, number, number, number, number]> = [
    [45.5, 48.0, 14, 18, 0.024],
    [54.5, 48.0, 14, 18, 0.021],
    [45.5, 55.2, 18, 10, 0.022],
    [54.5, 55.2, 18, 10, 0.019],
  ];
  for (let idx = 0; idx < plazaPaths.length; idx++) {
    const [cxOff, cyOff, rx, ry, speed] = plazaPaths[idx];
    const a = tick * speed;
    const tx = cxOff * T + Math.cos(a) * rx;
    const ty = cyOff * T + Math.sin(a) * ry;
    if (visible(view, tx, ty)) {
      drawPlazaCitizenSprite(ctx, tx, ty, tick, (idx % 4) as 0 | 1 | 2 | 3);
    }
  }
  // 11d. 2 Drilling Barracks Soldiers (Knight in Melee Ring + Ranger shooting angled arrows across firing line)
  const spX = Math.round(77.6 * T);
  const spY = Math.round(54.2 * T);
  if (visible(view, spX, spY, 96)) {
    drawBarracksSoldierSprite(ctx, spX, spY, 'swordsman', tick);
  }
  const arX = Math.round(81.0 * T);
  const arY = Math.round(55.5 * T);
  if (visible(view, arX, arY, 120)) {
    drawBarracksSoldierSprite(ctx, arX, arY, 'archer', tick);
    const cycle = Math.floor((tick * 0.9) / 60);
    const targetX = 85 * T + 11;
    const targetY = (52 + (cycle % 3) * 3) * T + 13;
    const sx0 = arX + 9;
    const sy0 = arY - 12;
    const dx = targetX - sx0;
    const dy = targetY - sy0;
    const len = Math.max(1, Math.hypot(dx, dy));
    const ux = dx / len;
    const uy = dy / len;
    const prog = ((tick * 0.9) % 60) / 48;
    if (prog <= 1) {
      const hx = sx0 + dx * prog;
      const hy = sy0 + dy * prog;
      const tx = hx - ux * 5;
      const ty = hy - uy * 5;
      drawPixelLine(ctx, tx, ty, hx, hy, '#593012', 1);
      pxRect(ctx, Math.round(tx), Math.round(ty), 2, 1, '#dc2626');
      pxRect(ctx, Math.round(hx), Math.round(hy), 2, 1, '#e2e8f0');
    } else {
      pxRect(ctx, targetX - 2, targetY - 1, 3, 2, '#fde047');
    }
  }
  const bar = KINGDOM_STRUCTURES.knights_barracks;
  const barDoorCx = (79 + 82) * T * 0.5;
  const barCx = (bar.x + bar.w * 0.5) * T;
  const barCy = (bar.y + bar.h * 0.5) * T;
  if (visible(view, barCx, barCy, 220)) {
    for (const [idx, tx] of [
      [0, barDoorCx - 27],
      [1, barDoorCx + 27],
    ] as const) {
      const f = Math.floor(tick * 0.24 + idx * 2) % 3;
      const ty = (bar.y + bar.h) * T - 39;
      pxRect(ctx, tx - 2, ty - (f % 2), 4, 3 + (f % 2), f === 0 ? '#fbbf24' : '#f97316');
      pxRect(ctx, tx - 1, ty - 1, 2, 2, '#fef08a');
    }
    const wtApexX = bar.x * T + bar.w * T - 30;
    const wtFlagY = bar.y * T - 37;
    const wv1 = Math.round(Math.sin(tick * 0.14));
    const wv2 = Math.round(Math.sin(tick * 0.14 - 1.1));
    pxRect(ctx, wtApexX + 2, wtFlagY, 5, 4, '#1d4ed8');
    pxRect(ctx, wtApexX + 7, wtFlagY + wv1, 5, 3, '#2563eb');
    pxRect(ctx, wtApexX + 12, wtFlagY + 1 + wv2, 3, 2, '#fde047');

    const ctFlagX = Math.round(71.65 * T) + Math.floor(Math.round(3.0 * T) / 2);
    const ctFlagY = Math.round(55.4 * T) - 22;
    pxRect(ctx, ctFlagX + 2, ctFlagY, 4, 3, '#1e3a8a');
    pxRect(ctx, ctFlagX + 6, ctFlagY + wv2, 4, 2, '#fde047');
  }

  // 11e. Griffin Tavern Seated Beer-Garden Patrons, Gatehouse Guards, King's Avenue Citizens & Chapel Visitors
  for (const [cx, cy, seatIdx] of [
    [72.4 * T, 30.2 * T, 0],
    [73.5 * T, 30.9 * T, 1],
    [85.2 * T, 30.2 * T, 2],
    [86.3 * T, 30.9 * T, 3],
  ] as const) {
    if (visible(view, cx, cy)) {
      drawSeatedTavernPatron(ctx, cx, cy, tick, seatIdx);
    }
  }
  for (const [kx, ky, fDir] of [
    [46.4 * T, 95.3 * T, 1],
    [53.6 * T, 95.3 * T, -1],
    [46.4 * T, 12.1 * T, 1],
    [53.6 * T, 12.1 * T, -1],
  ] as const) {
    if (visible(view, kx, ky)) {
      drawRoyalSpearGuardSprite(ctx, kx, ky, 0, fDir);
    }
  }
  for (const [cx, cy, variant] of [
    [(74.2 + Math.sin(tick * 0.018) * 0.7) * T, 31.4 * T, 3],
    [(83.8 + Math.cos(tick * 0.016) * 0.6) * T, 30.9 * T, 0],
    [(68.8 + Math.sin(tick * 0.015) * 1.2) * T, 85.9 * T, 1],
    [(81.0 + Math.cos(tick * 0.017) * 1.1) * T, 85.9 * T, 2],
    [47.8 * T, (73.5 + Math.sin(tick * 0.013) * 5.2) * T, 1],
    [52.2 * T, (79.5 + Math.cos(tick * 0.014) * 5.2) * T, 0],
  ] as const) {
    if (visible(view, cx, cy)) {
      drawPlazaCitizenSprite(ctx, cx, cy, tick, variant);
    }
  }

  // 11f. Mounted Jousting Knights Actively Charging Along Both Lists Lanes (+ Tournament Confetti)
  const joustActive = Boolean(events?.joustingActive);
  const jSpeed = joustActive ? 0.036 : 0.024;
  const jPhase = (tick * jSpeed) % (Math.PI * 2);
  const jT = 0.5 - 0.5 * Math.cos(jPhase);
  const crimsonDir: 1 | -1 = Math.sin(jPhase) >= 0 ? 1 : -1;
  const sapphireDir: 1 | -1 = crimsonDir === 1 ? -1 : 1;
  const crimsonX = (14.5 + jT * 21.0) * T;
  const sapphireX = (35.5 - jT * 21.0) * T;
  if (visible(view, crimsonX, 78.0 * T, 64)) {
    drawMountedJoustingKnight(ctx, crimsonX, 78.0 * T, crimsonDir, 'crimson', tick);
  }
  if (visible(view, sapphireX, 82.0 * T, 64)) {
    drawMountedJoustingKnight(ctx, sapphireX, 82.0 * T, sapphireDir, 'sapphire', tick);
  }
  if (Math.abs(jT - 0.5) < (joustActive ? 0.09 : 0.055) && visible(view, 25 * T, 80 * T, 80)) {
    const cBurst = joustActive ? 9 : 5;
    for (let s = 0; s < cBurst; s++) {
      const a = tick * 0.4 + s * 1.1;
      const d = 4 + ((s * 3 + tick) % 8);
      pxRect(
        ctx,
        25 * T + Math.round(Math.cos(a) * d),
        80 * T + Math.round(Math.sin(a) * d),
        2,
        2,
        s % 2 === 0 ? '#fde047' : '#fb923c'
      );
    }
  }
  if (joustActive && visible(view, 25 * T, 78 * T, 220)) {
    for (let c = 0; c < 18; c++) {
      const cx = Math.round(12 * T + ((c * 31 + Math.floor(tick * 0.4)) % (26 * T)));
      const cy = Math.round(70 * T + ((c * 19 + Math.floor(tick * 0.6)) % (15 * T)));
      pxRect(ctx, cx, cy, 2, 2, c % 3 === 0 ? '#fde047' : c % 3 === 1 ? '#dc2626' : '#38bdf8');
    }
  }

  // 11g. Dynamic Royal Guard Parade down King's Avenue (events?.paradeActive)
  if (events?.paradeActive) {
    const leadY = 34 + events.paradeProgress * 55;
    for (let row = 0; row < 3; row++) {
      const py = (leadY - row * 2.5) * T;
      if (py < 32 * T || py > 92 * T) continue;
      for (const pxCol of [48.7 * T, 51.3 * T]) {
        if (visible(view, pxCol, py, 48)) {
          drawRoyalSpearGuardSprite(ctx, pxCol, py, tick + row * 7, row % 2 === 0 ? 1 : -1);
        }
      }
    }
    for (let p = 0; p < 14; p++) {
      const pxP = Math.round((47.5 + ((p * 0.37) % 5.0)) * T);
      const pyP = Math.round((leadY - 6 + ((p * 1.1 + tick * 0.08) % 8.5)) * T);
      if (visible(view, pxP, pyP, 32)) {
        pxRect(ctx, pxP, pyP, 2, 2, p % 2 === 0 ? '#fde047' : '#e11d48');
      }
    }
  }

  // 11h. Dynamic Travelling Royal Caravan parked in Excalibur SE Apron (events?.caravanActive)
  if (events?.caravanActive) {
    let offsetT = 0;
    if (events.caravanProgress < 0.1) {
      offsetT = (1 - events.caravanProgress / 0.1) * 5;
    } else if (events.caravanProgress > 0.9) {
      offsetT = ((events.caravanProgress - 0.9) / 0.1) * 5;
    }
    const carX = Math.round((55.8 + offsetT) * T);
    const carY = Math.round(59.4 * T);
    if (visible(view, carX, carY, 80)) {
      drawMerchantCaravanWagon(ctx, carX, carY, tick);
    }
  }

  // 11i. Sovereign Crown Footstep Aura (events?.sovereignAuraActive)
  if (events?.sovereignAuraActive && playerPx && visible(view, playerPx.x, playerPx.y, 48)) {
    for (let i = 0; i < 6; i++) {
      const ang = tick * 0.08 + (i * Math.PI * 2) / 6;
      const ax = Math.round(playerPx.x + Math.cos(ang) * 11);
      const ay = Math.round(playerPx.y + 4 + Math.sin(ang) * 5);
      pxRect(ctx, ax, ay, 2, 2, i % 2 === 0 ? '#fde047' : '#38bdf8');
    }
  }

  // 12. Soaring Pixel Courtyard Doves across Castle, Excalibur Plaza & Abbey
  const doves: ReadonlyArray<[number, number, number, number, number]> = [
    [50 * T, 25 * T, 76, 20, 0.015],
    [47 * T, 51 * T, 118, 34, -0.013],
    [53 * T, 53 * T, 96, 28, 0.017],
    [74 * T, 73 * T, 68, 22, -0.014],
  ];
  for (let i = 0; i < doves.length; i++) {
    const [bx, by, rx, ry, spd] = doves[i];
    const ang = tick * spd + i * 1.6;
    const dx = Math.round(bx + Math.cos(ang) * rx);
    const dy = Math.round(by + Math.sin(ang) * ry);
    if (!visible(view, dx, dy, 40)) continue;
    const flap = Math.floor(tick * 0.22 + i) % 2 === 0;
    pxRect(ctx, dx - 1, dy, 3, 2, '#f5eedc');
    pxRect(ctx, dx - 3, dy + (flap ? -1 : 1), 2, 1, '#ffffff');
    pxRect(ctx, dx + 2, dy + (flap ? -1 : 1), 2, 1, '#ffffff');
    drawPixelEllipse(ctx, dx + 4, dy + 16, 3, 1, 'rgba(45, 36, 30, 0.14)');
  }

  // 13. Sunlit Day / Golden Hour / Torchlit Night Atmospheric Wash + Stepped Sunbeams + Fireflies
  const vx = Math.max(0, Math.floor(view.x0));
  const vy = Math.max(0, Math.floor(view.y0));
  const vw = Math.min(1600, Math.ceil(view.x1)) - vx;
  const vh = Math.min(1600, Math.ceil(view.y1)) - vy;

  const drawSteppedSunbeam = (sx: number, sy: number, beamW: number, steps: number, col: string) => {
    if (!visible(view, sx + steps * 6, sy + steps * 8, 160)) return;
    for (let st = 0; st < steps; st++) {
      pxRect(ctx, sx + st * 4, sy + st * 8, beamW, 8, col);
    }
  };

  if (mode === 'day') {
    drawSteppedSunbeam(44 * T, 22 * T, 42, 11, 'rgba(255, 248, 214, 0.060)');
    drawSteppedSunbeam(46 * T, 44 * T, 48, 12, 'rgba(255, 248, 214, 0.060)');
    drawSteppedSunbeam(71 * T, 70 * T, 40, 10, 'rgba(255, 248, 214, 0.060)');
  } else if (mode === 'golden') {
    pxRect(ctx, vx, vy, vw, vh, 'rgba(217, 119, 6, 0.17)');
    drawSteppedSunbeam(43 * T, 20 * T, 56, 13, 'rgba(253, 224, 71, 0.105)');
    drawSteppedSunbeam(45 * T, 42 * T, 60, 14, 'rgba(253, 224, 71, 0.105)');
    drawSteppedSunbeam(70 * T, 68 * T, 52, 12, 'rgba(253, 224, 71, 0.105)');
    drawSteppedSunbeam(18 * T, 24 * T, 44, 11, 'rgba(251, 191, 36, 0.090)');
  } else {
    pxRect(ctx, vx, vy, vw, vh, 'rgba(9, 16, 41, 0.56)');
    for (let f = 0; f < 18; f++) {
      const fx = 5 * T + ((f * 107) % 1400) + Math.round(Math.sin(tick * 0.05 + f) * 10);
      const fy = 8 * T + ((f * 89) % 1400) + Math.round(Math.cos(tick * 0.04 + f * 2) * 8);
      if (visible(view, fx, fy, 24) && (Math.floor(tick * 0.15) + f) % 3 !== 0) {
        pxRect(ctx, fx, fy, 2, 2, f % 2 === 0 ? '#fde047' : '#fef08a');
      }
    }
  }

  // 14. Warm Pixel-Stepped Radial Light Halos (Flame Braziers, Lanterns, Forges, Rose Windows & Runes)
  const glowScale = mode === 'night' ? 1.95 : mode === 'golden' ? 1.2 : 0.52;
  const emitGlow = (
    gx: number,
    gy: number,
    rx: number,
    ry: number,
    rgb: readonly [number, number, number],
    baseAlpha: number
  ) => {
    if (!visible(view, gx, gy, Math.ceil(rx * 1.4))) return;
    const pulse = 0.92 + 0.08 * Math.sin(tick * 0.16 + gx * 0.04 + gy * 0.03);
    const alpha = Math.min(0.62, +(baseAlpha * glowScale * pulse).toFixed(3));
    if (alpha <= 0.02) return;
    drawPixelRadialGlow(
      ctx,
      gx,
      gy,
      Math.round(rx * (mode === 'night' ? 1.25 : 1)),
      Math.round(ry * (mode === 'night' ? 1.25 : 1)),
      rgb[0],
      rgb[1],
      rgb[2],
      alpha,
      4
    );
  };

  for (const prop of KINGDOM_PROPS) {
    if (prop.kind !== 'brazier') continue;
    emitGlow(prop.x * T + 8, prop.y * T + 3, 24, 15, [251, 146, 60], 0.24);
  }
  for (const [lx, ly] of stairLanterns) {
    emitGlow(lx * T, ly * T - 12, 18, 12, [253, 224, 71], 0.22);
  }
  for (const [lx, ly, oy] of [
    [41.5, 45.2, -18],
    [58.5, 45.2, -18],
    [41.5, 58.2, -18],
    [58.5, 58.2, -18],
    [63.2, 58.6, 0],
    [46.8, 90.3, -5],
    [53.2, 90.3, -5],
    [46.8, 94.8, -5],
    [53.2, 94.8, -5],
    [78.3, 27.7, 1],
    [81.7, 27.7, 1],
    [75.3, 28.1, 1],
    [84.4, 28.1, 1],
  ] as const) {
    emitGlow(Math.round(lx * T), Math.round(ly * T + oy), 20, 13, [253, 224, 71], 0.24);
  }
  // South City Gatehouse Twin Tower Arched Windows & Entrance Fire Braziers
  emitGlow(Math.round(44.5 * T), Math.round(93.8 * T), 18, 13, [253, 224, 71], 0.18);
  emitGlow(Math.round(55.5 * T), Math.round(93.8 * T), 18, 13, [253, 224, 71], 0.18);
  emitGlow(Math.round(46.2 * T), Math.round(95.6 * T - 10), 22, 15, [251, 146, 60], 0.26);
  emitGlow(Math.round(53.8 * T), Math.round(95.6 * T - 10), 22, 15, [251, 146, 60], 0.26);
  // Royal Castle Rose Window, Keep Windows, Flanking Lancets, Gatehouse Braziers & Terrace Lanterns
  emitGlow(rcX, rcY + 118, 30, 26, [253, 224, 71], 0.16);
  emitGlow(rcX - 35, rcY + 118, 15, 13, [56, 189, 248], 0.14);
  emitGlow(rcX + 35, rcY + 118, 15, 13, [56, 189, 248], 0.14);
  emitGlow(rcX, rcY + 10, 24, 15, [253, 224, 71], 0.16);
  emitGlow(47.2 * T, 29 * T - 2, 22, 15, [251, 146, 60], 0.26);
  emitGlow(52.8 * T, 29 * T - 2, 22, 15, [251, 146, 60], 0.26);
  for (const lxT of [38.5, 44.0, 56.0, 61.5]) {
    emitGlow(Math.round(lxT * T), Math.round(36.75 * T - 11), 20, 13, [253, 224, 71], 0.2);
  }
  // Royal Chapel Rose Window, Belfry, Stained Lancets & Portal/Gate Pier Lanterns
  const chapelCx = (73 + 77) * T * 0.5;
  emitGlow(chapelCx, ch.y * T + 132, 34, 28, [96, 165, 250], 0.18);
  emitGlow(chapelCx - 43, ch.y * T + 136, 16, 16, [56, 189, 248], 0.14);
  emitGlow(chapelCx + 43, ch.y * T + 136, 16, 16, [56, 189, 248], 0.14);
  emitGlow(chapelCx - 69, ch.y * T + 136, 16, 16, [244, 63, 94], 0.12);
  emitGlow(chapelCx + 69, ch.y * T + 136, 16, 16, [244, 63, 94], 0.12);
  emitGlow(ch.x * T + 42, ch.y * T + 22, 20, 16, [253, 224, 71], 0.18);
  emitGlow(1164, 1312, 16, 12, [253, 224, 71], 0.22);
  emitGlow(1236, 1312, 16, 12, [253, 224, 71], 0.22);
  emitGlow(Math.round(72.4 * T), Math.round(84.2 * T), 16, 12, [253, 224, 71], 0.22);
  emitGlow(Math.round(77.6 * T), Math.round(84.2 * T), 16, 12, [253, 224, 71], 0.22);
  // Blacksmith Arched Forge Furnace + Flagstone Firelight Spill + Warm Windows & Dormer
  emitGlow(bs.x * T + 38, bs.y * T + 168, 34, 24, [249, 115, 22], 0.3);
  emitGlow(bs.x * T + 38, bs.y * T + 196, 30, 14, [234, 88, 12], 0.24);
  emitGlow(bs.x * T + 86, bs.y * T + 92, 18, 13, [253, 224, 71], 0.18);
  emitGlow(bs.x * T + 168, bs.y * T + 92, 18, 13, [253, 224, 71], 0.18);
  emitGlow(bs.x * T + 161, bs.y * T + 140, 20, 15, [249, 115, 22], 0.24);
  emitGlow(bs.x * T + 124, bs.y * T + 39, 16, 12, [253, 224, 71], 0.18);
  emitGlow(Math.round(10.5 * T), Math.round(19.1 * T), 14, 10, [251, 191, 36], 0.16);
  // Griffin Tavern Cozy Upper/Lower Facade Windows & 3 Gabled Attic Dormers
  const tav = KINGDOM_STRUCTURES.medieval_tavern;
  emitGlow(tav.x * T + 36, tav.y * T + 106, 20, 14, [253, 224, 71], 0.2);
  emitGlow(tav.x * T + 188, tav.y * T + 106, 20, 14, [253, 224, 71], 0.2);
  emitGlow(tav.x * T + 37, tav.y * T + 163, 20, 14, [253, 224, 71], 0.2);
  emitGlow(tav.x * T + 187, tav.y * T + 163, 20, 14, [253, 224, 71], 0.2);
  for (const dOffX of [42, 112, 182]) {
    emitGlow(tav.x * T + dOffX, tav.y * T + 44, 15, 11, [253, 224, 71], 0.16);
  }
  // Mage Tower Floating Crystal, Windows, Portal Torches, Rune Circle & Hill Lanterns
  emitGlow(mCx, mCy, 30, 22, [192, 132, 252], 0.3);
  emitGlow(mCx, mt.y * T + 106, 18, 14, [192, 132, 252], 0.18);
  emitGlow(mCx, mt.y * T + 148, 18, 14, [192, 132, 252], 0.18);
  emitGlow(mCx + 43, mt.y * T + 136, 14, 12, [192, 132, 252], 0.16);
  emitGlow(mCx - 18, mt.y * T + 42, 14, 12, [192, 132, 252], 0.16);
  emitGlow(mCx - 28, (mt.y + mt.h) * T - 32, 18, 14, [192, 132, 252], 0.24);
  emitGlow(mCx + 28, (mt.y + mt.h) * T - 32, 18, 14, [192, 132, 252], 0.24);
  emitGlow(Math.round(13.3 * T), Math.round(47.8 * T), 28, 20, [168, 85, 247], 0.24);
  emitGlow(Math.round(15.3 * T), Math.round(55.2 * T - 16), 18, 13, [232, 121, 249], 0.24);
  emitGlow(Math.round(24.7 * T), Math.round(55.2 * T - 16), 18, 13, [232, 121, 249], 0.24);
  for (const [lxT, lyT] of [
    [11.5, 38.5],
    [27.5, 38.5],
    [11.5, 58.3],
    [27.5, 58.3],
  ] as const) {
    emitGlow(Math.round(lxT * T), Math.round(lyT * T - 12), 14, 10, [192, 132, 252], 0.16);
  }
  // Jousting Arena Royal Box & 4 Tournament Gate Lanterns
  emitGlow(25.0 * T, 70.5 * T, 24, 15, [253, 224, 71], 0.16);
  for (const [gx, gy] of [
    [39.5, 78.3],
    [39.5, 81.8],
    [22.3, 86.5],
    [27.5, 86.5],
  ] as const) {
    emitGlow(Math.round(gx * T), Math.round(gy * T - 19), 18, 12, [253, 224, 71], 0.22);
  }
  // Royal Barracks Gateway Torches, Clerestory & Armory Windows, Watchtower & Tent Lantern
  const barGlow = KINGDOM_STRUCTURES.knights_barracks;
  const barDoorCxGlow = (79 + 82) * T * 0.5;
  emitGlow(barDoorCxGlow - 27, (barGlow.y + barGlow.h) * T - 39, 20, 14, [251, 146, 60], 0.24);
  emitGlow(barDoorCxGlow + 27, (barGlow.y + barGlow.h) * T - 39, 20, 14, [251, 146, 60], 0.24);
  emitGlow(barDoorCxGlow, barGlow.y * T + 75, 16, 11, [253, 224, 71], 0.16);
  emitGlow(barGlow.x * T + 36, (barGlow.y + barGlow.h) * T - 36, 18, 12, [245, 158, 11], 0.18);
  emitGlow(barGlow.x * T + 35, barGlow.y * T + 82, 16, 12, [253, 224, 71], 0.15);
  emitGlow(barGlow.x * T + barGlow.w * T - 30, barGlow.y * T + 43, 18, 13, [253, 224, 71], 0.18);
  emitGlow(Math.round(73.15 * T), Math.round(57.8 * T), 16, 11, [251, 191, 36], 0.2);
  // Excalibur Shrine & North Gatehouse Towers/Braziers, Postern Bridge Lanterns & Secret Glade Shrines
  emitGlow(exX, exY, 38, 26, excaliburAwakened ? [253, 224, 71] : [56, 189, 248], 0.24);
  emitGlow(pX, pY, 34, 22, [56, 189, 248], 0.24);
  emitGlow(Math.round(45.5 * T), Math.round(5.6 * T), 18, 13, [56, 189, 248], 0.18);
  emitGlow(Math.round(54.5 * T), Math.round(5.6 * T), 18, 13, [56, 189, 248], 0.18);
  emitGlow(Math.round(46.3 * T), Math.round(10.8 * T), 18, 13, [56, 189, 248], 0.22);
  emitGlow(Math.round(53.7 * T), Math.round(10.8 * T), 18, 13, [56, 189, 248], 0.22);
  for (const [lxT, lyT] of [
    [9.15, 46.75],
    [9.15, 49.15],
    [90.85, 46.75],
    [90.85, 49.15],
  ] as const) {
    emitGlow(Math.round(lxT * T), Math.round(lyT * T - 10), 16, 11, [253, 224, 71], 0.2);
  }
  emitGlow(Math.round(2.5 * T), Math.round(45.2 * T), 20, 14, [56, 189, 248], 0.18);
  emitGlow(Math.round(97.5 * T), Math.round(45.2 * T), 20, 14, [56, 189, 248], 0.18);
  if (events?.caravanActive) {
    emitGlow(Math.round(55.0 * T), Math.round(59.0 * T), 22, 15, [251, 191, 36], 0.24);
  }

  ctx.restore();
}

