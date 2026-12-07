import type { TownEngine } from '../TownEngine';
import type { Lamp } from '../types';
import { TILE_SIZE } from '../sprites';
import { townConfig } from '../townConfig';

export function initParticlesHelper(engine: TownEngine): void {
    const totalW = engine.map.w * TILE_SIZE;
    const totalH = engine.map.h * TILE_SIZE;
    engine.particles = [];
    engine.fireflies = [];

    // Weather Particles
    if (engine.weather === 'petals') {
      // 45 Sakura petals & gentle leaves
      for (let i = 0; i < 45; i++) {
        const isPetal = Math.random() < 0.65;
        engine.particles.push({
          x: Math.random() * totalW,
          y: Math.random() * totalH,
          vx: 0.35 + Math.random() * 0.45,
          vy: 0.25 + Math.random() * 0.35,
          size: isPetal ? (Math.random() > 0.5 ? 2.5 : 2) : 2,
          alpha: 0.4 + Math.random() * 0.45,
          color: isPetal ? (Math.random() > 0.5 ? '#ffb7c5' : '#ffccd5') : '#a8e063',
          type: isPetal ? 'petal' : 'leaf',
          sway: Math.random() * Math.PI * 2,
          swaySpeed: 0.02 + Math.random() * 0.03,
        });
      }
    } else if (engine.weather === 'rain') {
      // 65 Lo-Fi Raindrops
      for (let i = 0; i < 65; i++) {
        engine.particles.push({
          x: Math.random() * totalW,
          y: Math.random() * totalH,
          vx: -1.4 - Math.random() * 0.8,
          vy: 8.5 + Math.random() * 3.5,
          size: 1,
          len: 7 + Math.random() * 6,
          alpha: 0.35 + Math.random() * 0.45,
          color: 'rgba(180, 220, 255, 0.75)',
          type: 'raindrop',
        });
      }
    } else if (engine.weather === 'stars') {
      // 45 Twinkling Stars
      const starColors = ['#fff9db', '#d0ebff', '#eebefa', '#ffec99'];
      for (let i = 0; i < 45; i++) {
        engine.particles.push({
          x: Math.random() * totalW,
          y: Math.random() * totalH,
          vx: (Math.random() - 0.5) * 0.15,
          vy: -0.15 - Math.random() * 0.2,
          size: Math.random() > 0.6 ? 2.5 : 1.5,
          alpha: 0.3 + Math.random() * 0.5,
          color: starColors[Math.floor(Math.random() * starColors.length)],
          type: 'star',
          sway: Math.random() * Math.PI * 2,
          swaySpeed: 0.04 + Math.random() * 0.04,
        });
      }
    }

    // Night Time Fireflies (Kunang-Kunang): 64 clustered near scenic groves & lagoons + free roamers
    if (engine.townAtmosphere === 'night') {
      const fireflyPalette = ['#eaff7b', '#fef08a', '#bef264'];
      const clusterCenters = [
        { cx: 54.5, cy: 39.5, spread: 4.2 }, // Berry Garden
        { cx: 41.0, cy: 35.0, spread: 5.0 }, // Central Park Lagoon
        { cx: 80.5, cy: 60.0, spread: 6.5 }, // Mirror Lake & Sakura Island
        { cx: 12.0, cy: 72.0, spread: 4.5 }, // Newmoon Crescent Lagoon
        { cx: 68.0, cy: 92.0, spread: 4.5 }, // Sacred Ilex Shrine
        { cx: 11.0, cy: 94.0, spread: 4.5 }, // Starlight Glade
        { cx: 56.0, cy: 60.0, spread: 4.5 }, // Floaroma Meadow
      ];
      const count = 64;
      const clusterCount = engine.currentScene === 'town' ? 44 : 0;

      for (let i = 0; i < count; i++) {
        let fx = Math.random() * totalW;
        let fy = Math.random() * totalH;
        if (i < clusterCount) {
          const zone = clusterCenters[i % clusterCenters.length];
          const spreadPx = zone.spread * TILE_SIZE;
          fx = Math.max(8, Math.min(totalW - 8, zone.cx * TILE_SIZE + (Math.random() - 0.5) * 2 * spreadPx));
          fy = Math.max(8, Math.min(totalH - 8, zone.cy * TILE_SIZE + (Math.random() - 0.5) * 2 * spreadPx));
        }
        engine.fireflies.push({
          x: fx,
          y: fy,
          vx: (Math.random() - 0.5) * 0.28,
          vy: (Math.random() - 0.5) * 0.28,
          size: 2,
          alpha: 0.48 + Math.random() * 0.44,
          color: fireflyPalette[i % fireflyPalette.length],
          type: 'firefly',
          sway: Math.random() * Math.PI * 2,
          swaySpeed: 0.032 + Math.random() * 0.045,
        });
      }
    }
  }

