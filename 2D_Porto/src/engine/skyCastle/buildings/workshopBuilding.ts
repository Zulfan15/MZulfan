import {
  drawPixelEllipse,
  drawPixelLine,
  pxRect,
} from '../skyCastleArtHelpers';
import {
  drawLancetWindow,
  drawOnionDome,
  drawShingledPitchRoof,
  GOLD_ONION_ROOF,
  PATINA_COPPER_ROOF,
  shadePlaster,
  tryBlitCustomMonumentSprite,
} from './skyCastleBuildingKit';

/**
 * Imperial Aether-Ship Grand Drydock (x: 4..10, y: 40..45).
 * Mechanical Polish Pass:
 *  - Tight riveted foundation shadows + beveled steel hangar threshold (no detached gray shadows or hooks)
 *  - West tiered copper steam pipe stack & cantilevered mechanical gantry crane with hanging pulley & crate
 *  - Brass-framed mullioned workshop windows + backlit cyan blueprint bays on lower flanking turrets
 *  - East geared brass flywheel + steel horizontal drive shaft & diagonal brass struts solidly joined to hub (191, 696)
 *  - Royal Sovereign Dirigible overhead (120, 626) with mooring cables anchored cleanly to turret finial rings
 */
export function drawSkyWorkshop(ctx: CanvasRenderingContext2D) {
  if (tryBlitCustomMonumentSprite(ctx, 'workshop')) return;

  const cx = 120;
  const baseY = 736;
  const hbase = baseY - 10; // 726

  // 1. Tight Foundation & East Turret Drop Shadows (no detached gray block across entrance ramp)
  pxRect(ctx, cx - 55, baseY, 37, 3, 'rgba(15, 23, 42, 0.24)');
  pxRect(ctx, cx + 18, baseY, 37, 3, 'rgba(15, 23, 42, 0.24)');
  pxRect(ctx, cx + 50, hbase - 44, 4, 54, 'rgba(15, 23, 42, 0.22)');

  // 2. Riveted Slate-Iron Drydock Foundation Plinth & Flush Beveled Steel Threshold Plate
  pxRect(ctx, cx - 56, baseY - 11, 112, 11, '#0f172a');
  pxRect(ctx, cx - 55, baseY - 10, 110, 9, '#334155');
  pxRect(ctx, cx - 55, baseY - 10, 110, 2, '#f5c84c');
  pxRect(ctx, cx - 55, baseY - 8, 110, 2, '#64748b');
  for (let rx = cx - 50; rx <= cx + 48; rx += 12) {
    pxRect(ctx, rx, baseY - 5, 2, 2, '#e2e8f0');
  }
  // Clean beveled steel apron lip connecting hangar shutter threshold smoothly into stone-steel launch ramp
  pxRect(ctx, cx - 17, baseY - 5, 34, 5, '#1e293b');
  pxRect(ctx, cx - 16, baseY - 4, 32, 4, '#475569');
  pxRect(ctx, cx - 16, baseY - 4, 32, 1, '#94a3b8');
  pxRect(ctx, cx - 15, baseY - 2, 2, 1, '#f5c84c');
  pxRect(ctx, cx + 13, baseY - 2, 2, 1, '#f5c84c');
  pxRect(ctx, cx - 10, baseY - 4, 2, 4, '#0f172a');
  pxRect(ctx, cx + 8, baseY - 4, 2, 4, '#0f172a');

  // 3. West Tiered Copper Steam Pipes & Mechanical Gantry Crane with Pulley (x: 49..70, inside island x>=48)
  // Riveted iron boiler manifold base hugging west turret (x: 60..70, y: 711..726)
  pxRect(ctx, 60, 711, 10, 15, '#0f172a');
  pxRect(ctx, 61, 712, 8, 13, '#334155');
  pxRect(ctx, 62, 714, 4, 4, '#1e293b');
  pxRect(ctx, 63, 715, 2, 2, '#fef08a'); // brass pressure gauge
  pxRect(ctx, 66, 719, 3, 2, '#d9643a'); // copper shutoff valve
  // Twin stepped vertical copper steam pipes + gilded flange rings + angled exhaust vent at (65, 676)
  pxRect(ctx, 62, 682, 3, 30, '#3b1810');
  pxRect(ctx, 63, 683, 2, 28, '#b44322');
  pxRect(ctx, 63, 683, 1, 28, '#f29d72');
  pxRect(ctx, 66, 677, 4, 35, '#3b1810');
  pxRect(ctx, 67, 678, 2, 33, '#d9643a');
  pxRect(ctx, 67, 678, 1, 33, '#f29d72');
  for (const fy of [689, 701]) {
    pxRect(ctx, 62, fy, 8, 2, '#92400e');
    pxRect(ctx, 62, fy, 8, 1, '#f5c84c');
  }
  pxRect(ctx, 64, 676, 5, 3, '#1e293b');
  pxRect(ctx, 65, 676, 3, 2, '#f5c84c');

  // Mechanical Gantry Crane Mast & Cantilevered Brass-Iron Truss Arm + Pulley Crate (x: 49..63)
  pxRect(ctx, 60, 674, 4, 52, '#1e293b');
  pxRect(ctx, 61, 675, 2, 50, '#7c3f1d');
  pxRect(ctx, 61, 675, 1, 50, '#d97706');
  // Diagonal iron support strut + top angled brass-steel crane boom reaching left to (50, 668)
  drawPixelLine(ctx, 61, 688, 54, 673, '#475569', 2);
  drawPixelLine(ctx, 62, 678, 50, 668, '#1e293b', 3);
  drawPixelLine(ctx, 62, 678, 50, 668, '#f5c84c', 1);
  // Brass pulley sheave wheel at boom tip (51, 670)
  drawPixelEllipse(ctx, 51, 670, 2.5, 2.5, '#1e293b');
  pxRect(ctx, 50, 669, 2, 2, '#f5c84c');
  // Taut hoist cable, brass pulley block & strapped wooden gear crate (x: 49..55, y: 694..701)
  pxRect(ctx, 51, 672, 1, 18, '#cbd5e1');
  pxRect(ctx, 49, 690, 5, 3, '#4a2b06');
  pxRect(ctx, 50, 691, 3, 2, '#f5c84c');
  pxRect(ctx, 51, 693, 1, 2, '#94a3b8');
  pxRect(ctx, 49, 694, 7, 7, '#29150b');
  pxRect(ctx, 50, 695, 5, 5, '#874c2b');
  pxRect(ctx, 50, 695, 5, 1, '#c88a4b');
  pxRect(ctx, 50, 697, 5, 1, '#f5c84c');

  // 4. Central Hangar Building (cx - 40 .. cx + 40) with Flanking Workshop Telemetry Turrets
  const hx = cx - 40;
  const hw = 80;
  pxRect(ctx, hx, hbase - 40, hw, 40, '#1e293b');
  shadePlaster(ctx, hx + 2, hbase - 38, hw - 4, 37, false);
  // Dark slate-iron trim bands & vertical brass ribs
  pxRect(ctx, hx + 2, hbase - 20, hw - 4, 3, '#334155');
  pxRect(ctx, hx + 2, hbase - 20, hw - 4, 1, '#f5c84c');
  pxRect(ctx, hx + 18, hbase - 38, 3, 37, '#475569');
  pxRect(ctx, hx + hw - 21, hbase - 38, 3, 37, '#475569');

  // Twin Flanking 2-Tier Watch-Turrets (Left cx-50..cx-32, Right cx+32..cx+50)
  for (const [tx, isEast] of [[cx - 50, false], [cx + 32, true]] as const) {
    pxRect(ctx, tx, hbase - 48, 18, 48, '#0f172a');
    shadePlaster(ctx, tx + 2, hbase - 46, 14, 45, isEast);
    pxRect(ctx, tx + 2, hbase - 25, 14, 2, '#f5c84c');
    drawLancetWindow(ctx, tx + 9, hbase - 42, 6, 11, '#38bdf8', true);
    // Brass-Framed Mullioned Workshop Window + Backlit Blueprint Bay on Ground Floor (y: 704..721)
    pxRect(ctx, tx + 3, hbase - 22, 12, 17, '#0f172a');
    pxRect(ctx, tx + 4, hbase - 21, 10, 15, '#d49b27');
    pxRect(ctx, tx + 3, hbase - 22, 12, 1, '#f5c84c');
    // Upper glowing amber workshop casement pane with dark cross-mullion
    pxRect(ctx, tx + 5, hbase - 20, 8, 6, '#f59e0b');
    pxRect(ctx, tx + 6, hbase - 19, 6, 4, '#fde047');
    pxRect(ctx, tx + 6, hbase - 19, 2, 2, '#fff9c3');
    pxRect(ctx, tx + 8, hbase - 20, 1, 6, '#3b2016');
    // Horizontal brass transom bar
    pxRect(ctx, tx + 4, hbase - 14, 10, 2, '#4a2b06');
    pxRect(ctx, tx + 5, hbase - 14, 8, 1, '#f5c84c');
    // Lower illuminated cyan blueprint drafting & tiny gear bay
    pxRect(ctx, tx + 5, hbase - 12, 8, 5, '#0c4a6e');
    pxRect(ctx, tx + 6, hbase - 11, 5, 1, '#38bdf8');
    pxRect(ctx, tx + 6, hbase - 9, 3, 1, '#bae6fd');
    pxRect(ctx, tx + 11, hbase - 10, 2, 2, '#f5c84c');
    // Projecting turret window sill
    pxRect(ctx, tx + 2, hbase - 5, 14, 2, '#334155');
    pxRect(ctx, tx + 3, hbase - 5, 12, 1, '#f5c84c');
    // Steep Patina-Copper Turret Cap + Brass Finial Anchor Collar (at tx+8..tx+10, y=662)
    drawShingledPitchRoof(ctx, tx - 2, hbase - 46, 22, 14, 0.34, PATINA_COPPER_ROOF, true);
    pxRect(ctx, tx + 8, hbase - 64, 2, 4, '#f5c84c');
    pxRect(ctx, tx + 7, hbase - 65, 4, 2, '#4a2b06');
    pxRect(ctx, tx + 8, hbase - 64, 2, 2, '#fef08a');
  }

  // 5. Vaulted Ribbed Patina-Copper Hangar Barrel Roof + Clerestory Skylight
  const rx = cx - 34;
  const rw = 68;
  const rbase = hbase - 38;
  drawShingledPitchRoof(ctx, rx, rbase, rw, 22, 0.22, PATINA_COPPER_ROOF, true);
  // Central Cyan Clerestory Skylight Ridge Monitor
  pxRect(ctx, cx - 20, rbase - 28, 40, 8, '#0f172a');
  pxRect(ctx, cx - 19, rbase - 27, 38, 6, '#1e293b');
  for (let kx = cx - 16; kx <= cx + 12; kx += 6) {
    pxRect(ctx, kx, rbase - 26, 4, 4, '#38bdf8');
    pxRect(ctx, kx + 1, rbase - 25, 2, 2, '#e0f2fe');
  }
  drawOnionDome(ctx, cx, rbase - 28, 8, 9, GOLD_ONION_ROOF);

  // 6. Grand Arched Drydock Hangar Bay revealing Docked Royal Sky-Frigate Prow
  pxRect(ctx, cx - 18, hbase - 33, 36, 33, '#0f172a');
  pxRect(ctx, cx - 17, hbase - 32, 34, 32, '#f5c84c');
  pxRect(ctx, cx - 15, hbase - 30, 30, 30, '#090d16');
  // Steel roller-shutter header + warm interior crane lights
  for (let sy = hbase - 29; sy <= hbase - 24; sy += 2) {
    pxRect(ctx, cx - 14, sy, 28, 1, '#334155');
  }
  pxRect(ctx, cx - 12, hbase - 21, 24, 21, '#1e1b2e');
  // Sky-Frigate brass-hull prow peeking forward from inside hangar bay
  pxRect(ctx, cx - 8, hbase - 17, 16, 15, '#7c2d12');
  pxRect(ctx, cx - 6, hbase - 19, 12, 16, '#b45309');
  pxRect(ctx, cx - 4, hbase - 20, 8, 15, '#f5c84c');
  pxRect(ctx, cx - 2, hbase - 16, 4, 6, '#38bdf8');
  pxRect(ctx, cx - 10, hbase - 8, 20, 3, '#451a03');
  pxRect(ctx, cx - 1, hbase - 20, 2, 19, '#fffbeb');

  // 7. East Solid-Mounted Geared Propulsion Flywheel, Iron Drive Shaft & Brass Struts (propX=191, propY=696)
  const propX = 191;
  const propY = 696;
  // Upper & lower diagonal brass support struts anchored behind gear hub (171 -> 185)
  drawPixelLine(ctx, 171, propY - 8, 185, propY - 2, '#4a2b06', 2);
  drawPixelLine(ctx, 171, propY - 8, 185, propY - 2, '#f5c84c', 1);
  drawPixelLine(ctx, 171, propY + 8, 185, propY + 2, '#4a2b06', 2);
  drawPixelLine(ctx, 171, propY + 8, 185, propY + 2, '#d49b27', 1);
  // Bolted iron mounting bracket anchored directly into east turret wall (169..173)
  pxRect(ctx, 169, propY - 9, 4, 18, '#0f172a');
  pxRect(ctx, 170, propY - 8, 3, 16, '#334155');
  pxRect(ctx, 170, propY - 7, 2, 2, '#f5c84c');
  pxRect(ctx, 170, propY + 5, 2, 2, '#f5c84c');
  // Crisp toothed brass flywheel cog centered at (176, 696)
  for (const [gx, gy] of [
    [176, propY - 8], [176, propY + 7], [183, propY],
    [171, propY - 6], [181, propY - 6], [171, propY + 5], [181, propY + 5],
  ] as const) {
    pxRect(ctx, gx - 1, gy - 1, 2, 2, '#4a2b06');
    pxRect(ctx, gx, gy, 1, 1, '#f5c84c');
  }
  drawPixelEllipse(ctx, 176, propY, 6, 6, '#3b2514');
  drawPixelEllipse(ctx, 176, propY, 5, 5, '#b45309');
  drawPixelEllipse(ctx, 176, propY, 3, 3, '#f5c84c');
  // Clean continuous horizontal iron drive shaft layered cleanly on top -> (191, 696)
  pxRect(ctx, 171, propY - 2, propX - 170, 4, '#0f172a');
  pxRect(ctx, 171, propY - 1, propX - 171, 2, '#e2e8f0');
  // Brass pillow-block bearing collar & axle socket ring at propX=191 (blades drawn spinning in skyCastleLiveFx)
  pxRect(ctx, 183, propY - 4, 4, 8, '#3b2514');
  pxRect(ctx, 184, propY - 3, 2, 6, '#f5c84c');
  pxRect(ctx, propX - 2, propY - 3, 5, 6, '#3b2514');
  pxRect(ctx, propX - 1, propY - 2, 3, 4, '#b45309');

  // 8. Royal Sovereign Moored Dirigible Overhead (cx=120, envY=626) + Grounded Turret Mooring Cables
  const envY = 626;
  // Crisp taut steel mooring cables anchored from gold belly lugs directly onto left (79,662) & right (161,662) turret finials
  drawPixelLine(ctx, 86, 637, 79, 662, '#334155', 1);
  drawPixelLine(ctx, 154, 637, 161, 662, '#334155', 1);
  pxRect(ctx, 85, 636, 3, 2, '#f5c84c');
  pxRect(ctx, 153, 636, 3, 2, '#f5c84c');
  pxRect(ctx, 82, 649, 2, 2, '#cbd5e1');
  pxRect(ctx, 157, 649, 2, 2, '#cbd5e1');
  // Gondola suspension rigging linking cabin tightly into dirigible belly
  drawPixelLine(ctx, 104, 644, 100, 638, '#334155', 1);
  drawPixelLine(ctx, 136, 644, 140, 638, '#334155', 1);

  // Royal sapphire & gold-ribbed gas envelope (pixel-stepped ellipse)
  drawPixelEllipse(ctx, cx, envY, 50, 17, '#0f172a');
  drawPixelEllipse(ctx, cx, envY, 48, 15, '#1e3a8a');
  drawPixelEllipse(ctx, cx, envY - 2, 46, 12, '#2563eb');
  drawPixelEllipse(ctx, cx - 4, envY - 6, 36, 6, '#60a5fa');
  drawPixelEllipse(ctx, cx - 6, envY - 8, 22, 3, '#dbeafe');
  // Gold structural bands & crimson royal belly stripe
  pxRect(ctx, cx - 46, envY + 2, 92, 4, '#991b1b');
  pxRect(ctx, cx - 47, envY + 2, 94, 1, '#f5c84c');
  for (const bx of [cx - 28, cx - 10, cx + 10, cx + 28]) {
    pxRect(ctx, bx, envY - 14, 2, 28, 'rgba(245, 200, 76, 0.85)');
  }
  // Tapered crimson-gold royal tail fins & glowing cyan bow nose-cone
  for (let row = 0; row < 10; row++) {
    const fw = Math.max(4, 12 - row);
    const fx = cx + 40 + Math.floor(row * 0.5);
    pxRect(ctx, fx, envY - 4 - row, fw, 1, '#991b1b');
    pxRect(ctx, fx + 1, envY - 4 - row, Math.max(2, fw - 2), 1, '#dc2626');
    pxRect(ctx, fx, envY + 4 + row, fw, 1, '#7f1d1d');
    pxRect(ctx, fx + 1, envY + 4 + row, Math.max(2, fw - 2), 1, '#b91c1c');
  }
  pxRect(ctx, cx + 45, envY - 14, 7, 1, '#f5c84c');
  pxRect(ctx, cx + 45, envY + 13, 7, 1, '#f5c84c');
  pxRect(ctx, cx + 49, envY - 1, 8, 2, '#f5c84c');
  pxRect(ctx, cx - 51, envY - 3, 5, 6, '#22d3ee');
  pxRect(ctx, cx - 52, envY - 2, 3, 4, '#e0f2fe');
  // Suspended 3-Porthole Mahogany-Brass Passenger Gondola
  pxRect(ctx, cx - 18, envY + 18, 36, 10, '#291a10');
  pxRect(ctx, cx - 17, envY + 19, 34, 8, '#7c3f1d');
  pxRect(ctx, cx - 17, envY + 19, 34, 2, '#f5c84c');
  for (const gx of [cx - 11, cx - 2, cx + 7]) {
    pxRect(ctx, gx, envY + 22, 4, 3, '#fbbf24');
    pxRect(ctx, gx + 1, envY + 22, 2, 2, '#fef08a');
  }
}
