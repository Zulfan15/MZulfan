/**
 * Viewport-culled Real-Time 60fps Atmosphere, Water & Wildlife Renderer V2 (HGSS/BW Studio Polish).
 *  - Cascading waterfall foam ribbons, plunge mist & concentric lagoon ripples
 *  - Twinkling 4-point star sparkles dancing across crystal lakes, moats, rivers & ocean
 *  - Golden Koi / Magikarp & Azure Fish gliding in Dev-Center Lotus Moats, Park Lagoon, Lake & Pier
 *  - Drifting Pink Sakura Petals around Sakura Island, Berry Garden & Town Park
 *  - Gently curling Chimney Smoke Wisps rising from Home Manor, Boathouse & Ranger Cabin
 *  - Gossamer golden-hour / daytime diagonal sunbeams over shrines, glades & waterfalls
 */
import type { TownEngine } from '../TownEngine';
import { getSouthRiverCenterY, getWestCoastWaterEdgeX, WATERFALL_CHUTES } from './townGeography';
import { renderTownPocketLandmarksFx } from './townPocketLandmarks';
import { isCoastBoulderSmashedToday } from '../../game/coralCoast/coralCoastSystems';
import { TILE_SIZE } from '../sprites';
import { Tile } from '../types';

const FISH_SPOTS = [
  { cx: 10.5, cy: 34.2, rx: 2.2, ry: 1.1, speed: 0.022, phase: 0.4, golden: false },
  { cx: 12.0, cy: 39.2, rx: 2.5, ry: 1.0, speed: -0.019, phase: 2.1, golden: false },
  { cx: 34.2, cy: 11.2, rx: 1.1, ry: 2.2, speed: 0.024, phase: 0.8, golden: true },  // Dev Center Left Lotus Moat!
  { cx: 41.8, cy: 32.0, rx: 1.4, ry: 1.0, speed: -0.022, phase: 2.7, golden: true }, // Central Park North Basin Koi!
  { cx: 39.8, cy: 39.0, rx: 1.4, ry: 1.0, speed: 0.021, phase: 1.1, golden: true },  // Central Park South Basin Koi!
  { cx: 76.5, cy: 57.8, rx: 2.1, ry: 1.2, speed: 0.021, phase: 1.3, golden: true },  // Mirror Lake West!
  { cx: 87.2, cy: 63.0, rx: 1.9, ry: 1.3, speed: -0.018, phase: 3.5, golden: false },
  { cx: 64.2, cy: 92.0, rx: 1.2, ry: 1.0, speed: 0.022, phase: 0.9, golden: true },  // Sacred Ilex Lagoon!
  { cx: 56.5, cy: 70.2, rx: 2.2, ry: 0.7, speed: 0.025, phase: 1.6, golden: true },  // Crystal Watermill Fishing Wharf Koi!
  { cx: 32.2, cy: 20.8, rx: 1.1, ry: 0.7, speed: -0.021, phase: 2.9, golden: false }, // Tidal Waterfall Grotto Pool!
  { cx: 8.2, cy: 72.2, rx: 1.1, ry: 1.6, speed: 0.020, phase: 1.2, golden: true },    // Newmoon Crescent Lagoon Koi!
  { cx: 7.5, cy: 6.2, rx: 2.0, ry: 0.9, speed: 0.024, phase: 0.5, golden: true },     // Curiously circling Sailboat at (7, 5)!
  { cx: 4.8, cy: 14.8, rx: 1.6, ry: 0.8, speed: -0.022, phase: 2.8, golden: false },  // Nibbling near Fishing Skiff bobber at (3, 14)!
  { cx: 74.5, cy: 71.2, rx: 1.8, ry: 0.6, speed: 0.023, phase: 1.4, golden: true },   // Mirror Lake South Tea Wharf Koi!
  { cx: 11.5, cy: 60.8, rx: 1.5, ry: 0.6, speed: 0.025, phase: 0.6, golden: true },   // Alolan Tapu Coral Atoll Reef Fish!
];

const SEABIRD_FLOCK = [
  { cx: 7.5, cy: 14.0, rx: 4.5, ry: 3.2, speed: 0.012, phase: 0 },
  { cx: 9.0, cy: 29.0, rx: 5.0, ry: 3.6, speed: -0.010, phase: 1.9 },
  { cx: 6.5, cy: 49.0, rx: 4.2, ry: 2.8, speed: 0.014, phase: 3.7 },
  { cx: 82.0, cy: 52.0, rx: 4.8, ry: 3.0, speed: 0.011, phase: 5.1 }, // Over Mirror Lake!
  { cx: 26.5, cy: 29.0, rx: 3.6, ry: 2.2, speed: 0.015, phase: 2.4 }, // Circling Glitter Lighthouse Crown!
];

const BUTTERFLY_SPOTS = [
  { cx: 23.5, cy: 10.2, color: '#fef08a', phase: 0.2 },
  { cx: 39.5, cy: 27.2, color: '#fbcfe8', phase: 1.1 },
  { cx: 53.5, cy: 37.5, color: '#fde047', phase: 2.3 },
  { cx: 76.2, cy: 21.2, color: '#fbcfe8', phase: 1.7 },
  { cx: 68.4, cy: 64.0, color: '#7dd3fc', phase: 3.1 },
  { cx: 86.0, cy: 74.0, color: '#fde047', phase: 4.4 },
  { cx: 91.5, cy: 84.5, color: '#fde047', phase: 1.5 }, // Home Sunflower Kitchen Garden Butterflies!
  { cx: 86.0, cy: 86.5, color: '#fbcfe8', phase: 3.3 }, // Twinleaf Village Well Green Butterflies!
  { cx: 25.2, cy: 89.0, color: '#fda4af', phase: 5.3 },
  { cx: 63.2, cy: 89.0, color: '#c4b5fd', phase: 2.6 },
  { cx: 52.0, cy: 59.0, color: '#fde047', phase: 0.9 }, // Floaroma Windmill West Honey-Flowers!
  { cx: 60.5, cy: 59.5, color: '#fb7185', phase: 3.8 }, // Floaroma Windmill East Honey-Flowers!
  { cx: 10.5, cy: 67.2, color: '#c084fc', phase: 2.1 }, // Newmoon Lagoon North Lunar Flowers!
  { cx: 15.0, cy: 77.2, color: '#38bdf8', phase: 4.7 }, // Newmoon Lagoon South Lunar Flowers!
  { cx: 70.5, cy: 81.5, color: '#fde047', phase: 0.7 }, // Pokémon Day Care Clover Paddock Butterflies!
  { cx: 77.0, cy: 89.2, color: '#fb923c', phase: 2.4 }, // Kurt's Apricorn Orchard Butterflies!
  { cx: 11.5, cy: 94.5, color: '#fbbf24', phase: 1.9 }, // Starlight Ember-Crystal Glade Fireflies!
];

const SAKURA_BREEZE_ZONES = [
  { cx: 82.5, cy: 60.0, rx: 6.5, ry: 4.5 }, // Mirror Lake Sakura Island
  { cx: 54.0, cy: 39.0, rx: 4.5, ry: 4.0 }, // Town Berry Garden
  { cx: 43.0, cy: 50.0, rx: 4.0, ry: 3.5 }, // South Town Sakura Park
];

const CHIMNEY_SPOTS = [
  { tx: 88.3, ty: 74.0 }, // Home Manor Chimney (Lakeside SE)
  { tx: 87.9, ty: 89.0 }, // Neighbour's House Chimney (Lakeside SE)
  { tx: 29.0, ty: 74.1 }, // Viridian Route Ranger Cabin Chimney
  { tx: 32.5, ty: 77.1 }, // Relocated Ranger Campfire Gentle Smoke Wisp!
  { tx: 14.2, ty: 88.0 }, // Ember Ridge Geothermal Hot Spring Steam West
  { tx: 15.8, ty: 87.6 }, // Ember Ridge Geothermal Hot Spring Steam East
  { tx: 57.4, ty: 70.8 }, // Crystal River Watermill Hearth Chimney
  { tx: 91.8, ty: 24.1 }, // Dragon's Den Glacier Pavilion Hearth Chimney!
  { tx: 74.2, ty: 78.1 }, // Pokémon Day Care Cottage Hearth Chimney!
  { tx: 11.4, ty: 91.2 }, // Starlight Ember Forge Pavilion Copper Chimney!
  { tx: 6.2, ty: 92.8 },  // Starlight Ember Geothermal Lagoon Steam!
];

const MAGMA_CRATER_SPOT = { tx: 9.5, ty: 81.5 };

const SUNBEAM_SPOTS = [
  { tx: 86, ty: 12, w: 64, h: 96 }, // Spear-Pillar Summit Shrine
  { tx: 82, ty: 59, w: 58, h: 88 }, // Sakura Sanctum Island
  { tx: 41, ty: 33, w: 52, h: 80 }, // Town Park Lagoon
  { tx: 22, ty: 12, w: 48, h: 76 }, // NW Wildflower Glade
  { tx: 47, ty: 91, w: 56, h: 84 }, // Ancient Sanctuary Ruins
  { tx: 68, ty: 92, w: 56, h: 88 }, // Sacred Ilex Time-Shrine Glade (68, 93)!
  { tx: 41, ty: 52, w: 54, h: 84 }, // Celestial Sundial Sanctuary (41, 53)!
  { tx: 56, ty: 59, w: 58, h: 88 }, // Floaroma Windmill Meadow (56, 60)!
  { tx: 27, ty: 18, w: 56, h: 86 }, // Tidal Sea-Glass Waterfall Grotto (27, 19)!
  { tx: 56, ty: 73, w: 54, h: 82 }, // Crystal River Watermill Wharf (56, 74)!
  { tx: 12, ty: 71, w: 58, h: 88 }, // Newmoon Crescent Island & Darkrai Sanctuary (12, 72)!
  { tx: 25, ty: 8, w: 52, h: 80 },  // Bellchime Golden Bamboo Glade (25, 9)!
  { tx: 52, ty: 78, w: 50, h: 78 }, // Crystal Botanical Greenhouse (52, 79)!
  { tx: 15, ty: 61, w: 56, h: 84 }, // Alolan Tapu Coral Atoll & Stilt Longhouse (15, 62)!
  { tx: 10, ty: 94, w: 60, h: 88 }, // Starlight Ember-Crystal Glade (10, 95)!
];