export function getActiveLampsHelper(engine: TownEngine): Lamp[] {
    const isDay = engine.townAtmosphere === 'day';
    const allBuildings = townConfig.getBuildings(true);
    if (allBuildings.length > 0) {
      const lamps: Lamp[] = [];
      const buildings = townConfig.getBuildings();
      for (const b of buildings) {
        if (b.hidden) continue;
        if (b.kind === 'lamp') {
          if (isDay) continue;
          if (b.subType === 'stone_lantern') {
            lamps.push({ x: b.x, y: b.y, radius: 44, color: 'amber' });
          } else if (b.subType === 'lamp_cyber') {
            lamps.push({ x: b.x, y: b.y, radius: 52, color: 'cyan' });
          } else {
            lamps.push({ x: b.x, y: b.y, radius: 48, color: 'warm' });
          }
        } else if (b.kind === 'object') {
          if (b.subType === 'campfire' || b.id === 'campfire') {
            lamps.push({
              x: b.x + 0.3,
              y: b.y + 0.3,
              radius: isDay ? 16 : 48,
              color: 'amber',
            });
            continue;
          }
          if (isDay) continue;
          if (b.subType === 'holo_projector' || b.id.startsWith('holo_projector')) {
            lamps.push({ x: b.x, y: b.y, radius: 40, color: 'cyan' });
          } else if (b.subType === 'pokestop' || b.id.startsWith('pokestop')) {
            lamps.push({ x: b.x, y: b.y, radius: 42, color: 'cyan' });
          } else if (b.subType === 'server_rack' || b.id.startsWith('server_rack')) {
            lamps.push({ x: b.x, y: b.y, radius: 34, color: 'cyan' });
          } else if (b.subType === 'pc_terminal' || b.id.startsWith('pc_terminal')) {
            lamps.push({ x: b.x, y: b.y, radius: 36, color: 'cyan' });
          } else if (b.subType === 'egg_incubator' || b.id.startsWith('egg_incubator')) {
            lamps.push({ x: b.x, y: b.y, radius: 36, color: 'gold' });
          } else if (b.subType === 'jukebox' || b.id.startsWith('jukebox')) {
            lamps.push({ x: b.x, y: b.y, radius: 40, color: 'magenta' });
          } else if (b.subType === 'ancient_pillar' || b.id.startsWith('ancient_pillar')) {
            lamps.push({ x: b.x + 0.5, y: b.y + 1, radius: 42, color: 'gold' });
          } else if (b.subType === 'volcanic_vent' || b.id.startsWith('volcanic_vent')) {
            lamps.push({ x: b.x + 0.5, y: b.y + 0.5, radius: 44, color: 'amber' });
          } else if (b.subType === 'alloy_beacon' || b.id.startsWith('alloy_beacon')) {
            lamps.push({ x: b.x + 0.5, y: b.y + 0.5, radius: 44, color: 'cyan' });
          } else if (b.subType === 'frost_shrine' || b.id.startsWith('frost_shrine')) {
            lamps.push({ x: b.x + 1, y: b.y + 1, radius: 48, color: 'cyan' });
          } else if (b.subType === 'mushroom_patch' || b.id.startsWith('mushroom_patch')) {
            lamps.push({ x: b.x + 0.5, y: b.y + 0.5, radius: 34, color: 'cyan' });
          } else if (b.subType === 'crystal_cluster' || b.id.startsWith('crystal_cluster')) {
            lamps.push({ x: b.x + 0.5, y: b.y + 0.5, radius: 40, color: 'cyan' });
          } else if (b.subType === 'natural_spring' || b.id.startsWith('natural_spring')) {
            lamps.push({ x: b.x + 1, y: b.y + 1, radius: 38, color: 'cyan' });
          }
        } else if (b.kind === 'tree' && !isDay) {
          if (b.subType === 'tree_golden' || b.id.startsWith('tree_golden')) {
            lamps.push({ x: b.x + 1, y: b.y + 1, radius: 46, color: 'gold' });
          }
        }
      }
      if (isDay) return lamps;
      if (
        engine.currentScene === 'digimon' ||
        engine.currentScene === 'kingdom' ||
        engine.currentScene === 'harbour' ||
        engine.currentScene === 'sky-castle' ||
        engine.currentScene === 'dark-castle' ||
        engine.currentScene === 'town'
      ) {
        return [...engine.map.lamps, ...lamps];
      }
      return lamps;
    }
    return isDay ? [] : engine.map.lamps;
  }

