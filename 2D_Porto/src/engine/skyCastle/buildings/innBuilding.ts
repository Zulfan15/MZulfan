import { pxRect } from '../skyCastleArtHelpers';
import {
  drawLancetWindow,
  drawShingledPitchRoof,
  shadePlaster,
  TERRACOTTA_ROOF,
  tryBlitCustomMonumentSprite,
} from './skyCastleBuildingKit';

/**
 * Grand Cloudhaven Alpine-Sky Chateau (x: 14..21, y: 49..55).
 * Upgrades Cloudhaven Inn into a multi-tiered royal sky chalet:
 *  - Tight foundation & turret drop shadows (no detached gray boxes over stairs/deck)
 *  - Honey-limestone undercroft plinth, hearth window & framed golden-mug signboard
 *  - Rich 2nd-floor half-timbered facade with amber casement windows, flower boxes & Juliet balcony
 *  - Brick-coursed stone chimney (314, 752) + steep mossy-terracotta pitched roof & 3 golden dormers
 *  - 3-tier east banquet turret (turCx=332) with wood gallery & gold-ribbed spire
 *  - Grounded left-side Inn menu board with glowing lantern, ale barrels & terracotta flower pots
 */
export function drawCloudhavenInn(ctx: CanvasRenderingContext2D) {
  if (tryBlitCustomMonumentSprite(ctx, 'inn')) return;

  const cx = 288;
  const baseY = 896;
  const mx = cx - 62; // 226
  const mw = 86;      // 226..312
  const mh = 56;
  const my = baseY - 10 - mh; // 830
  const turCx = 332;
  const tBase = baseY - 10; // 886

  // 1. Tight foundation & turret drop shadows (hugging plinth base & turret right flank cleanly)
  pxRect(ctx, cx - 63, baseY, 45, 3, 'rgba(15, 23, 42, 0.24)');
  pxRect(ctx, cx + 18, baseY, 45, 3, 'rgba(15, 23, 42, 0.24)');
  pxRect(ctx, turCx + 16, tBase - 40, 5, 51, 'rgba(15, 23, 42, 0.24)');
  pxRect(ctx, turCx + 13, tBase - 68, 4, 20, 'rgba(15, 23, 42, 0.20)');

  // 2. Honey-Limestone Undercroft Plinth (spans full x: 224..352)
  pxRect(ctx, cx - 64, baseY - 11, 128, 11, '#3b2514');
  pxRect(ctx, cx - 63, baseY - 10, 126, 9, '#a68b67');
  pxRect(ctx, cx - 63, baseY - 10, 126, 2, '#f5c84c');
  pxRect(ctx, cx - 63, baseY - 8, 126, 2, '#dfcca8');
  for (let vx = cx - 54; vx <= cx + 50; vx += 14) {
    pxRect(ctx, vx, baseY - 5, 6, 4, '#6b5338');
  }

  // 3. Chateau Main Hall Wings (x: 226..312)
  pxRect(ctx, mx, my, mw, mh, '#3b2016');
  // Ground-floor warm dressed limestone, upper 2 levels cream alpine half-timber
  pxRect(ctx, mx + 2, baseY - 36, mw - 4, 26, '#c2aa84');
  shadePlaster(ctx, mx + 2, my + 2, mw - 4, 28, false);
  // Rich half-timber beams & crisp eave shadow beneath 3rd-level oak gallery
  pxRect(ctx, mx + 2, my + 2, mw - 4, 2, 'rgba(36, 20, 9, 0.30)');
  pxRect(ctx, mx + 2, baseY - 37, mw - 4, 3, '#5c3317');
  pxRect(ctx, mx + 2, baseY - 37, mw - 4, 1, '#f5c84c');
  for (const bx of [mx + 2, mx + 22, mx + 42, mx + mw - 5]) {
    pxRect(ctx, bx, my + 2, 3, mh - 3, '#4a2912');
  }
  // Short anchored 45-degree corner braces inside Bay 1 & Bay 2 (neatly joined to posts & top beam)
  for (let i = 0; i < 4; i++) {
    pxRect(ctx, mx + 5 + i, my + 7 - i, 2, 2, '#6b3e1e');
    pxRect(ctx, mx + 21 - i, my + 7 - i, 2, 2, '#6b3e1e');
    pxRect(ctx, mx + 25 + i, my + 7 - i, 2, 2, '#6b3e1e');
    pxRect(ctx, mx + 41 - i, my + 7 - i, 2, 2, '#6b3e1e');
  }

  // Two Warm Amber-Lit Mullioned 2nd-Floor Casement Windows + Flower Boxes (Bay 1 cx=239, Bay 2 cx=259)
  for (const [wCx, flowerCols] of [
    [239, ['#f43f5e', '#fef08a', '#f472b6']],
    [259, ['#fb923c', '#fef08a', '#f43f5e']],
  ] as const) {
    // Timber window architrave & gilded header
    pxRect(ctx, wCx - 5, 836, 11, 12, '#3b2016');
    pxRect(ctx, wCx - 5, 835, 11, 1, '#f5c84c');
    // Glowing amber glass panes
    pxRect(ctx, wCx - 4, 837, 9, 10, '#f59e0b');
    pxRect(ctx, wCx - 3, 838, 7, 7, '#fde047');
    pxRect(ctx, wCx - 3, 838, 3, 3, '#fff9c3');
    // 1px dark timber cross-mullions
    pxRect(ctx, wCx, 837, 1, 10, '#4a2912');
    pxRect(ctx, wCx - 4, 842, 9, 1, '#4a2912');
    // Window sill & overflowing wooden flower box (y: 848..855)
    pxRect(ctx, wCx - 6, 848, 13, 6, '#3b2016');
    pxRect(ctx, wCx - 5, 850, 11, 3, '#7c3f1d');
    pxRect(ctx, wCx - 5, 850, 11, 1, '#b4713c');
    pxRect(ctx, wCx - 5, 848, 11, 2, '#2b632a');
    pxRect(ctx, wCx - 4, 847, 9, 2, '#468f36');
    pxRect(ctx, wCx - 4, 847, 2, 2, flowerCols[0]);
    pxRect(ctx, wCx, 848, 2, 1, flowerCols[1]);
    pxRect(ctx, wCx + 3, 847, 2, 2, flowerCols[2]);
  }

  // Bay 3 Carved Wooden Juliet Balcony & Amber French Door + Hanging Lantern (x: 273..303)
  pxRect(ctx, 281, 833, 15, 12, '#3b2016');
  pxRect(ctx, 282, 834, 13, 10, '#f59e0b');
  pxRect(ctx, 283, 835, 11, 8, '#fde047');
  pxRect(ctx, 283, 835, 4, 4, '#fff9c3');
  pxRect(ctx, 288, 834, 1, 10, '#4a2912');
  pxRect(ctx, 282, 839, 13, 1, '#4a2912');
  // Small forged-iron hanging lantern at Juliet upper lintel (center 288, 839)
  pxRect(ctx, 287, 834, 3, 2, '#1e1b2e');
  pxRect(ctx, 286, 836, 5, 5, '#1e1b2e');
  pxRect(ctx, 287, 837, 3, 3, '#f5c84c');
  pxRect(ctx, 288, 838, 2, 2, '#fef08a');

  // Solid-Backed Oak & Gold 3rd-Level Guest Gallery Balcony (mx..mx+mw, no grass peeking!)
  const galY = my - 10; // 820
  pxRect(ctx, mx - 2, galY, mw + 2, 10, '#3b2016');
  pxRect(ctx, mx - 1, galY + 1, mw, 8, '#6b3e1e');
  pxRect(ctx, mx - 2, galY, mw + 2, 2, '#f5c84c');
  for (let gx = mx + 2; gx <= mx + mw - 4; gx += 5) {
    pxRect(ctx, gx, galY + 3, 2, 5, '#fef08a');
    pxRect(ctx, gx + 2, galY + 3, 1, 5, '#92400e');
  }

  // 4. Steep Mossy-Terracotta Chateau Pitched Roof + 3 Golden Dormers + Brick Masonry Chimney
  drawShingledPitchRoof(ctx, mx - 4, galY + 2, mw + 6, 36, 0.36, TERRACOTTA_ROOF, true);
  // Three gabled golden-trimmed dormers across main roof slope
  for (const dx of [mx + 14, mx + 42, mx + 68]) {
    pxRect(ctx, dx - 7, galY - 19, 14, 13, '#3b2016');
    pxRect(ctx, dx - 6, galY - 18, 12, 11, '#f4ecdc');
    drawLancetWindow(ctx, dx, galY - 16, 6, 8, '#f59e0b', true);
    drawShingledPitchRoof(ctx, dx - 9, galY - 18, 18, 7, 0.45, TERRACOTTA_ROOF, true);
  }

  // Monumental Brick-Masonry Stone Chimney with Stepped Shoulder & Dark Corbel Rim (anchor: 314, 752)
  const chimX = 314;
  pxRect(ctx, chimX - 10, 782, 20, 14, '#292524');
  pxRect(ctx, chimX - 9, 783, 18, 12, '#8b684e');
  pxRect(ctx, chimX - 9, 783, 6, 12, '#bfa082');
  pxRect(ctx, chimX + 3, 783, 6, 12, '#624836');
  pxRect(ctx, chimX - 10, 782, 20, 2, '#f5c84c');
  pxRect(ctx, chimX - 8, 754, 16, 30, '#292524');
  pxRect(ctx, chimX - 7, 755, 14, 29, '#936e53');
  pxRect(ctx, chimX - 7, 755, 5, 29, '#c7a98c');
  pxRect(ctx, chimX + 2, 755, 5, 29, '#624836');
  // Staggered horizontal mortar rows & alternating vertical joints across stack & shoulder
  for (let row = 0; row < 10; row++) {
    const by = 758 + row * 4;
    if (by >= 795) break;
    const isShoulder = by >= 784;
    const leftX = isShoulder ? chimX - 9 : chimX - 7;
    const spanW = isShoulder ? 18 : 14;
    pxRect(ctx, leftX, by, spanW, 1, '#4a3527');
    const jx1 = leftX + (row % 2 === 0 ? 4 : 7);
    const jx2 = leftX + (row % 2 === 0 ? 10 : 12);
    pxRect(ctx, jx1, by - 3, 1, 3, '#4a3527');
    if (jx2 < leftX + spanW - 1) pxRect(ctx, jx2, by - 3, 1, 3, '#4a3527');
    pxRect(ctx, leftX + 1, by - 2, 3, 1, row % 2 === 0 ? '#dfb895' : '#ad8263');
  }
  // Subtle soot weathering & stepped dark slate/iron corbelled crown
  pxRect(ctx, chimX - 7, 755, 14, 3, 'rgba(28, 25, 23, 0.35)');
  pxRect(ctx, chimX - 9, 751, 18, 5, '#1c1917');
  pxRect(ctx, chimX - 8, 752, 16, 3, '#44403c');
  pxRect(ctx, chimX - 8, 752, 16, 1, '#d49b27');
  // Twin terracotta chimney pots with sunlit rim & dark hollow flue openings
  for (const potX of [chimX - 5, chimX + 2]) {
    pxRect(ctx, potX, 747, 4, 4, '#3b1810');
    pxRect(ctx, potX + 1, 748, 2, 3, '#b44322');
    pxRect(ctx, potX, 747, 4, 1, '#d9643a');
    pxRect(ctx, potX + 1, 747, 2, 1, '#1c1917');
  }

  // 5. Tiered Projecting Tavern Entrance Porch, Ground Hearth Window & Crisp Mug Signboard (cx = 288)
  pxRect(ctx, cx - 18, baseY - 37, 36, 27, '#3b2016');
  shadePlaster(ctx, cx - 16, baseY - 35, 32, 24, false);
  drawShingledPitchRoof(ctx, cx - 21, baseY - 35, 42, 12, 0.34, TERRACOTTA_ROOF, true);
  // Bay 3 Juliet balcony railing anchored cleanly atop portico roof ridge
  pxRect(ctx, 273, 843, 31, 7, '#3b2016');
  pxRect(ctx, 274, 844, 29, 5, '#5c3317');
  pxRect(ctx, 273, 843, 31, 1, '#f5c84c');
  for (let bx = 276; bx <= 299; bx += 4) {
    pxRect(ctx, bx, 845, 2, 3, '#fef08a');
  }
  // Wide warm oak-gold double doors
  pxRect(ctx, cx - 12, baseY - 29, 24, 19, '#241409');
  pxRect(ctx, cx - 10, baseY - 27, 20, 17, '#f5c84c');
  pxRect(ctx, cx - 8, baseY - 25, 16, 15, '#7c3f1d');
  pxRect(ctx, cx - 1, baseY - 25, 2, 15, '#3b2016');
  // Ground-floor warm hearth window cleanly centered in Bay 1 (x=239)
  drawLancetWindow(ctx, 239, baseY - 29, 8, 11, '#f59e0b', true);
  // Stacked split hearth firewood bench nook tucked beneath Bay 2 signboard (x: 253..265)
  pxRect(ctx, 253, baseY - 19, 13, 8, '#3b2016');
  pxRect(ctx, 254, baseY - 18, 11, 6, '#784421');
  for (let lx = 255; lx <= 262; lx += 3) {
    pxRect(ctx, lx, baseY - 17, 2, 2, '#d99b66');
    pxRect(ctx, lx + 1, baseY - 14, 2, 2, '#b06d38');
  }
  // Crisp Hanging Inn Signboard with Golden Foaming Mug Icon in Bay 2 (x: 254..266, zero window overlap!)
  pxRect(ctx, 255, baseY - 39, 15, 2, '#1e1b2e');
  pxRect(ctx, 254, baseY - 40, 2, 2, '#f5c84c');
  pxRect(ctx, 254, baseY - 36, 13, 13, '#1e1b2e');
  pxRect(ctx, 255, baseY - 35, 11, 11, '#f5c84c');
  pxRect(ctx, 256, baseY - 34, 9, 9, '#7f1d1d');
  // Golden ale mug body, side handle, white foam cap & tiny star above
  pxRect(ctx, 258, baseY - 31, 4, 5, '#f5c84c');
  pxRect(ctx, 258, baseY - 31, 2, 4, '#fef08a');
  pxRect(ctx, 262, baseY - 30, 2, 3, '#d49b27');
  pxRect(ctx, 258, baseY - 32, 4, 1, '#fffdf5');
  pxRect(ctx, 260, baseY - 34, 1, 1, '#fef08a');
  // Limestone steps onto paved Inn apron + tight bottom stair contact shadow
  for (let st = 0; st < 3; st++) {
    const sw = 28 + st * 4;
    pxRect(ctx, cx - sw / 2, baseY - 9 + st * 3, sw, 3, st % 2 === 0 ? '#f4ecdc' : '#d8cbb4');
  }
  pxRect(ctx, cx - 18, baseY, 36, 2, 'rgba(15, 23, 42, 0.20)');

  // 6. 3-Tier East Round Banquet Turret (turCx = 332, cleanly west of pine_tree & rock 21,46)
  // Lower turret level
  pxRect(ctx, turCx - 16, tBase - 42, 32, 42, '#3b2016');
  shadePlaster(ctx, turCx - 14, tBase - 40, 28, 39, true);
  pxRect(ctx, turCx - 14, tBase - 20, 28, 2, '#f5c84c');
  drawLancetWindow(ctx, turCx, tBase - 35, 7, 10, '#f59e0b', true);
  drawLancetWindow(ctx, turCx, tBase - 16, 7, 10, '#f59e0b', true);
  // Solid-backed turret timber-gold middle gallery balcony
  pxRect(ctx, turCx - 19, tBase - 49, 38, 8, '#3b2016');
  pxRect(ctx, turCx - 18, tBase - 48, 36, 6, '#5c3317');
  pxRect(ctx, turCx - 19, tBase - 49, 38, 2, '#f5c84c');
  for (let tx = turCx - 16; tx <= turCx + 14; tx += 5) {
    pxRect(ctx, tx, tBase - 46, 2, 4, '#fef08a');
  }
  // Upper turret belfry level
  pxRect(ctx, turCx - 13, tBase - 73, 26, 24, '#3b2016');
  shadePlaster(ctx, turCx - 11, tBase - 71, 22, 21, true);
  drawLancetWindow(ctx, turCx - 5, tBase - 67, 5, 11, '#f59e0b', true);
  drawLancetWindow(ctx, turCx + 5, tBase - 67, 5, 11, '#f59e0b', true);
  // Steep gold-seamed terracotta conical spire (peaking cleanly ~771 px)
  drawShingledPitchRoof(ctx, turCx - 16, tBase - 71, 32, 34, 0.20, TERRACOTTA_ROOF, true);
  pxRect(ctx, turCx - 2, tBase - 109, 4, 4, '#f5c84c');
  pxRect(ctx, turCx - 1, tBase - 115, 2, 6, '#fff3b0');

  // 7. Grounded West Wall Props: Oak Ale Barrels, Terracotta Flower Pots & Framed Menu Board + Lantern
  // Upper-left terracotta flower pot (209, 849) & lower-left flower pot beside plinth (219, 887)
  for (const [fx, fy, petal] of [[209, 849, '#ef4444'], [219, 887, '#f472b6']] as const) {
    pxRect(ctx, fx, fy + 6, 7, 2, 'rgba(15, 23, 42, 0.20)');
    pxRect(ctx, fx + 1, fy + 3, 5, 4, '#3b1810');
    pxRect(ctx, fx + 2, fy + 4, 3, 2, '#b44322');
    pxRect(ctx, fx, fy, 7, 4, '#234a1c');
    pxRect(ctx, fx + 1, fy, 5, 3, '#468f36');
    pxRect(ctx, fx + 1, fy, 2, 2, petal);
    pxRect(ctx, fx + 4, fy + 1, 2, 1, '#fef08a');
  }
  // Pair of banded oak ale barrels tucked cleanly beside left wall above menu board (y: 857..865)
  for (const [bx, by] of [[208, 858], [217, 856]] as const) {
    pxRect(ctx, bx, by + 7, 8, 2, 'rgba(15, 23, 42, 0.22)');
    pxRect(ctx, bx, by, 7, 8, '#3b2016');
    pxRect(ctx, bx + 1, by + 1, 5, 6, '#874c2b');
    pxRect(ctx, bx + 1, by + 1, 2, 5, '#b06d38');
    pxRect(ctx, bx + 1, by + 1, 5, 1, '#d99b66');
    pxRect(ctx, bx, by + 2, 7, 1, '#334155');
    pxRect(ctx, bx, by + 5, 7, 1, '#334155');
  }

  // Framed Wooden Inn Menu Board (x: 207..219, y: 873..893) + Hanging Warm Lantern (217, 868)
  pxRect(ctx, 207, 892, 13, 2, 'rgba(15, 23, 42, 0.24)');
  pxRect(ctx, 209, 888, 2, 5, '#3b2016');
  pxRect(ctx, 215, 888, 2, 5, '#3b2016');
  // Mini cedar pitched rooflet crowning menu board
  pxRect(ctx, 206, 875, 14, 2, '#3b1810');
  pxRect(ctx, 207, 874, 12, 2, '#b44322');
  pxRect(ctx, 209, 873, 8, 1, '#d9643a');
  // Dark slate board framed in warm timber & gold header strip
  pxRect(ctx, 207, 876, 12, 13, '#3b2016');
  pxRect(ctx, 208, 877, 10, 11, '#7c3f1d');
  pxRect(ctx, 209, 878, 8, 9, '#1e293b');
  pxRect(ctx, 210, 879, 6, 1, '#f5c84c');
  pxRect(ctx, 210, 881, 5, 1, '#f4ecdc');
  pxRect(ctx, 210, 883, 6, 1, '#bae6fd');
  pxRect(ctx, 210, 885, 4, 1, '#f4ecdc');
  // Curved forged-iron lantern post & warm glowing lantern at (217, 868)
  pxRect(ctx, 215, 865, 2, 9, '#1e1b2e');
  pxRect(ctx, 215, 864, 4, 2, '#1e1b2e');
  pxRect(ctx, 216, 866, 3, 5, '#3b2016');
  pxRect(ctx, 216, 867, 3, 3, '#f5c84c');
  pxRect(ctx, 217, 867, 2, 2, '#fef08a');

  // Twin welcome hearth lanterns grounded on porch plinth caps
  for (const lx of [cx - 20, cx + 18]) {
    pxRect(ctx, lx, baseY - 19, 2, 10, '#3b2016');
    pxRect(ctx, lx - 1, baseY - 22, 4, 4, '#f5c84c');
    pxRect(ctx, lx, baseY - 21, 2, 2, '#fef08a');
  }
}