export function renderTownLivingWaterAndWildlife(
  engine: TownEngine,
  ctx: CanvasRenderingContext2D
): void {
  const halfW = engine.canvas.width / engine.zoom / 2 + 64;
  const halfH = engine.canvas.height / engine.zoom / 2 + 64;
  const minPx = engine.cameraX - halfW;
  const maxPx = engine.cameraX + halfW;
  const minPy = engine.cameraY - halfH;
  const maxPy = engine.cameraY + halfH;

  const minTileX = Math.max(0, Math.floor(minPx / TILE_SIZE));
  const maxTileX = Math.min(engine.map.w - 1, Math.ceil(maxPx / TILE_SIZE));
  const minTileY = Math.max(0, Math.floor(minPy / TILE_SIZE));
  const maxTileY = Math.min(engine.map.h - 1, Math.ceil(maxPy / TILE_SIZE));

  const tick = engine.tick;
  ctx.save();

  // 1. Animated Highland Stepped Waterfalls (Scrolling white foam + rising mist + lagoon ripples)
  for (const wf of WATERFALL_CHUTES) {
    const wx = wf.x * TILE_SIZE;
    const wy = wf.y * TILE_SIZE;
    const ww = wf.w * TILE_SIZE;
    const wh = wf.h * TILE_SIZE;
    if (wx + ww < minPx || wx > maxPx || wy + wh + 24 < minPy || wy - 12 > maxPy) continue;

    const scroll = (tick * 1.45) % 8;
    for (let row = -8; row < wh; row += 8) {
      const fy = wy + row + scroll;
      if (fy < wy || fy > wy + wh - 3) continue;
      ctx.fillStyle = 'rgba(240, 253, 255, 0.82)';
      for (let cx = 3; cx < ww - 5; cx += 10) {
        ctx.fillRect(wx + cx, Math.round(fy + ((cx * 3) % 4)), 6, 3);
      }
    }

    const foamPulse = Math.sin(tick * 0.14 + wf.x) * 1.8;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
    ctx.beginPath();
    ctx.ellipse(wx + ww / 2, wy + wh + 2, ww / 2 + 2, 4.5 + foamPulse * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();

    const rippleT = (tick * 0.035 + wf.y * 0.2) % 1;
    ctx.strokeStyle = `rgba(224, 247, 255, ${(1 - rippleT) * 0.7})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(wx + ww / 2, wy + wh + 9, 10 + rippleT * 18, 3.5 + rippleT * 6, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 1b. Animated Spear-Pillar Celestial Mandala (87, 12), Tri-Orb Pulses & Sacred Brazier Flames!
  {
    const spCx = 87 * TILE_SIZE + 8;
    const spCy = 12 * TILE_SIZE + 8;
    if (spCx + 96 >= minPx && spCx - 96 <= maxPx && spCy + 96 >= minPy && spCy - 112 <= maxPy) {
      const pulse = 0.55 + Math.sin(tick * 0.06) * 0.25;
      ctx.strokeStyle = `rgba(253, 224, 71, ${(pulse * 0.55).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(spCx, spCy, 15 + Math.sin(tick * 0.05) * 2.2, 0, Math.PI * 2);
      ctx.stroke();

      // Orbiting Creation Sparks (Cyan Dialga, Magenta Palkia, Emerald Rayquaza) around (87, 12)
      const orbColors = ['#38bdf8', '#f472b6', '#34d399'];
      for (let k = 0; k < 3; k++) {
        const ang = tick * 0.035 + (k * Math.PI * 2) / 3;
        const ox = spCx + Math.cos(ang) * 14.5;
        const oy = spCy + Math.sin(ang) * 14.5;
        ctx.fillStyle = orbColors[k];
        ctx.beginPath();
        ctx.arc(ox, oy, 2.1, 0, Math.PI * 2);
        ctx.fill();
      }

      // Levitating Tri-Orb Shimmer over Northern Sky Altar (85..89, 7)
      const altarPx = 85 * TILE_SIZE;
      const altarPy = 7 * TILE_SIZE;
      const orbs: Array<[number, number, string]> = [
        [altarPx + 15, altarPy + 5, 'rgba(56, 189, 248, 0.42)'],
        [altarPx + 40, altarPy + 1, 'rgba(52, 211, 153, 0.46)'],
        [altarPx + 65, altarPy + 5, 'rgba(244, 114, 182, 0.42)'],
      ];
      for (let i = 0; i < orbs.length; i++) {
        const [ox, oy, col] = orbs[i];
        const bob = Math.sin(tick * 0.08 + i * 1.7) * 1.4;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(ox, oy + bob, 6.5 + Math.sin(tick * 0.1 + i) * 1.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Flickering Sacred Temple Fire Braziers at (84, 17) & (90, 17)
      for (const bxTile of [84, 90]) {
        const bx = bxTile * TILE_SIZE + 8;
        const by = 17 * TILE_SIZE + 1;
        const flick = Math.sin(tick * 0.22 + bxTile) * 1.5;
        ctx.fillStyle = 'rgba(251, 191, 36, 0.34)';
        ctx.beginPath();
        ctx.arc(bx, by - 1, 8 + flick * 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(Math.round(bx - 1.5 + flick * 0.3), Math.round(by - 4 - Math.abs(flick)), 3, 4);
      }
    }
  }

  // 1c. Dragon's Den Glacier Pavilion (90, 28) Diamond-Dust Shimmer & Spring Spout Foam!
  {
    const dgCx = 90 * TILE_SIZE + 8;
    const dgCy = 28 * TILE_SIZE + 8;
    if (dgCx + 80 >= minPx && dgCx - 80 <= maxPx && dgCy + 96 >= minPy && dgCy - 80 <= maxPy) {
      // Gently pulsing frost ring on the (90, 28) Dragon Medallion
      const icePulse = 0.45 + Math.sin(tick * 0.055 + 1.2) * 0.25;
      ctx.strokeStyle = `rgba(186, 230, 253, ${icePulse.toFixed(2)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(dgCx, dgCy, 13.5 + Math.sin(tick * 0.045) * 1.6, 0, Math.PI * 2);
      ctx.stroke();

      // Twinkling Permafrost Crystal Halos on (88, 27) & (92, 27) + Floating Diamond Dust
      for (const lxTile of [88, 92]) {
        const lx = lxTile * TILE_SIZE + 8;
        const ly = 27 * TILE_SIZE + 2;
        const glow = 0.25 + (Math.sin(tick * 0.09 + lxTile) + 1) * 0.14;
        ctx.fillStyle = `rgba(56, 189, 248, ${glow.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(lx, ly, 8.5, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let d = 0; d < 4; d++) {
        const ang = tick * 0.025 + d * 1.57;
        const fx = dgCx + Math.cos(ang) * (20 + (d % 2) * 8);
        const fy = dgCy - 6 + Math.sin(ang * 1.3) * 12;
        ctx.fillStyle = d % 2 === 0 ? '#e0f2fe' : '#bae6fd';
        ctx.fillRect(Math.round(fx), Math.round(fy), 2, 2);
      }

      // Bubbling foam where the Dragon-Head Spring Spout (89..90, 32) feeds the headwater pool (33)!
      const spX = 90 * TILE_SIZE;
      const spY = 33 * TILE_SIZE + 2;
      const rT = (tick * 0.04) % 1;
      ctx.strokeStyle = `rgba(224, 242, 254, ${(1 - rT) * 0.75})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(spX, spY, 4 + rT * 9, 2 + rT * 3.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // 1d. Mt. Coronet Crystal Geode Mine & Fossil Outpost (75, 17) Twinkling Gem Sparks & Portal Lantern!
  {
    const cmCx = 75 * TILE_SIZE + 8;
    const cmCy = 17 * TILE_SIZE + 8;
    if (cmCx + 64 >= minPx && cmCx - 64 <= maxPx && cmCy + 64 >= minPy && cmCy - 64 <= maxPy) {
      // Warm swinging storm-lantern halo over Mine Portal (75, 15)
      const lanX = 75 * TILE_SIZE + 8;
      const lanY = 15 * TILE_SIZE - 3;
      const lanPulse = 0.24 + (Math.sin(tick * 0.11) + 1) * 0.10;
      ctx.fillStyle = `rgba(251, 191, 36, ${lanPulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(lanX, lanY, 9.5, 0, Math.PI * 2);
      ctx.fill();

      // Twinkling 4-point crystal glints on Minecart (73, 17), Cave Geodes, & Fossil Geode (77, 17)
      const gemSparks: Array<[number, number, string, number]> = [
        [73 * TILE_SIZE + 5, 17 * TILE_SIZE + 2, '#f0abfc', 0.0],
        [73 * TILE_SIZE + 10, 17 * TILE_SIZE + 1, '#7dd3fc', 1.6],
        [74 * TILE_SIZE + 14, 15 * TILE_SIZE + 3, '#e879f9', 3.1],
        [76 * TILE_SIZE + 0, 15 * TILE_SIZE + 2, '#67e8f9', 4.4],
        [77 * TILE_SIZE + 12, 17 * TILE_SIZE + 3, '#6ee7b7', 2.3],
      ];
      for (const [gx, gy, col, ph] of gemSparks) {
        const s = Math.sin(tick * 0.12 + ph);
        if (s > 0.15) {
          ctx.fillStyle = col;
          ctx.fillRect(gx - 2, gy, 5, 1);
          ctx.fillRect(gx, gy - 2, 1, 5);
        }
      }
    }
  }

  // 1e. Alto Mare Soul-Dew Rotunda & Eon Medallion (83, 61) Levitating Aura & Twin Eon Orbits!
  {
    const eoCx = 83 * TILE_SIZE + 8;
    const eoCy = 61 * TILE_SIZE + 8;
    if (eoCx + 80 >= minPx && eoCx - 80 <= maxPx && eoCy + 64 >= minPy && eoCy - 88 <= maxPy) {
      // Levitating Cyan-Rose Soul Dew Pulse inside Rotunda (82..84, 57..58 -> center x=83.5, y=57.6)
      const sdX = 82 * TILE_SIZE + 24;
      const sdY = 57 * TILE_SIZE + 10 + Math.sin(tick * 0.07) * 1.6;
      const sdAlpha = 0.28 + (Math.sin(tick * 0.08) + 1) * 0.14;
      ctx.fillStyle = `rgba(56, 189, 248, ${sdAlpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sdX, sdY, 8.5 + Math.sin(tick * 0.09) * 1.4, 0, Math.PI * 2);
      ctx.fill();

      // Twin Orbiting Eon Light Wisps (Crimson Latias + Cobalt Latios) around (83, 61)
      const eonAng = tick * 0.04;
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.arc(eoCx + Math.cos(eonAng) * 13, eoCy + Math.sin(eonAng) * 13, 2.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(
        eoCx + Math.cos(eonAng + Math.PI) * 13,
        eoCy + Math.sin(eonAng + Math.PI) * 13,
        2.2,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }

  // 1e-bis. Starlight Ember-Crystal Glade (10, 95): 60fps Cliff Cascade, Medallion Orbits & Forge Embers!
  {
    const egCx = 10 * TILE_SIZE + 8;
    const egCy = 95 * TILE_SIZE + 8;
    if (egCx + 128 >= minPx && egCx - 112 <= maxPx && egCy + 64 >= minPy && egCy - 96 <= maxPy) {
      // A. Scrolling Geothermal Waterfall Foam down Ember Ridge South Cliff (6..7, 90..91)
      const wfX = 6 * TILE_SIZE + 8;
      const wfY = 90 * TILE_SIZE + 2;
      const wfScroll = (tick * 1.35) % 8;
      ctx.fillStyle = 'rgba(236, 254, 255, 0.85)';
      for (let ry = -6; ry < 28; ry += 8) {
        const fy = wfY + ry + wfScroll;
        if (fy >= wfY && fy <= wfY + 27) {
          ctx.fillRect(wfX + 2, Math.round(fy), 4, 2.5);
          ctx.fillRect(wfX + 9, Math.round(fy + 2), 4, 2.5);
        }
      }
      // Plunge foam pulse & expanding turquoise ripples in lagoon (5..7, 92..94)
      const foamR = 9.5 + Math.sin(tick * 0.14) * 1.4;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
      ctx.beginPath();
      ctx.ellipse(7 * TILE_SIZE, 92 * TILE_SIZE + 1, foamR, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();

      const spT = (tick * 0.032) % 1;
      ctx.strokeStyle = `rgba(165, 243, 252, ${(1 - spT) * 0.72})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(6.3 * TILE_SIZE, 93.1 * TILE_SIZE, 4 + spT * 10, 2 + spT * 4.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      // B. Glowing 14.5px Starlight Ember Compass Medallion Halo & Counter-Orbiting Wisps on (10, 95)
      const egAlpha = 0.22 + (Math.sin(tick * 0.08) + 1) * 0.11;
      ctx.fillStyle = `rgba(251, 146, 60, ${egAlpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(egCx, egCy, 13.5 + Math.sin(tick * 0.09) * 1.2, 0, Math.PI * 2);
      ctx.fill();

      const egAng = tick * 0.045;
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(egCx + Math.cos(egAng) * 13.5, egCy + Math.sin(egAng) * 13.5, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(egCx + Math.cos(egAng + Math.PI) * 13.5, egCy + Math.sin(egAng + Math.PI) * 13.5, 2, 0, Math.PI * 2);
      ctx.fill();

      // C. Flickering Volcanic Hearth Furnace + Rising Golden Embers + Crystal Anvil/Geode Glints
      const ovenX = 9 * TILE_SIZE + 24;
      const ovenY = 92 * TILE_SIZE + 16;
      const ovenPulse = 0.24 + (Math.sin(tick * 0.17) + 1) * 0.12;
      ctx.fillStyle = `rgba(249, 115, 22, ${ovenPulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(ovenX, ovenY, 9, 0, Math.PI * 2);
      ctx.fill();

      for (let e = 0; e < 3; e++) {
        const eLife = (tick * 0.35 + e * 9) % 18;
        const ex = ovenX - 3 + e * 3 + Math.sin(tick * 0.12 + e) * 1.5;
        const ey = ovenY - eLife * 0.65;
        ctx.fillStyle = e % 2 === 0 ? '#fde047' : '#fb923c';
        ctx.fillRect(Math.round(ex), Math.round(ey), 1.5, 1.5);
      }

      const glints: ReadonlyArray<[number, number, string, number]> = [
        [13 * TILE_SIZE + 6, 93 * TILE_SIZE + 3, '#7dd3fc', 0.0],
        [14 * TILE_SIZE + 5, 93 * TILE_SIZE + 2, '#f0abfc', 2.1],
        [14 * TILE_SIZE + 2, 93 * TILE_SIZE + 3, '#fda4af', 4.0],
      ];
      for (const [gx, gy, col, ph] of glints) {
        if (Math.sin(tick * 0.13 + ph) > 0.25) {
          ctx.fillStyle = col;
          ctx.fillRect(gx - 2, gy, 5, 1);
          ctx.fillRect(gx, gy - 2, 1, 5);
        }
      }
    }
  }

  // 1f. Twinleaf Pastoral Expansion: Moored Lakeside Rowboat (74.5, 71.8), Day Care Egg & Windpump, & Combee Apiary!
  {
    const dcCx = 74 * TILE_SIZE;
    const dcCy = 81 * TILE_SIZE;
    if (dcCx + 144 >= minPx && dcCx - 128 <= maxPx && dcCy + 160 >= minPy && dcCy - 176 <= maxPy) {
      // A. Moored Cedar Rowboat gently bobbing off Lakeside Tea Wharf at (74.5, 71.9)
      const rbX = 74.5 * TILE_SIZE;
      const rbY = 71.9 * TILE_SIZE;
      const bob = Math.sin(tick * 0.055) * 1.4;
      const ripple = (tick * 0.02) % 1;
      ctx.strokeStyle = `rgba(224, 248, 255, ${((1 - ripple) * 0.55).toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(rbX, rbY + 2, 13 + ripple * 8, 4.5 + ripple * 2.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Hemp mooring line tied to wharf post (74.5, 73.1)
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rbX - 6, rbY + bob + 2);
      ctx.lineTo(rbX - 3, 73.1 * TILE_SIZE);
      ctx.stroke();

      // Rowboat hull + thwarts + picnic basket + bow lantern
      ctx.save();
      ctx.translate(rbX, rbY + bob);
      ctx.fillStyle = 'rgba(12, 42, 74, 0.35)';
      ctx.beginPath();
      ctx.ellipse(0, 3.5, 13, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#291509';
      ctx.beginPath();
      ctx.moveTo(-13, 0);
      ctx.quadraticCurveTo(0, -4.5, 13, 0);
      ctx.quadraticCurveTo(0, 5, -13, 0);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#b45309';
      ctx.beginPath();
      ctx.moveTo(-11, 0);
      ctx.quadraticCurveTo(0, -3.2, 11, 0);
      ctx.quadraticCurveTo(0, 3.5, -11, 0);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fde68a';
      ctx.fillRect(-4, -2, 2, 4);
      ctx.fillRect(3, -2, 2, 4);
      ctx.fillStyle = '#fb7185'; // Picnic tea cloth inside skiff
      ctx.fillRect(-1, -1.5, 3, 3);
      ctx.fillStyle = '#fef08a'; // Warm bow lantern
      ctx.fillRect(-11, -2, 2, 2);
      ctx.restore();

      // B. Spinning 6-Blade Wooden Ranch Wind-Pump Rotor at (78.5, 79.1)
      const wpX = 78 * TILE_SIZE + 8;
      const wpY = 80 * TILE_SIZE - 14;
      const wpAng = tick * 0.065;
      ctx.save();
      ctx.translate(wpX, wpY);
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
      ctx.stroke();
      for (let b = 0; b < 6; b++) {
        ctx.save();
        ctx.rotate(wpAng + (b * Math.PI) / 3);
        ctx.fillStyle = b % 2 === 0 ? '#fde68a' : '#f59e0b';
        ctx.fillRect(1, -1, 5.5, 2);
        ctx.restore();
      }
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(0, 0, 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // C. Pokémon Day Care Mystery Egg Warmth Halo & Floating Heart Sparkles at (69.5, 81.4)
      const egX = 69 * TILE_SIZE + 8;
      const egY = 81 * TILE_SIZE + 7;
      const egPulse = 0.22 + (Math.sin(tick * 0.09) + 1) * 0.12;
      ctx.fillStyle = `rgba(254, 240, 138, ${egPulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(egX, egY, 7.5, 0, Math.PI * 2);
      ctx.fill();
      const heartLife = (tick * 0.015) % 1;
      const hx = egX + Math.sin(heartLife * 6) * 4;
      const hy = egY - 4 - heartLife * 11;
      ctx.fillStyle = `rgba(244, 63, 94, ${((1 - heartLife) * 0.9).toFixed(2)})`;
      ctx.fillRect(Math.round(hx) - 1, Math.round(hy), 3, 2);

      // D. Buzzing Golden Combee Honeybees around Kurt's Orchard Apiary (77.0, 88.3)
      if (engine.townAtmosphere !== 'night') {
        const hiveX = 77 * TILE_SIZE;
        const hiveY = 88 * TILE_SIZE + 5;
        for (let b = 0; b < 4; b++) {
          const t = tick * 0.075 + b * 1.6;
          const bx = hiveX + Math.cos(t) * (9 + (b % 2) * 5);
          const by = hiveY + Math.sin(t * 2) * 4.5 - 2;
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(Math.round(bx), Math.round(by), 3, 2);
          ctx.fillStyle = '#facc15';
          ctx.fillRect(Math.round(bx) + 1, Math.round(by), 1.5, 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
          ctx.fillRect(Math.round(bx) + 1, Math.round(by) - 1, 1, 1);
        }
      }
    }
  }

  // 1g. Poseidon Trident Aqueduct Palace, 4-Corner Arcing Geysers & West-Cliff Waterfall Plunge at (28, 43)!
  {
    const trCx = 28 * TILE_SIZE + 8;
    const trCy = 43 * TILE_SIZE + 8;
    if (trCx + 128 >= minPx && trCx - 144 <= maxPx && trCy + 96 >= minPy && trCy - 112 <= maxPy) {
      // A. Pulsing Golden-Cyan Sovereign Aura Ring on the (28, 43) Trident Medallion
      const tPulse = 0.48 + Math.sin(tick * 0.065) * 0.25;
      ctx.strokeStyle = `rgba(56, 189, 248, ${tPulse.toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(trCx, trCy, 15.5 + Math.sin(tick * 0.05) * 1.8, 0, Math.PI * 2);
      ctx.stroke();

      // B. 4 Synchronized Arcing Hydro-Fountain Jets leaping from the 4 Island Nozzles!
      const islX = 26 * TILE_SIZE;
      const islY = 42 * TILE_SIZE;
      const nozzles: ReadonlyArray<[number, number, number, number]> = [
        [islX + 10, islY + 9, 1, 1],
        [islX + 70, islY + 9, -1, 1],
        [islX + 10, islY + 39, 1, -1],
        [islX + 70, islY + 39, -1, -1],
      ];
      for (let n = 0; n < nozzles.length; n++) {
        const [nx, ny, dxDir, dyDir] = nozzles[n];
        for (let d = 0; d < 4; d++) {
          const life = (tick * 0.032 + d * 0.25 + n * 0.12) % 1;
          const jx = nx + dxDir * life * 16;
          const jy = ny + dyDir * life * 6 - Math.sin(life * Math.PI) * 11;
          ctx.fillStyle = d % 2 === 0 ? 'rgba(224, 242, 254, 0.92)' : 'rgba(56, 189, 248, 0.85)';
          ctx.fillRect(Math.round(jx) - 1, Math.round(jy) - 1, 2.2, 2.2);
        }
      }

      // C. Twin Aqueduct Spout Plunge Ripples in North Infinity Pool (27.4, 40.3 & 29.6, 40.3)
      for (const spX of [26 * TILE_SIZE + 22, 26 * TILE_SIZE + 58]) {
        const spY = 40 * TILE_SIZE + 4;
        const rT = (tick * 0.038) % 1;
        ctx.strokeStyle = `rgba(224, 248, 255, ${((1 - rT) * 0.75).toFixed(2)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(spX, spY, 4 + rT * 8, 2 + rT * 3.5, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // D. 60fps West-Pouring Cliff Waterfall Foam Streaks (23..25, 42..43) & Beach Plunge Mist (22.2, 43.0)!
      const wfX = 23 * TILE_SIZE;
      const wfY = 42 * TILE_SIZE;
      const wfScroll = (tick * 1.55) % 12;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
      for (let col = 4; col < 34; col += 12) {
        const fx = wfX + 32 - ((col + wfScroll) % 34);
        ctx.fillRect(Math.round(fx), wfY + 8, 5, 2.5);
        ctx.fillRect(Math.round(fx + 3), wfY + 15, 5, 2.5);
        ctx.fillRect(Math.round(fx + 1), wfY + 22, 5, 2.5);
      }

      // Expanding plunge-pool ripples & rising sea-spray mist on the beach at (22.2, 43.0)
      const plX = 22.3 * TILE_SIZE;
      const plY = 43.0 * TILE_SIZE;
      const plR = (tick * 0.032) % 1;
      ctx.strokeStyle = `rgba(224, 248, 255, ${((1 - plR) * 0.78).toFixed(2)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(plX, plY, 5 + plR * 13, 8 + plR * 6, 0, 0, Math.PI * 2);
      ctx.stroke();

      for (let m = 0; m < 3; m++) {
        const mLife = (tick * 0.02 + m * 0.33) % 1;
        ctx.fillStyle = `rgba(240, 253, 255, ${((1 - mLife) * 0.42).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(plX - 2 - mLife * 6, plY - 6 + m * 6 - mLife * 8, 3 + mLife * 3, 0, Math.PI * 2);
        ctx.fill();
      }

      // E. Flickering Aqua-Sapphire Flames atop the 4 Marble Braziers!
      for (const [bxT, byT] of [
        [25, 41],
        [25, 44],
        [33, 41],
        [33, 45],
      ]) {
        const bx = bxT * TILE_SIZE + 8;
        const by = byT * TILE_SIZE + 1;
        const fl = Math.sin(tick * 0.2 + bxT + byT) * 1.4;
        ctx.fillStyle = 'rgba(56, 189, 248, 0.32)';
        ctx.beginPath();
        ctx.arc(bx, by, 7.5 + fl * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 1h. Alolan Tapu Coral Atoll (15, 62): Floating Outrigger Canoe, Levitating Giant Clam Pearl & Tiki Flames!
  {
    const alCx = 15 * TILE_SIZE + 8;
    const alCy = 62 * TILE_SIZE + 8;
    if (alCx + 96 >= minPx && alCx - 128 <= maxPx && alCy + 80 >= minPy && alCy - 96 <= maxPy) {
      // A. Polynesian Outrigger Canoe ("Wa'a") with Crab-Claw Sail floating in Turquoise Atoll at (10.3, 59.8)!
      const cnX = 10.3 * TILE_SIZE;
      const cnY = 59.8 * TILE_SIZE;
      const bob = Math.sin(tick * 0.052 + 0.8) * 1.6;
      const sailSway = Math.sin(tick * 0.07) * 1.2;
      const cRip = (tick * 0.019) % 1;

      ctx.strokeStyle = `rgba(224, 248, 255, ${((1 - cRip) * 0.58).toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cnX, cnY + 2, 13 + cRip * 8, 5 + cRip * 2.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.save();
      ctx.translate(cnX, cnY + bob);
      // Outrigger float (ama) + twin curved cross-booms (iako)
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-5, 1);
      ctx.lineTo(-5, 6.5);
      ctx.moveTo(4, 1);
      ctx.lineTo(4, 6.5);
      ctx.stroke();
      ctx.fillStyle = '#fde68a';
      ctx.fillRect(-9, 6, 17, 2);

      // Sleek carved koa-wood canoe hull
      ctx.fillStyle = '#291205';
      ctx.beginPath();
      ctx.moveTo(-14, -1);
      ctx.quadraticCurveTo(0, -4, 14, -1);
      ctx.quadraticCurveTo(0, 3.5, -14, -1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#b45309';
      ctx.fillRect(-10, -1.5, 20, 2);

      // Bamboo mast & vibrant Coral-Orange / Cream Polynesian Crab-Claw Sail!
      ctx.fillStyle = '#451a03';
      ctx.fillRect(-1, -18, 1.5, 17);
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.moveTo(-0.5, -17);
      ctx.quadraticCurveTo(9 + sailSway, -11, 10, -3);
      ctx.lineTo(-0.5, -3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.lineTo(7.5 + sailSway * 0.6, -8);
      ctx.lineTo(8, -5);
      ctx.lineTo(0, -5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // B. Giant Tridacna Clam Levitating Iridescent Pearl Halo & Rising Sea Bubbles at (10.5, 62.4)!
      const prX = 10 * TILE_SIZE + 8;
      const prY = 62 * TILE_SIZE + 6.5 + Math.sin(tick * 0.08) * 1.2;
      const prGlow = 0.30 + (Math.sin(tick * 0.09) + 1) * 0.14;
      ctx.fillStyle = `rgba(244, 114, 182, ${prGlow.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(prX, prY, 8.5, 0, Math.PI * 2);
      ctx.fill();

      for (let b = 0; b < 4; b++) {
        const bLife = (tick * 0.02 + b * 0.25) % 1;
        const bx = prX + Math.sin(bLife * 6 + b) * 5;
        const by = prY - 2 - bLife * 14;
        ctx.strokeStyle = `rgba(240, 253, 255, ${((1 - bLife) * 0.85).toFixed(2)})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(bx, by, 1.5, 0, Math.PI * 2);
        ctx.stroke();
      }

      // C. Dancing Orange-Gold Firelight & Sparks on the 3 Tapu Tiki Totems (`8,63`, `18,61`, `18,63`)!
      for (const [txT, tyT] of [
        [8, 63],
        [18, 61],
        [18, 63],
      ]) {
        const tx = txT * TILE_SIZE + 8;
        const ty = tyT * TILE_SIZE - 3;
        const flick = Math.sin(tick * 0.24 + txT * 2 + tyT) * 1.5;
        ctx.fillStyle = 'rgba(251, 146, 60, 0.34)';
        ctx.beginPath();
        ctx.arc(tx, ty, 8 + flick * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(Math.round(tx - 1 + flick * 0.3), Math.round(ty - 3), 2, 3);
      }
    }
  }

  // 2. Curved West Coastline Dual-Layer Surf Waves + Sea-Stack Foam + Coastal Tiki Flames
  if (minTileX <= 16 && minTileY <= 55) {
    const startY = Math.max(2, minTileY);
    const endY = Math.min(55, maxTileY);
    const decs = engine.map.decorations ?? [];
    for (let y = startY; y <= endY; y++) {
      const shallowEdgeX = getWestCoastWaterEdgeX(y) + 2;
      if (shallowEdgeX < minTileX - 1 || shallowEdgeX > maxTileX + 1) continue;
      if (shallowEdgeX < 0 || shallowEdgeX + 1 >= engine.map.w) continue;
      if (
        engine.map.ground[y * engine.map.w + shallowEdgeX] !== Tile.SHALLOW_WATER ||
        engine.map.ground[y * engine.map.w + shallowEdgeX + 1] !== Tile.SAND
      ) {
        continue;
      }
      const underCanopy = decs.some(
        (d) =>
          (d.kind === 'tree_palm' || d.kind === 'sunken_galleon' || d.kind === 'outpost_boathouse') &&
          Math.abs(d.x - shallowEdgeX) <= 1 &&
          y >= d.y - 1 &&
          y <= d.y + 1
      );
      if (underCanopy) continue;

      const waveCycle = Math.sin(tick * 0.06 + y * 0.35);
      const foamAlpha = 0.34 + (waveCycle + 1) * 0.26;
      const surgePx = Math.round((waveCycle + 1) * 2.5);
      const sx = shallowEdgeX * TILE_SIZE + 10 + surgePx;
      const sy = y * TILE_SIZE;

      ctx.fillStyle = `rgba(186, 230, 253, ${(foamAlpha * 0.72).toFixed(2)})`;
      ctx.fillRect(sx - 2, sy + 2, 2, 12);
      ctx.fillStyle = `rgba(248, 255, 255, ${foamAlpha.toFixed(2)})`;
      ctx.fillRect(sx, sy + 2, 3, 5);
      ctx.fillRect(sx + 1, sy + 9, 3, 5);
    }
  }

  // 2b. Animated Surf Foam Rings around 5 West Sea Stacks & Coastal Tiki Torch Flame Tongues
  const seaStacks: ReadonlyArray<[number, number]> = [
    [4, 8],
    [6, 19],
    [3, 30],
    [8, 43],
    [5, 56],
  ];
  for (const [rx, ry] of seaStacks) {
    const cx = rx * TILE_SIZE + 8;
    const cy = ry * TILE_SIZE + 12;
    if (cx < minPx - 24 || cx > maxPx + 24 || cy < minPy - 24 || cy > maxPy + 24) continue;
    const phase = Math.floor(tick / 18 + rx + ry) % 2;
    ctx.fillStyle = phase === 0 ? 'rgba(240, 253, 255, 0.72)' : 'rgba(186, 230, 253, 0.55)';
    ctx.fillRect(cx - 10 - phase, cy, 3, 1);
    ctx.fillRect(cx + 8 + phase, cy, 3, 1);
    ctx.fillRect(cx - 4, cy + 4 + phase, 8, 1);
  }

  const coralTikiCoords: ReadonlyArray<[number, number]> = [
    [17, 13],
    [20, 22],
    [23, 9],
    [27, 10],
    [25, 19],
    [29, 21],
    [22, 27],
    [22, 48],
    [20, 53],
  ];
  for (const [tx, ty] of coralTikiCoords) {
    const fx = tx * TILE_SIZE + 8;
    const fy = ty * TILE_SIZE - 6;
    if (fx < minPx - 24 || fx > maxPx + 24 || fy < minPy - 24 || fy > maxPy + 24) continue;
    const sway = Math.round(Math.sin(tick * 0.2 + tx * 2 + ty));
    const hot = engine.townAtmosphere === 'night' || engine.townAtmosphere === 'sunset';
    ctx.fillStyle = hot ? 'rgba(251, 146, 60, 0.36)' : 'rgba(251, 146, 60, 0.22)';
    ctx.fillRect(fx - 5, fy - 4, 10, 8);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(fx - 1 + sway, fy - 2, 2, 3);
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(fx + sway, fy - 3, 1, 2);
  }

  // Cracked Coast Boulder (15.9, 14.7) subtle hidden-mineral glint when smashable today
  {
    const bx = 15.9 * TILE_SIZE;
    const by = 14.7 * TILE_SIZE;
    if (bx >= minPx - 24 && bx <= maxPx + 24 && by >= minPy - 24 && by <= maxPy + 24) {
      if (!isCoastBoulderSmashedToday()) {
        const spark = Math.sin(tick * 0.14);
        if (spark > 0.35) {
          ctx.fillStyle = '#fde047';
          ctx.fillRect(Math.round(bx) - 1, Math.round(by), 3, 1);
          ctx.fillRect(Math.round(bx), Math.round(by) - 1, 1, 3);
        }
      } else {
        ctx.fillStyle = 'rgba(226, 232, 240, 0.45)';
        ctx.fillRect(Math.round(bx) - 2, Math.round(by) + 2, 2, 1);
        ctx.fillRect(Math.round(bx) + 3, Math.round(by) + 1, 2, 1);
      }
    }
  }

  // 3. HGSS 2-Frame Stepped Ocean Waves (West Sea x < 16) & Crystal Water Glints (Inland x >= 16)
  const waveShift = Math.floor(tick / 24) % 2 === 0 ? 0 : 1;
  for (let ty = minTileY; ty <= maxTileY; ty += 2) {
    for (let tx = minTileX; tx <= Math.min(maxTileX, 15); tx += 2) {
      const gx = tx + (ty & 1);
      if (gx >= 16 || gx >= engine.map.w || ty >= engine.map.h) continue;
      if (engine.map.ground[ty * engine.map.w + gx] !== Tile.WATER) continue;
      const wx = gx * TILE_SIZE + 3 + waveShift;
      const wy = ty * TILE_SIZE + 6;
      ctx.fillStyle = 'rgba(224, 247, 255, 0.32)';
      ctx.fillRect(wx, wy, 4, 1);
      ctx.fillRect(wx + 5, wy + 7, 3, 1);
    }
  }
  for (let ty = minTileY; ty <= maxTileY; ty += 3) {
    for (let tx = minTileX; tx <= maxTileX; tx += 3) {
      const h = (tx * 37 + ty * 61) & 255;
      const gx = tx + (h % 3);
      const gy = ty + ((h >> 2) % 3);
      if (gx >= engine.map.w || gy >= engine.map.h) continue;
      const g = engine.map.ground[gy * engine.map.w + gx];
      if (g !== Tile.WATER && g !== Tile.SHALLOW_WATER) continue;

      const twinkle = Math.sin(tick * 0.09 + h * 0.31);
      if (twinkle <= 0.68) continue;
      const alpha = ((twinkle - 0.68) / 0.32) * 0.92;
      const px = gx * TILE_SIZE + 6 + (h % 5);
      const py = gy * TILE_SIZE + 6 + ((h >> 3) % 5);
      if (gx < 16) {
        // Calm 2-3px horizontal wave highlight instead of noisy + crosshairs in West Sea
        ctx.fillStyle = `rgba(240, 253, 255, ${(alpha * 0.55).toFixed(2)})`;
        ctx.fillRect(px - 1, py, 3, 1);
      } else {
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(2)})`;
        ctx.fillRect(px - 2, py, 5, 1);
        ctx.fillRect(px, py - 2, 1, 5);
      }
    }
  }

  // 4. Winding Southern River Downstream Current Shimmers
  if (maxTileY >= 66 && minTileY <= 77 && maxTileX >= 8 && minTileX <= 76) {
    const rx0 = Math.max(8, minTileX);
    const rx1 = Math.min(76, maxTileX);
    const drift = (tick * 0.65) % 16;
    ctx.fillStyle = 'rgba(235, 252, 255, 0.56)';
    for (let x = rx0; x <= rx1; x += 2) {
      const cy = getSouthRiverCenterY(x);
      if (engine.map.ground[cy * engine.map.w + x] !== Tile.WATER) continue;
      const px = x * TILE_SIZE - drift;
      const py = cy * TILE_SIZE + ((x * 7) % 10) + 2;
      ctx.fillRect(Math.round(px), py, 6, 1.5);
    }
  }

  // 5. Golden Koi & Ocean Fish Silhouettes
  for (const fish of FISH_SPOTS) {
    const angle = tick * fish.speed + fish.phase;
    const fx = (fish.cx + Math.cos(angle) * fish.rx) * TILE_SIZE;
    const fy = (fish.cy + Math.sin(angle * 1.3) * fish.ry) * TILE_SIZE;
    if (fx < minPx || fx > maxPx || fy < minPy || fy > maxPy) continue;

    const dirX = -Math.sin(angle) * fish.speed >= 0 ? 1 : -1;
    ctx.fillStyle = fish.golden ? 'rgba(234, 88, 12, 0.72)' : 'rgba(14, 68, 112, 0.48)';
    ctx.beginPath();
    ctx.ellipse(fx, fy, 3.6, 1.9, 0, 0, Math.PI * 2);
    ctx.fill();
    if (fish.golden) {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.8)';
      ctx.fillRect(fx - 1, fy - 1, 2, 1.5);
    }
    ctx.fillRect(dirX > 0 ? fx - 5 : fx + 3, fy - 1.2, 2, 2.4);
  }

  // 6. Gently Curling Chimney Smoke Wisps (Home Manor & Ranger Cabin)
  for (const ch of CHIMNEY_SPOTS) {
    const baseX = ch.tx * TILE_SIZE;
    const baseY = ch.ty * TILE_SIZE;
    if (baseX < minPx - 32 || baseX > maxPx + 32 || baseY < minPy - 40 || baseY > maxPy + 20) continue;

    for (let p = 0; p < 3; p++) {
      const life = ((tick * 0.012 + p * 0.33) % 1);
      const sx = baseX + Math.sin(life * 5 + p) * 4 + life * 7;
      const sy = baseY - life * 24;
      const rad = 2.2 + life * 3.8;
      const alpha = (1 - life) * 0.42;
      ctx.fillStyle = `rgba(241, 245, 249, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 6b. Ember Ridge Molten Magma Crater Glow & Rising Volcanic Sparks (around 9.5, 81.5!)
  {
    const mx = MAGMA_CRATER_SPOT.tx * TILE_SIZE;
    const my = MAGMA_CRATER_SPOT.ty * TILE_SIZE;
    if (mx >= minPx - 48 && mx <= maxPx + 48 && my >= minPy - 48 && my <= maxPy + 48) {
      const pulse = 0.22 + (Math.sin(tick * 0.08) + 1) * 0.11;
      const lavaGrad = ctx.createRadialGradient(mx, my, 2, mx, my, 24);
      lavaGrad.addColorStop(0, `rgba(254, 240, 138, ${(pulse * 1.3).toFixed(2)})`);
      lavaGrad.addColorStop(0.5, `rgba(249, 115, 22, ${pulse.toFixed(2)})`);
      lavaGrad.addColorStop(1, 'rgba(220, 38, 38, 0)');
      ctx.fillStyle = lavaGrad;
      ctx.beginPath();
      ctx.arc(mx, my, 24, 0, Math.PI * 2);
      ctx.fill();

      for (let s = 0; s < 6; s++) {
        const life = (tick * 0.018 + s * 0.17) % 1;
        const ex = mx + Math.sin(life * 6 + s * 1.9) * 10;
        const ey = my - life * 26;
        const eAlpha = (1 - life) * 0.9;
        ctx.fillStyle = s % 2 === 0 ? `rgba(254, 240, 138, ${eAlpha.toFixed(2)})` : `rgba(251, 146, 60, ${eAlpha.toFixed(2)})`;
        ctx.fillRect(Math.round(ex), Math.round(ey), 2, 2);
      }
    }
  }

  // 6c. Sacred Ilex Time-Shrine Celestial Spirit Orbs & Mystic Ripple Aura (at 68.5, 92.2!)
  {
    const sx = 68.5 * TILE_SIZE;
    const sy = 92.2 * TILE_SIZE;
    if (sx >= minPx - 64 && sx <= maxPx + 64 && sy >= minPy - 64 && sy <= maxPy + 64) {
      const auraT = (tick * 0.022) % 1;
      ctx.strokeStyle = `rgba(110, 231, 183, ${(1 - auraT) * 0.55})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(sx, sy + 12, 12 + auraT * 24, 6 + auraT * 12, 0, 0, Math.PI * 2);
      ctx.stroke();

      for (let o = 0; o < 5; o++) {
        const ang = tick * 0.03 + (o * Math.PI * 2) / 5;
        const ox = sx + Math.cos(ang) * (18 + Math.sin(tick * 0.05 + o) * 6);
        const oy = sy + Math.sin(ang * 1.2) * 12 - 4;
        const glow = 0.55 + 0.45 * Math.sin(tick * 0.1 + o * 1.7);
        ctx.fillStyle = o % 2 === 0 ? `rgba(110, 231, 183, ${glow.toFixed(2)})` : `rgba(254, 240, 138, ${glow.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(ox, oy, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(ox) - 0.5, Math.round(oy) - 0.5, 1.2, 1.2);
      }
    }
  }

  // 6d. Celestial Sundial Starlight Constellations & Lunar Aura at (41.5, 52.8)!
  {
    const cx = 41.5 * TILE_SIZE;
    const cy = 52.8 * TILE_SIZE;
    if (cx >= minPx - 64 && cx <= maxPx + 64 && cy >= minPy - 64 && cy <= maxPy + 64) {
      const ringT = (tick * 0.018) % 1;
      ctx.strokeStyle = `rgba(244, 114, 182, ${(1 - ringT) * 0.52})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 8, 10 + ringT * 22, 4 + ringT * 9, 0, 0, Math.PI * 2);
      ctx.stroke();

      for (let s = 0; s < 6; s++) {
        const ang = -tick * 0.026 + (s * Math.PI * 2) / 6;
        const sx = cx + Math.cos(ang) * (17 + Math.sin(tick * 0.04 + s) * 4);
        const sy = cy + Math.sin(ang) * 9 - 6;
        const twinkle = 0.5 + 0.5 * Math.sin(tick * 0.12 + s * 1.4);
        ctx.fillStyle =
          s % 3 === 0
            ? `rgba(244, 114, 182, ${twinkle.toFixed(2)})`
            : s % 3 === 1
              ? `rgba(103, 232, 249, ${twinkle.toFixed(2)})`
              : `rgba(253, 224, 71, ${twinkle.toFixed(2)})`;
        ctx.fillRect(Math.round(sx) - 2, Math.round(sy), 5, 1);
        ctx.fillRect(Math.round(sx), Math.round(sy) - 2, 1, 5);
      }
    }
  }

  // 6e. Floaroma Windmill Real-Time 60fps Rotating Sailcloth Blades at Hub (56.5, 57.25)!
  {
    const hx = 56.5 * TILE_SIZE;
    const hy = 57.25 * TILE_SIZE;
    if (hx >= minPx - 72 && hx <= maxPx + 72 && hy >= minPy - 72 && hy <= maxPy + 72) {
      const baseAngle = tick * 0.022;
      const bladeLen = 24;

      for (let b = 0; b < 4; b++) {
        const ang = baseAngle + (b * Math.PI) / 2;
        ctx.save();
        ctx.translate(hx, hy);
        ctx.rotate(ang);

        // Soft cast shadow onto tower wall
        ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
        ctx.fillRect(1, 2, bladeLen - 2, 5);

        // Cream sailcloth lattice sheet attached to wooden spar
        ctx.fillStyle = '#3b1d0a';
        ctx.fillRect(2, -1, bladeLen, 2.5);
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(5, 1, bladeLen - 6, 5.5);
        ctx.strokeStyle = '#b45309';
        ctx.lineWidth = 0.8;
        ctx.strokeRect(5, 1, bladeLen - 6, 5.5);
        // Sailcloth lattice ribs
        ctx.fillStyle = '#d97706';
        for (let rx = 9; rx < bladeLen - 2; rx += 4) {
          ctx.fillRect(rx, 1, 1, 5.5);
        }

        ctx.restore();
      }

      // Central Brass Rotor Cap on top of spinning spars
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(hx, hy, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(hx, hy, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 6f. Crystal River Watermill 60fps Churning Wooden Paddle-Wheel & River Spray at (55.0, 72.7)!
  {
    const wx = 55.0 * TILE_SIZE;
    const wy = 72.7 * TILE_SIZE;
    if (wx >= minPx - 64 && wx <= maxPx + 64 && wy >= minPy - 64 && wy <= maxPy + 64) {
      const wheelAng = tick * 0.055;
      ctx.save();
      ctx.translate(wx, wy);

      // Outer wooden wheel rim
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, 9.5, 0, Math.PI * 2);
      ctx.stroke();

      // 6 Rotating Paddle Spokes
      for (let k = 0; k < 6; k++) {
        const a = wheelAng + (k * Math.PI) / 3;
        ctx.save();
        ctx.rotate(a);
        ctx.fillStyle = '#78350f';
        ctx.fillRect(-1, 0, 2, 10.5);
        ctx.fillStyle = '#d97706';
        ctx.fillRect(-2.5, 8.5, 5, 2.5);
        ctx.restore();
      }

      // Iron axle hub
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Sparkling river spray droplets splashing off the paddle-wheel
      for (let d = 0; d < 5; d++) {
        const life = (tick * 0.03 + d * 0.2) % 1;
        const dx = wx - 8 + Math.cos(d * 1.7) * 6 - life * 6;
        const dy = wy - 5 - Math.sin(life * Math.PI) * 7;
        ctx.fillStyle = `rgba(224, 247, 255, ${((1 - life) * 0.85).toFixed(2)})`;
        ctx.fillRect(Math.round(dx), Math.round(dy), 2, 2);
      }
    }
  }

  // 6g. Tidal Sea-Glass Arch Levitating Pearl Aura & Rising Aqua Bubbles at (27.5, 17.6)!
  {
    const tx = 27.5 * TILE_SIZE;
    const ty = 17.6 * TILE_SIZE;
    if (tx >= minPx - 64 && tx <= maxPx + 64 && ty >= minPy - 64 && ty <= maxPy + 64) {
      const pulse = 0.24 + (Math.sin(tick * 0.07) + 1) * 0.12;
      const pearlGlow = ctx.createRadialGradient(tx, ty, 1, tx, ty, 18);
      pearlGlow.addColorStop(0, `rgba(165, 243, 252, ${(pulse * 1.4).toFixed(2)})`);
      pearlGlow.addColorStop(0.55, `rgba(56, 189, 248, ${pulse.toFixed(2)})`);
      pearlGlow.addColorStop(1, 'rgba(2, 132, 199, 0)');
      ctx.fillStyle = pearlGlow;
      ctx.beginPath();
      ctx.arc(tx, ty, 18, 0, Math.PI * 2);
      ctx.fill();

      for (let b = 0; b < 5; b++) {
        const life = (tick * 0.016 + b * 0.2) % 1;
        const bx = tx + Math.sin(life * 5 + b * 1.5) * 12;
        const by = ty + 10 - life * 24;
        ctx.strokeStyle = `rgba(186, 230, 253, ${((1 - life) * 0.85).toFixed(2)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(bx, by, 1.8, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  // 6h. Newmoon Crescent Island Amethyst-Silver Dream Wisps & Eclipse Aura at (12.5, 71.2)!
  {
    const nx = 12.5 * TILE_SIZE;
    const ny = 71.2 * TILE_SIZE;
    if (nx >= minPx - 68 && nx <= maxPx + 68 && ny >= minPy - 68 && ny <= maxPy + 68) {
      const auraT = (tick * 0.019) % 1;
      ctx.strokeStyle = `rgba(192, 132, 252, ${(1 - auraT) * 0.54})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(nx, ny + 12, 12 + auraT * 26, 6 + auraT * 12, 0, 0, Math.PI * 2);
      ctx.stroke();

      for (let w = 0; w < 5; w++) {
        const ang = tick * 0.025 + (w * Math.PI * 2) / 5;
        const wx = nx + Math.cos(ang) * (20 + Math.sin(tick * 0.045 + w) * 5);
        const wy = ny + Math.sin(ang * 1.15) * 12 + 4;
        const glow = 0.55 + 0.45 * Math.sin(tick * 0.11 + w * 1.8);
        ctx.fillStyle =
          w % 2 === 0
            ? `rgba(192, 132, 252, ${glow.toFixed(2)})`
            : `rgba(251, 113, 133, ${glow.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(wx, wy, 2.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef9c3';
        ctx.fillRect(Math.round(wx) - 0.5, Math.round(wy) - 0.5, 1.3, 1.3);
      }
    }
  }

  // 6i. Shining Glitter Lighthouse 60fps Sweeping Golden Fresnel Searchlight Beam (Day / Sunset; Night uses cutout pass in nightLighting.ts)
  if (engine.townAtmosphere !== 'night') {
    const lx = 27.5 * TILE_SIZE;
    const ly = 28.25 * TILE_SIZE;
    if (lx >= minPx - 120 && lx <= maxPx + 120 && ly >= minPy - 120 && ly <= maxPy + 120) {
      const sweepAngle = tick * 0.018;
      const isSunset = engine.townAtmosphere === 'sunset';
      const beamAlpha = isSunset ? 0.24 : 0.14;
      const beamLen = isSunset ? 92 : 68;

      for (const dirMult of [0, Math.PI]) {
        const a = sweepAngle + dirMult;
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(a);

        const grad = ctx.createLinearGradient(0, 0, beamLen, 0);
        grad.addColorStop(0, `rgba(254, 240, 138, ${(beamAlpha * 1.4).toFixed(2)})`);
        grad.addColorStop(0.5, `rgba(253, 224, 71, ${beamAlpha.toFixed(2)})`);
        grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.lineTo(beamLen, -14);
        ctx.lineTo(beamLen, 14);
        ctx.lineTo(0, 2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // Warm pulsing Fresnel core halo
      const corePulse = 0.55 + 0.35 * Math.sin(tick * 0.09);
      ctx.fillStyle = `rgba(254, 249, 195, ${corePulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 6j. Royal Crystal Orangerie (53.5, 77.6) Healing Spores & Botanical Lotus Fountain Ripples (59.0, 80.0)!
  {
    const gx = 53.5 * TILE_SIZE;
    const gy = 77.6 * TILE_SIZE;
    if (gx >= minPx - 96 && gx <= maxPx + 112 && gy >= minPy - 64 && gy <= maxPy + 80) {
      for (let p = 0; p < 6; p++) {
        const life = (tick * 0.012 + p * 0.166) % 1;
        const sx = gx + Math.sin(life * 5 + p * 1.8) * 24;
        const sy = gy + 10 - life * 26;
        const alpha = (1 - life) * 0.88;
        ctx.fillStyle =
          p % 2 === 0
            ? `rgba(134, 239, 172, ${alpha.toFixed(2)})`
            : `rgba(253, 224, 71, ${alpha.toFixed(2)})`;
        ctx.fillRect(Math.round(sx), Math.round(sy), 2, 2);
      }

      // Rippling water rings & dancing spray in the Botanical Lotus Fountain (59.0, 80.0)
      const fx = 59.0 * TILE_SIZE;
      const fy = 80.0 * TILE_SIZE;
      const rT = (tick * 0.028) % 1;
      ctx.strokeStyle = `rgba(224, 248, 255, ${((1 - rT) * 0.72).toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(fx, fy, 4 + rT * 6, 0, Math.PI * 2);
      ctx.stroke();
      const jetY = fy - 8 - Math.sin(tick * 0.16) * 1.5;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(fx) - 1, Math.round(jetY), 2, 3);
    }
  }

  // 6k. Eternatus Star-Stone Courtyard Luminous Wishing-Star Aura & Crystal Arcs at (54.5, 85.8)!
  {
    const mx = 54.5 * TILE_SIZE;
    const my = 85.8 * TILE_SIZE;
    if (mx >= minPx - 68 && mx <= maxPx + 68 && my >= minPy - 68 && my <= maxPy + 68) {
      const pulse = 0.22 + (Math.sin(tick * 0.11) + 1) * 0.10;
      const coreGrad = ctx.createRadialGradient(mx, my, 2, mx, my, 20);
      coreGrad.addColorStop(0, `rgba(244, 114, 182, ${(pulse * 1.25).toFixed(2)})`);
      coreGrad.addColorStop(0.55, `rgba(167, 139, 250, ${(pulse * 0.85).toFixed(2)})`);
      coreGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(mx, my, 20, 0, Math.PI * 2);
      ctx.fill();

      // Sparkling pastel plasma arcs between Star-Stone Core & Left/Right Marble Telemetry Pylons!
      const side = Math.floor(tick / 6) % 2 === 0 ? -19 : 19;
      const jitter = Math.sin(tick * 0.7) * 4;
      ctx.strokeStyle = Math.floor(tick / 3) % 2 === 0 ? '#38bdf8' : '#fb7185';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(mx, my - 2);
      ctx.lineTo(mx + side * 0.5, my - 6 + jitter);
      ctx.lineTo(mx + side, my - 3);
      ctx.stroke();
    }
  }

  // 6l. Bellchime Golden Bamboo Pagoda Drifting Chime Notes & Bamboo Leaves at (25.5, 7.6)!
  {
    const bx = 25.5 * TILE_SIZE;
    const by = 7.6 * TILE_SIZE;
    if (bx >= minPx - 64 && bx <= maxPx + 64 && by >= minPy - 64 && by <= maxPy + 64) {
      for (let n = 0; n < 5; n++) {
        const life = (tick * 0.011 + n * 0.2) % 1;
        const nx = bx + (n % 2 === 0 ? -12 : 12) + Math.sin(life * 6 + n) * 6 + life * 8;
        const ny = by + (n < 2 ? -6 : 4) + (life - 0.5) * 14;
        const alpha = Math.sin(life * Math.PI) * 0.9;
        ctx.fillStyle =
          n % 2 === 0
            ? `rgba(253, 224, 71, ${alpha.toFixed(2)})`
            : `rgba(134, 239, 172, ${alpha.toFixed(2)})`;
        // Tiny pixel eighth-note / bamboo leaf
        ctx.fillRect(Math.round(nx), Math.round(ny), 2, 2);
        ctx.fillRect(Math.round(nx) + 1, Math.round(ny) - 2, 1, 2);
      }
    }
  }

  // 6m. Sunken Galleon Shipwreck Lapping Tidal Surf & Doubloon Treasure Glints at (16.5, 53.2)!
  {
    const sx = 16.5 * TILE_SIZE;
    const sy = 53.2 * TILE_SIZE;
    if (sx >= minPx - 68 && sx <= maxPx + 68 && sy >= minPy - 68 && sy <= maxPy + 68) {
      const ripple = (tick * 0.022) % 1;
      ctx.strokeStyle = `rgba(224, 247, 255, ${(1 - ripple) * 0.65})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(sx, sy + 2, 18 + ripple * 9, 6 + ripple * 3, -0.08, 0, Math.PI * 2);
      ctx.stroke();

      // Twinkling golden doubloon sparkles rising from the sunken treasure chest!
      for (let c = 0; c < 4; c++) {
        const tw = Math.sin(tick * 0.13 + c * 1.7);
        if (tw <= 0.3) continue;
        const gx = sx + 14 + (c % 2) * 4;
        const gy = sy - 1 - Math.floor(c / 2) * 5;
        ctx.fillStyle = `rgba(254, 240, 138, ${tw.toFixed(2)})`;
        ctx.fillRect(Math.round(gx) - 2, Math.round(gy), 5, 1);
        ctx.fillRect(Math.round(gx), Math.round(gy) - 2, 1, 5);
      }
    }
  }

  // 6n. Floating Coastal Sailboat ("SS Peeko Breeze") Gently Bobbing on Ocean Swells at (7, 5)!
  {
    const bx = 7.5 * TILE_SIZE;
    const by = 5.0 * TILE_SIZE;
    if (bx >= minPx - 64 && bx <= maxPx + 64 && by >= minPy - 64 && by <= maxPy + 64) {
      drawFloatingSailboat(ctx, bx, by, tick, engine.townAtmosphere);
    }
  }

  // 6o. Floating Wooden Fishing Rowboat ("Angler's Skiff") & Poké Ball Bobber at (3, 14)!
  {
    const skx = 3.5 * TILE_SIZE;
    const sky = 14.0 * TILE_SIZE;
    if (skx >= minPx - 64 && skx <= maxPx + 64 && sky >= minPy - 64 && sky <= maxPy + 64) {
      drawFloatingFishingSkiff(ctx, skx, sky, tick, engine.townAtmosphere);
    }
  }

  // 6p. Central Town Park North Lagoon Bubbling Stone Spring Jet & Ripples at (41.8, 32.0)!
  {
    const px = 41.8 * TILE_SIZE;
    const py = 32.0 * TILE_SIZE;
    if (px >= minPx - 48 && px <= maxPx + 48 && py >= minPy - 48 && py <= maxPy + 48) {
      const rT = (tick * 0.024) % 1;
      ctx.strokeStyle = `rgba(224, 248, 255, ${((1 - rT) * 0.68).toFixed(2)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(px, py + 2, 5 + rT * 14, 3 + rT * 8, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Carved stone lotus spout + 60fps dancing water plume
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(px, py + 2, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.arc(px, py + 1.5, 3.2, 0, Math.PI * 2);
      ctx.fill();
      const jetH = 4 + Math.sin(tick * 0.18) * 1.5;
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(Math.round(px) - 1, Math.round(py - jetH), 2, Math.round(jetH + 2));
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(px) - 2, Math.round(py - jetH + 1), 4, 1.5);
    }
  }

  // 6s. Priority-1 60fps Living FX: Digi-World Cyber-Runic Mandala (48.5, 92.6),
  //     Arcade Neon Starlight Carpet (27.0, 96.8), Wishing-Bell Fountain Chimes (32.0, 54.0),
  //     & Hearthome Grand Contest Ribbon Dome Sparkles (54.5, 49.5)!
  {
    // A. Sunlit Sanctuary Marble Gate & Celestial Compass Mandala Light Motes
    const dx = 48.5 * TILE_SIZE;
    const dy = 92.6 * TILE_SIZE;
    if (dx >= minPx - 80 && dx <= maxPx + 80 && dy >= minPy - 80 && dy <= maxPy + 80) {
      const pulse = (tick * 0.022) % 1;
      ctx.strokeStyle = `rgba(14, 165, 233, ${((1 - pulse) * 0.52).toFixed(2)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(dx, dy, 8 + pulse * 14, 0, Math.PI * 2);
      ctx.stroke();

      for (let i = 0; i < 6; i++) {
        const life = (tick * 0.018 + i * 0.16) % 1;
        const mx = dx + Math.cos(i * 1.3 + tick * 0.03) * 18;
        const my = dy + 24 - life * 44;
        ctx.fillStyle =
          i % 2 === 0
            ? `rgba(56, 189, 248, ${((1 - life) * 0.85).toFixed(2)})`
            : `rgba(245, 158, 11, ${((1 - life) * 0.85).toFixed(2)})`;
        ctx.fillRect(Math.round(mx), Math.round(my), 2, 3);
      }
    }

    // B. Arcade Neon Starlight VIP Carpet & Prize Booth Chaser Twinkles
    const ax = 27.0 * TILE_SIZE;
    const ay = 96.8 * TILE_SIZE;
    if (ax >= minPx - 96 && ax <= maxPx + 96 && ay >= minPy - 96 && ay <= maxPy + 96) {
      for (let k = 0; k < 5; k++) {
        const tw = 0.45 + 0.55 * Math.sin(tick * 0.14 + k * 1.3);
        const sx = ax + Math.cos(tick * 0.04 + k * 1.25) * 26;
        const sy = ay - 8 + Math.sin(tick * 0.05 + k * 1.6) * 8;
        ctx.fillStyle =
          k % 2 === 0
            ? `rgba(244, 114, 182, ${tw.toFixed(2)})`
            : `rgba(253, 224, 71, ${tw.toFixed(2)})`;
        ctx.fillRect(Math.round(sx) - 1, Math.round(sy), 3, 1);
        ctx.fillRect(Math.round(sx), Math.round(sy) - 1, 1, 3);
      }
    }

    // C. Wishing-Bell Carillon Fountain Golden Chime Sparkles & Water Spray (32.0, 54.0)
    const fx0 = 32.0 * TILE_SIZE;
    const fy0 = 54.0 * TILE_SIZE;
    if (fx0 >= minPx - 64 && fx0 <= maxPx + 64 && fy0 >= minPy - 64 && fy0 <= maxPy + 64) {
      const bellSwing = Math.sin(tick * 0.09) * 1.5;
      ctx.fillStyle = 'rgba(254, 240, 138, 0.8)';
      ctx.fillRect(Math.round(fx0 - 4 + bellSwing), Math.round(fy0 - 15), 2, 2);
      ctx.fillRect(Math.round(fx0 + 2 - bellSwing), Math.round(fy0 - 15), 2, 2);
      for (let w = 0; w < 4; w++) {
        const t = (tick * 0.025 + w * 0.25) % 1;
        const wx = fx0 + Math.cos(w * Math.PI * 0.5 + tick * 0.02) * (6 + t * 14);
        const wy = fy0 - 8 + t * t * 12;
        ctx.fillStyle = `rgba(224, 242, 254, ${((1 - t) * 0.85).toFixed(2)})`;
        ctx.fillRect(Math.round(wx), Math.round(wy), 2, 2);
      }
    }

    // D. Hearthome Grand Ribbon Contest Dome Spotlight Glints (54.5, 50.0)
    const cx0 = 54.5 * TILE_SIZE;
    const cy0 = 50.0 * TILE_SIZE;
    if (cx0 >= minPx - 80 && cx0 <= maxPx + 80 && cy0 >= minPy - 80 && cy0 <= maxPy + 80) {
      for (let s = 0; s < 5; s++) {
        const gl = 0.4 + 0.6 * Math.abs(Math.sin(tick * 0.09 + s * 1.1));
        const gx = cx0 + Math.cos(tick * 0.025 + s * 1.25) * 32;
        const gy = cy0 - 12 + Math.sin(tick * 0.035 + s * 1.5) * 14;
        ctx.fillStyle =
          s % 2 === 0
            ? `rgba(249, 168, 212, ${gl.toFixed(2)})`
            : `rgba(254, 240, 138, ${gl.toFixed(2)})`;
        ctx.fillRect(Math.round(gx) - 1, Math.round(gy), 3, 1);
        ctx.fillRect(Math.round(gx), Math.round(gy) - 1, 1, 3);
      }
    }
  }

  // 6t. Priority-2 60fps Coastal, River & Alpine Living FX:
  //     Moored Marina Wooden Dinghy (12.6, 38.4), Riverside Bobbing Float (29.2, 68.4),
  //     Alpine Onsen Mineral Steam (89.0, 35.0), & NE Mountain Waterfall Plunge Mist (84.0, 43.2)!
  {
    // A. Moored Wooden Harbor Dinghy bobbing beside Sunset Marina Pier (12.6, 38.4)
    const bx = 12.6 * TILE_SIZE;
    const by = 38.4 * TILE_SIZE;
    if (bx >= minPx - 48 && bx <= maxPx + 48 && by >= minPy - 48 && by <= maxPy + 48) {
      const bob = Math.sin(tick * 0.065) * 1.4;
      const rip = (tick * 0.016) % 1;
      ctx.strokeStyle = `rgba(224, 242, 254, ${((1 - rip) * 0.5).toFixed(2)})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(bx, by + 2, 10 + rip * 8, 4 + rip * 3, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Mooring line up to pier post (12.6, 37.8)
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
      ctx.beginPath();
      ctx.moveTo(bx - 5, by - 1 + bob);
      ctx.lineTo(bx - 3, 37.7 * TILE_SIZE);
      ctx.stroke();

      // Crisp pixel wooden rowboat hull & bench slats
      ctx.fillStyle = '#451a03';
      ctx.beginPath();
      ctx.ellipse(bx, by + bob, 9.5, 4.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.ellipse(bx, by - 0.6 + bob, 8, 3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(Math.round(bx - 4), Math.round(by - 2 + bob), 2, 4);
      ctx.fillRect(Math.round(bx + 2), Math.round(by - 2 + bob), 2, 4);
    }

    // B. Red-and-White Angler Fishing Bobber floating in Crystal River Cove (29.2, 68.4)
    const fx = 29.2 * TILE_SIZE;
    const fy = 68.4 * TILE_SIZE;
    if (fx >= minPx - 32 && fx <= maxPx + 32 && fy >= minPy - 32 && fy <= maxPy + 32) {
      const dip = Math.sin(tick * 0.11) * 1.2;
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
      ctx.beginPath();
      ctx.ellipse(fx, fy + 1, 5, 2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(fx - 1), Math.round(fy - 1 + dip), 3, 2);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(Math.round(fx - 1), Math.round(fy - 2 + dip), 3, 2);
    }

    // C. Steaming Geothermal Onsen Mineral Wisps at (89.0, 35.0)
    const ox = 89.0 * TILE_SIZE;
    const oy = 35.0 * TILE_SIZE;
    if (ox >= minPx - 48 && ox <= maxPx + 48 && oy >= minPy - 48 && oy <= maxPy + 48) {
      for (let s = 0; s < 5; s++) {
        const life = (tick * 0.014 + s * 0.2) % 1;
        const sx = ox - 8 + s * 4 + Math.sin(tick * 0.05 + s) * 3;
        const sy = oy + 4 - life * 22;
        ctx.fillStyle = `rgba(241, 245, 249, ${((1 - life) * 0.48).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 2.5 + life * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // D. NE Mountain Waterfall Plunge Mist & Spray at (84.0, 43.2) & (90.0, 43.2)
    for (const wx0 of [84.0 * TILE_SIZE, 90.0 * TILE_SIZE]) {
      const wy0 = 43.2 * TILE_SIZE;
      if (wx0 < minPx - 48 || wx0 > maxPx + 48 || wy0 < minPy - 48 || wy0 > maxPy + 48) continue;
      for (let m = 0; m < 4; m++) {
        const t = (tick * 0.02 + m * 0.25) % 1;
        const mx = wx0 + (m - 1.5) * 7 + Math.sin(tick * 0.06 + m) * 2;
        const my = wy0 - t * 14;
        ctx.fillStyle = `rgba(224, 242, 254, ${((1 - t) * 0.52).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(mx, my, 3 + t * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // 7. Drifting Pink Cherry-Blossom Petals around Sakura Sanctum & Gardens
  for (const sz of SAKURA_BREEZE_ZONES) {
    const zx = sz.cx * TILE_SIZE;
    const zy = sz.cy * TILE_SIZE;
    if (zx + sz.rx * 20 < minPx || zx - sz.rx * 20 > maxPx || zy + sz.ry * 20 < minPy || zy - sz.ry * 20 > maxPy) {
      continue;
    }
    for (let i = 0; i < 8; i++) {
      const cyc = ((tick * 0.008 + i * 0.125) % 1);
      const px = zx + (Math.sin(i * 2.1 + cyc * 4) * sz.rx + (cyc - 0.5) * 3) * TILE_SIZE;
      const py = zy + ((cyc - 0.5) * sz.ry * 2) * TILE_SIZE;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(251, 113, 133, 0.85)' : 'rgba(25bc, 207, 232, 0.85)'.replace('25bc', '251');
      ctx.fillRect(Math.round(px), Math.round(py), 2.5, 2);
    }
  }

  // 8. Daytime / Sunset Wildlife & Gossamer Golden Sunbeams
  if (engine.townAtmosphere !== 'night') {
    for (const sb of SUNBEAM_SPOTS) {
      const bx = sb.tx * TILE_SIZE;
      const by = sb.ty * TILE_SIZE;
      if (bx + sb.w < minPx || bx - sb.w > maxPx || by + sb.h < minPy || by - sb.h > maxPy) continue;

      const pulse = 0.055 + Math.sin(tick * 0.02 + sb.tx) * 0.018;
      const grad = ctx.createLinearGradient(bx - 24, by - 48, bx + 20, by + 40);
      grad.addColorStop(0, `rgba(255, 250, 205, ${(pulse * 1.35).toFixed(3)})`);
      grad.addColorStop(0.6, `rgba(254, 243, 199, ${pulse.toFixed(3)})`);
      grad.addColorStop(1, 'rgba(254, 243, 199, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(bx - 28, by - 52);
      ctx.lineTo(bx + 4, by - 52);
      ctx.lineTo(bx + 34, by + 38);
      ctx.lineTo(bx - 6, by + 38);
      ctx.closePath();
      ctx.fill();
    }

    for (const bird of SEABIRD_FLOCK) {
      const t = tick * bird.speed + bird.phase;
      const bx = (bird.cx + Math.cos(t) * bird.rx) * TILE_SIZE;
      const by = (bird.cy + Math.sin(t * 0.8) * bird.ry) * TILE_SIZE;
      if (bx < minPx || bx > maxPx || fyOutOfBounds(by, minPy, maxPy)) continue;

      const flap = Math.sin(tick * 0.18 + bird.phase) > 0 ? -2 : 1;
      ctx.fillStyle = 'rgba(8, 30, 56, 0.24)';
      ctx.fillRect(Math.round(bx - 3), Math.round(by + 12), 6, 2);

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(bx - 2), Math.round(by), 5, 2);
      ctx.fillRect(Math.round(bx - 6), Math.round(by + flap), 4, 1.5);
      ctx.fillRect(Math.round(bx + 3), Math.round(by + flap), 4, 1.5);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(Math.round(bx - 5), Math.round(by + flap), 2, 1);
      ctx.fillRect(Math.round(bx + 4), Math.round(by + flap), 2, 1);
    }

    for (const bf of BUTTERFLY_SPOTS) {
      const bx = (bf.cx + Math.sin(tick * 0.04 + bf.phase) * 1.4) * TILE_SIZE;
      const by = (bf.cy + Math.cos(tick * 0.055 + bf.phase) * 1.1) * TILE_SIZE;
      if (bx < minPx || bx > maxPx || by < minPy || by > maxPy) continue;

      const wingOpen = Math.sin(tick * 0.35 + bf.phase) > -0.2;
      ctx.fillStyle = bf.color;
      if (wingOpen) {
        ctx.fillRect(Math.round(bx - 2), Math.round(by - 1), 2, 3);
        ctx.fillRect(Math.round(bx + 1), Math.round(by - 1), 2, 3);
      } else {
        ctx.fillRect(Math.round(bx), Math.round(by - 1), 1.5, 3);
      }
    }
  }

  // 10. Interactive Pocket Landmarks 60fps FX (Yatai steam/lanterns, Surf pennant, Sakura petals, Lathe sparks, Hot-Air Balloon, Wishing Well fireflies)
  renderTownPocketLandmarksFx(ctx, tick, minPx, maxPx, minPy, maxPy);

  ctx.restore();
}

function fyOutOfBounds(y: number, minPy: number, maxPy: number): boolean {
  return y < minPy || y > maxPy;
}

function drawFloatingSailboat(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  tick: number,
  atmosphere: string
): void {
  // HGSS / Emerald Mr. Briney Style Coastal Gaff-Rigged Wooden Sailboat floating at (7, 5)!
  const bobY = Math.sin(tick * 0.052) * 2.0;
  const tilt = Math.sin(tick * 0.038 + 0.6) * 0.04;
  const sailBillow = Math.sin(tick * 0.075) * 1.5;

  ctx.save();

  // 1. Expanding Concentric Ocean Swell Ripples on Water Plane (un-bobbed!)
  for (let r = 0; r < 2; r++) {
    const phase = (tick * 0.014 + r * 0.5) % 1;
    ctx.strokeStyle = `rgba(224, 248, 255, ${((1 - phase) * 0.58).toFixed(2)})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 5, 19 + phase * 11, 6.5 + phase * 4, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Submerged hull shadow + lapping white waterline foam
  ctx.fillStyle = 'rgba(7, 34, 66, 0.42)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 5 + bobY * 0.4, 21, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(240, 253, 255, 0.72)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 4 + bobY * 0.7, 20, 5.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Warm sunset/night bow-lantern reflection shimmering on waves
  if (atmosphere === 'night' || atmosphere === 'sunset') {
    const gl = 0.28 + 0.12 * Math.sin(tick * 0.12);
    ctx.fillStyle = `rgba(253, 224, 71, ${gl.toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(cx - 15, cy + 8, 9, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Apply Real-Time Wave Bob & Gentle Pitch to Hull, Cabin & Sails
  ctx.translate(cx, cy + bobY);
  ctx.rotate(tilt);

  // Anchor chain dipping from bow into water
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-19, -2);
  ctx.lineTo(-17, 6 - bobY * 0.5);
  ctx.stroke();

  // Sleek White & Sapphire-Navy Sailboat Hull + Crimson Waterline (-21..+19)
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(-23, -4); // Sharp clipper bow + bowsprit on West
  ctx.lineTo(18, -4);
  ctx.lineTo(16, 5);
  ctx.lineTo(-15, 5);
  ctx.closePath();
  ctx.fill();

  // Warm Teak Deck Planks
  ctx.fillStyle = '#d97706';
  ctx.fillRect(-17, -4, 33, 3);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(-15, -3.5, 29, 1.5);

  // Crisp White Topsides + Royal Blue Sheer Stripe + Red Waterline
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(-20, -2.5);
  ctx.lineTo(17, -2.5);
  ctx.lineTo(15.5, 3);
  ctx.lineTo(-14.5, 3);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#1d4ed8';
  ctx.fillRect(-16, -1, 32, 2);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(-14, 2.5, 29, 1.5);

  // Cozy Wooden Deckhouse Cabin + Sky-Blue Portholes
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-4, -9, 14, 6);
  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(-3, -8, 12, 4.5);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(-5, -9.5, 16, 2);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(-1, -6.5, 3, 2.5);
  ctx.fillRect(4, -6.5, 3, 2.5);

  // Red & White Maritime Life-Ring mounted on Stern
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(11, -2.5, 4, 4);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(11, -2.5, 2, 2);
  ctx.fillRect(13, -0.5, 2, 2);

  // Cedar Mast, Boom & Billowing Cream-Azure Sails
  ctx.fillStyle = '#451a03';
  ctx.fillRect(-3, -31, 2.5, 27);
  ctx.fillStyle = '#92400e';
  ctx.fillRect(-2.5, -30, 1.5, 25);
  ctx.fillRect(-2, -11, 16, 2); // Main boom

  // Forward Triangular Jib Foresail (West side)
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(-3.5, -28);
  ctx.lineTo(-19, -5);
  ctx.lineTo(-4.5, -6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(-4, -26.5);
  ctx.quadraticCurveTo(-13 - sailBillow * 0.6, -15, -17.8, -5.8);
  ctx.lineTo(-5, -6.5);
  ctx.closePath();
  ctx.fill();

  // Billowing Mainsail with Nautical Sky-Blue Band (East side)
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.moveTo(-0.5, -29);
  ctx.quadraticCurveTo(13 + sailBillow, -19, 13.5, -11);
  ctx.lineTo(-0.5, -11);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fffbeb';
  ctx.beginPath();
  ctx.moveTo(0, -27.5);
  ctx.quadraticCurveTo(12 + sailBillow, -19, 12.5, -11.8);
  ctx.lineTo(0, -11.8);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#0ea5e9';
  ctx.fillRect(0.5, -18, 9.5 + sailBillow * 0.4, 3);

  // Fluttering Sapphire-White Hoenn Wing Masthead Pennant Flag
  const flutter = Math.sin(tick * 0.16) * 1.5;
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.moveTo(-1, -31);
  ctx.lineTo(8, -29.5 + flutter);
  ctx.lineTo(-1, -27.5);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, -30, 4, 1);

  // Warm Glowing Bow Brass Lantern
  ctx.fillStyle = '#fde047';
  ctx.fillRect(-18, -5.5, 3, 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-17.5, -5, 1.5, 1.5);

  ctx.restore();
}

function drawFloatingFishingSkiff(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  tick: number,
  atmosphere: string
): void {
  // Classic HGSS Handcrafted Mahogany Wooden Rowboat / Fishing Skiff floating at (3, 14)!
  const bobY = Math.sin(tick * 0.058 + 2.1) * 1.85;
  const tilt = Math.sin(tick * 0.044 + 1.7) * 0.046;
  const bobberX = cx + 22;
  const bobberY = cy + 6 + Math.sin(tick * 0.11) * 1.7;

  ctx.save();

  // 1. Concentric Water Swell Ripples around Rowboat + Nibble Ripples around Poké Ball Bobber!
  const rPhase = (tick * 0.016 + 0.3) % 1;
  ctx.strokeStyle = `rgba(224, 248, 255, ${((1 - rPhase) * 0.56).toFixed(2)})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 3.5, 16 + rPhase * 9, 5.5 + rPhase * 3.2, 0, 0, Math.PI * 2);
  ctx.stroke();

  const bPhase = (tick * 0.028) % 1;
  ctx.strokeStyle = `rgba(240, 253, 255, ${((1 - bPhase) * 0.7).toFixed(2)})`;
  ctx.beginPath();
  ctx.ellipse(bobberX, cy + 6.5, 2.5 + bPhase * 6, 1.2 + bPhase * 2.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Submerged shadow + white waterline foam
  ctx.fillStyle = 'rgba(7, 34, 66, 0.40)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 4 + bobY * 0.4, 17.5, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(240, 253, 255, 0.68)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 3 + bobY * 0.7, 16.5, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (atmosphere === 'night' || atmosphere === 'sunset') {
    const gl = 0.3 + 0.12 * Math.sin(tick * 0.1 + 1.4);
    ctx.fillStyle = `rgba(251, 191, 36, ${gl.toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(cx - 13, cy + 7, 8.5, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Bobbing Clinker-Built Wooden Rowboat Hull, Thwarts, Oars & Bamboo Fishing Rod
  ctx.save();
  ctx.translate(cx, cy + bobY);
  ctx.rotate(tilt);

  // Back Oar (Port / North side)
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-2, -3);
  ctx.lineTo(-7, -10);
  ctx.stroke();
  ctx.fillStyle = '#d97706';
  ctx.fillRect(-9, -11.5, 4, 2.5);

  // Clinker Mahogany & Cedar Rowboat Hull (-17..+16)
  ctx.fillStyle = '#241106';
  ctx.beginPath();
  ctx.moveTo(-18, -2);
  ctx.quadraticCurveTo(-8, -6.5, 15, -4.5);
  ctx.lineTo(14, 3.5);
  ctx.quadraticCurveTo(-6, 5.5, -15, 2.5);
  ctx.closePath();
  ctx.fill();

  // Interior dark hull well + wooden cross-thwart benches
  ctx.fillStyle = '#5c2d12';
  ctx.beginPath();
  ctx.moveTo(-15.5, -1.5);
  ctx.quadraticCurveTo(-7, -5, 13.5, -3.5);
  ctx.lineTo(12.5, 1.5);
  ctx.quadraticCurveTo(-6, 3, -13.5, 1);
  ctx.closePath();
  ctx.fill();

  // Wooden cross-benches + Wicker Fish Basket & Blue Tackle Box inside Skiff!
  ctx.fillStyle = '#d97706';
  ctx.fillRect(-9, -3.5, 3, 5);
  ctx.fillRect(-1, -3.8, 3, 5.5);
  ctx.fillRect(7, -3.5, 3, 5);

  ctx.fillStyle = '#eab308'; // Wicker fish creel basket
  ctx.fillRect(-5, -2.5, 3.5, 3);
  ctx.fillStyle = '#0284c7'; // Angler tackle box
  ctx.fillRect(3, -2.5, 3.5, 2.8);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(3.5, -2.5, 2.5, 1);

  // Sunlit Exterior Chestnut Planks + Pale Cedar Gunwale Rim
  ctx.fillStyle = '#b45309';
  ctx.fillRect(-13, 0.5, 26, 2.5);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(-14, -0.5, 27, 1.2);

  // Front Oar (Starboard / South side, dipping gently into waves!)
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 1);
  ctx.lineTo(-5, 9.5);
  ctx.stroke();
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(-7.5, 8.5, 4.5, 2.5);

  // Hanging Amber Storm Lantern on Bow Iron Hook
  ctx.fillStyle = '#334155';
  ctx.fillRect(-17, -6, 2, 4);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(-18, -4.5, 3, 3);
  ctx.fillStyle = '#fef9c3';
  ctx.fillRect(-17.5, -4, 1.5, 1.5);

  // Seated Pokémon Angler NPC inside Skiff (Straw Hat, Navy Vest, Holding Rod)
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(-1, -8, 6, 6);
  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, -7, 4, 4);
  ctx.fillStyle = '#fcd2b0';
  ctx.fillRect(0, -12, 4, 4);
  ctx.fillRect(5, -6, 3, 2);
  // Straw fisherman hat
  ctx.fillStyle = '#b45309';
  ctx.fillRect(-1, -14, 7, 2);
  ctx.fillStyle = '#fde047';
  ctx.fillRect(0, -16, 5, 3);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(0, -14, 5, 1);

  // Curved Bamboo Fishing Rod extending from Angler Hands (East)
  ctx.strokeStyle = '#ca8a04';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(7, -5);
  ctx.quadraticCurveTo(15, -12, 22, -7);
  ctx.stroke();
  ctx.restore();

  // 3. Translucent Fishing Line & Classic Red-and-White Poké Ball Bobber on Water!
  const rodTipX = cx + Math.cos(tilt) * 22 - Math.sin(tilt) * -7;
  const rodTipY = cy + bobY + Math.sin(tilt) * 22 + Math.cos(tilt) * -7;
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(rodTipX, rodTipY);
  ctx.lineTo(bobberX, bobberY - 1);
  ctx.stroke();

  // Poké Ball Fishing Float
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(Math.round(bobberX) - 2, Math.round(bobberY) - 2, 5, 5);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(Math.round(bobberX) - 1, Math.round(bobberY) - 1, 3, 1.5);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(Math.round(bobberX) - 1, Math.round(bobberY) + 0.5, 3, 1.5);

  ctx.restore();
}