export function renderPortalPulseOverlayHelper(engine: TownEngine, ctx: CanvasRenderingContext2D, startTileX: number, startTileY: number): void {
    const cx = (startTileX + 1.5) * TILE_SIZE;
    const cy = (startTileY + 1) * TILE_SIZE;
    const phase = (engine.tick * 0.045) % 1;
    const wave = 0.5 + 0.5 * Math.sin(engine.tick * 0.08);

    ctx.save();
    // Pulsing expanding cyan energy wave
    ctx.strokeStyle = `rgba(0, 240, 255, ${(1 - phase) * 0.65})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 8 + phase * 12, 5 + phase * 8, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Soft golden core shimmer
    ctx.fillStyle = `rgba(251, 191, 36, ${0.18 + wave * 0.22})`;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 7, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pylon beacon pulse
    const px = startTileX * TILE_SIZE;
    const py = startTileY * TILE_SIZE;
    ctx.fillStyle = `rgba(103, 232, 249, ${0.35 + wave * 0.55})`;
    ctx.fillRect(px - 2, py + 4, 4, 2);
    ctx.fillRect(px + 46, py + 4, 4, 2);
    ctx.restore();
  }

function drawPixelLitWindow(
  ctx: CanvasRenderingContext2D,
  wx: number,
  wy: number,
  ww: number,
  wh: number,
  warmRim = 'rgba(245, 158, 11, 0.85)',
  glassCol = 'rgba(254, 240, 138, 0.92)'
): void {
  ctx.fillStyle = warmRim;
  ctx.fillRect(wx, wy, ww, wh);
  if (ww > 2 && wh > 2) {
    ctx.fillStyle = glassCol;
    ctx.fillRect(wx + 1, wy + 1, ww - 2, wh - 2);
  }
  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(wx + 2, wy + 2, Math.max(1, Math.min(3, ww - 3)), 2);
}

function drawDoorLightSpill(ctx: CanvasRenderingContext2D, cx: number, cy: number, width = 18): void {
  ctx.fillStyle = 'rgba(255, 226, 130, 0.16)';
  ctx.beginPath();
  ctx.ellipse(cx, cy, width * 0.65, 6, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function renderNightBuildingWindowsHelper(ctx: CanvasRenderingContext2D, tick = 0): void {
    const buildings = townConfig.getBuildings();
    ctx.save();
    for (const b of buildings) {
      if (b.hidden) continue;
      const bx = b.x * TILE_SIZE;
      const by = b.y * TILE_SIZE;
      const bw = b.w * TILE_SIZE;
      const bh = b.h * TILE_SIZE;

      // Render crisp Pokémon Gen 4/5 pixel-art glowing windows & door light spills
      const bType = b.subType || b.id;
      if (bType === 'home') {
        drawPixelLitWindow(ctx, bx + 17, by + 78, 20, 14);
        drawPixelLitWindow(ctx, bx + bw - 41, by + 78, 20, 14);
        drawPixelLitWindow(ctx, bx + 29, by + 27, 12, 9);
        drawPixelLitWindow(ctx, bx + bw - 41, by + 27, 12, 9);
        drawDoorLightSpill(ctx, (b.doorX ?? b.x + 4) * TILE_SIZE + 8, (b.doorY ?? b.y + 6) * TILE_SIZE + 12, 22);
      } else if (bType === 'house' || bType === 'villa') {
        drawPixelLitWindow(ctx, bx + 12, by + 50, 12, 11);
        drawPixelLitWindow(ctx, bx + 65, by + 50, 14, 11);
        drawPixelLitWindow(ctx, bx + 43, by + 23, 10, 7);
        drawDoorLightSpill(ctx, (b.doorX ?? b.x + 2) * TILE_SIZE + 8, (b.doorY ?? b.y + 4) * TILE_SIZE + 12, 18);
      } else if (bType === 'dev') {
        drawPixelLitWindow(ctx, bx + 12, by + 82, 11, 14);
        drawPixelLitWindow(ctx, bx + 31, by + 82, 11, 14);
        drawPixelLitWindow(ctx, bx + bw - 42, by + 82, 11, 14);
        drawPixelLitWindow(ctx, bx + bw - 23, by + 82, 11, 14);
        drawPixelLitWindow(ctx, bx + 54, by + 75, 11, 16);
        drawPixelLitWindow(ctx, bx + bw - 65, by + 75, 11, 16);
        drawDoorLightSpill(ctx, (b.doorX ?? b.x + 6) * TILE_SIZE + 8, (b.doorY ?? b.y + 11) * TILE_SIZE + 12, 26);
      } else if (bType === 'lab') {
        drawPixelLitWindow(ctx, bx + 10, by + 58, 22, 16);
        drawPixelLitWindow(ctx, bx + bw - 32, by + 58, 22, 16);
        drawDoorLightSpill(ctx, (b.doorX ?? b.x + 3) * TILE_SIZE + 8, (b.doorY ?? b.y + 5) * TILE_SIZE + 12, 20);
      } else if (bType === 'annex') {
        const midX = bx + bw / 2;
        const drumTop = by + 34;
        // Observatory dome telescope aperture slit + arched Rotunda door glass
        drawPixelLitWindow(ctx, midX - 2, drumTop - 16, 4, 12, 'rgba(56, 189, 248, 0.85)', 'rgba(224, 242, 254, 0.92)');
        drawPixelLitWindow(ctx, bx + 18, by + bh - 23, 12, 11);
        drawDoorLightSpill(ctx, bx + 24, by + bh + 2, 18);
      } else if (bType === 'reception') {
        drawPixelLitWindow(ctx, bx + 11, by + 61, 20, 16);
        drawPixelLitWindow(ctx, bx + bw - 31, by + 61, 20, 16);
        // Poké Center illuminated roof skylight strip
        drawPixelLitWindow(ctx, bx + 27, by + 14, bw - 54, 4, 'rgba(56, 189, 248, 0.78)', 'rgba(224, 242, 254, 0.88)');
        drawDoorLightSpill(ctx, bx + bw / 2, by + bh + 2, 26);
      } else if (bType === 'shop' || bType === 'mart') {
        drawPixelLitWindow(ctx, bx + 9, by + 62, 32, 22, 'rgba(56, 189, 248, 0.8)', 'rgba(224, 242, 254, 0.88)');
        drawDoorLightSpill(ctx, bx + 58, by + bh + 2, 22);
      } else if (bType === 'arcade') {
        drawPixelLitWindow(ctx, bx + 14, by + 71, 24, 20, 'rgba(192, 132, 252, 0.86)', 'rgba(245, 208, 254, 0.9)');
        drawPixelLitWindow(ctx, bx + bw - 38, by + 71, 24, 20, 'rgba(192, 132, 252, 0.86)', 'rgba(245, 208, 254, 0.9)');
        drawDoorLightSpill(ctx, bx + bw / 2, by + bh + 2, 24);
      } else if (bType === 'tower' || bType === 'office') {
        for (const fy of [by + 47, by + 65, by + 83]) {
          drawPixelLitWindow(ctx, bx + 10, fy, 17, 9, 'rgba(56, 189, 248, 0.82)', 'rgba(224, 242, 254, 0.9)');
          drawPixelLitWindow(ctx, bx + 39, fy, 18, 9, 'rgba(56, 189, 248, 0.82)', 'rgba(224, 242, 254, 0.9)');
          drawPixelLitWindow(ctx, bx + 69, fy, 17, 9, 'rgba(56, 189, 248, 0.82)', 'rgba(224, 242, 254, 0.9)');
        }
        drawDoorLightSpill(ctx, bx + bw / 2, by + bh + 2, 22);
      } else if (bType === 'kiosk') {
        // Poké Café counter interior glow + 4 warm hanging awning bulbs
        ctx.fillStyle = 'rgba(251, 191, 36, 0.34)';
        ctx.fillRect(bx + 4, by + 20, 64, 11);
        for (let i = 0; i < 4; i++) {
          const bulbX = bx + 6 + i * 18;
          ctx.fillStyle = i % 2 === 0 ? '#fef08a' : '#fde68a';
          ctx.fillRect(bulbX, by + 18, 3, 3);
        }
        drawDoorLightSpill(ctx, bx + 36, by + 48, 24);
      } else if (bType === 'garden') {
        // 4 Warm corner garden lanterns around the Berry Garden walkway
        for (const [lx, ly] of [
          [bx + 6, by + 14],
          [bx + bw - 9, by + 14],
          [bx + 6, by + bh - 17],
          [bx + bw - 9, by + bh - 17],
        ]) {
          ctx.fillStyle = '#fef08a';
          ctx.fillRect(lx, ly, 3, 3);
          ctx.fillStyle = 'rgba(253, 224, 71, 0.22)';
          ctx.beginPath();
          ctx.arc(lx + 1.5, ly + 1.5, 9, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (bType === 'contest') {
        // Contest Hall front dome bulbs & twin stage spotlights
        const midX = bx + bw / 2;
        for (let i = 0; i < 5; i++) {
          const pulse = 0.65 + 0.35 * Math.sin(tick * 0.1 + i * 1.1);
          ctx.fillStyle = `rgba(254, 240, 138, ${pulse.toFixed(2)})`;
          ctx.fillRect(bx + 14 + i * 20, by + 14, 3, 3);
        }
        ctx.fillStyle = 'rgba(253, 224, 71, 0.22)';
        ctx.beginPath();
        ctx.ellipse(midX, by + 52, 24, 10, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (bType === 'arena') {
        // 4 Battle Colosseum bastion floodlight lamp heads + center stadium ambience
        for (const [fx, fy] of [
          [bx + 6, by - 7],
          [bx + bw - 12, by - 7],
          [bx + 6, by + bh - 25],
          [bx + bw - 12, by + bh - 25],
        ]) {
          ctx.fillStyle = '#fef9c3';
          ctx.fillRect(fx, fy, 6, 3);
          ctx.fillStyle = 'rgba(254, 240, 138, 0.24)';
          ctx.beginPath();
          ctx.arc(fx + 3, fy + 2, 12, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Contact Patio warm bistro string-light bulbs at (60..68, 48..55)
    for (let i = 0; i < 6; i++) {
      const lx = (60.6 + i * 1.45) * TILE_SIZE;
      const ly = (48.8 + Math.sin(i * 0.9) * 0.4) * TILE_SIZE;
      const pulse = 0.72 + 0.28 * Math.sin(tick * 0.08 + i * 1.3);
      ctx.fillStyle = `rgba(254, 240, 138, ${pulse.toFixed(2)})`;
      ctx.fillRect(Math.round(lx), Math.round(ly), 2, 2);
    }

    // Shining Glitter Lighthouse brass Fresnel chamber (27.5, 28.25) & doorway lantern spill (27, 32)
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(Math.round(27.5 * TILE_SIZE - 3), Math.round(28.25 * TILE_SIZE - 3), 6, 6);
    drawDoorLightSpill(ctx, 27.5 * TILE_SIZE, 33 * TILE_SIZE, 20);

    ctx.restore();
  }

export function renderWeatherParticlesHelper(engine: TownEngine, ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (const p of engine.particles) {
      if (p.type === 'petal') {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        const px = Math.floor(p.x);
        const py = Math.floor(p.y);
        ctx.fillRect(px, py, p.size, p.size);
        ctx.fillRect(px + 1, py + 1, Math.max(1, p.size - 0.5), Math.max(1, p.size - 0.5));
      } else if (p.type === 'leaf') {
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
      } else if (p.type === 'raindrop') {
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x + (p.vx * (p.len || 8)) / 10, p.y + (p.vy * (p.len || 8)) / 10);
        ctx.stroke();
      } else if (p.type === 'ripple') {
        ctx.strokeStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y, p.size * 1.5, p.size * 0.7, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.type === 'star') {
        const pulse = 0.3 + 0.7 * Math.abs(Math.sin(engine.tick * (p.swaySpeed || 0.04) + (p.sway || 0)));
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha * pulse;
        const px = Math.floor(p.x);
        const py = Math.floor(p.y);
        ctx.fillRect(px, py, p.size, p.size);
        // Twinkling sparkle cross
        ctx.fillRect(px - 1, py, 1, 1);
        ctx.fillRect(px + p.size, py, 1, 1);
        ctx.fillRect(px, py - 1, 1, 1);
        ctx.fillRect(px, py + p.size, 1, 1);
      } else if (p.type === 'meteor') {
        ctx.save();
        ctx.globalAlpha = p.alpha;
        const grad = ctx.createLinearGradient(p.x, p.y, p.x - p.vx * 3.8, p.y - p.vy * 3.8);
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.35, '#fef08a');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 3.8, p.y - p.vy * 3.8);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 2, 2);
        ctx.restore();
      }
    }

    // Crisp pixel-art Fireflies at night (no expensive shadowBlur)
    if (engine.townAtmosphere === 'night') {
      for (const f of engine.fireflies) {
        const pulse = 0.25 + 0.75 * Math.abs(Math.sin(engine.tick * (f.swaySpeed || 0.03) + (f.sway || 0)));
        const fx = Math.round(f.x);
        const fy = Math.round(f.y);
        ctx.globalAlpha = f.alpha * pulse * 0.26;
        ctx.fillStyle = f.color;
        ctx.beginPath();
        ctx.arc(fx, fy, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalAlpha = f.alpha * pulse;
        ctx.fillStyle = '#fffbeb';
        ctx.fillRect(fx - 1, fy - 1, 2, 2);
      }
    }
    ctx.restore();
  }
