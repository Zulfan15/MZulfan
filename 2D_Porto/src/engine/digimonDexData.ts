import type { DigimonCatalogEntry } from './digimonCatalog';
import { getDigimonBodySizeClass, type DigimonBodySizeClass } from './digimonBodyScale';

export interface DigimonBattleStats {
  hp: number;
  mp: number;
  atk: number;
  def: number;
  spd: number;
  int: number;
  apt: number;
  pwr: number;
}

export interface DigimonDexProfile {
  dexNo: string;
  index: number;
  familyCode: string;
  familyName: string;
  strongAgainst: string;
  weakAgainst: string;
  movePower: number;
  moveMp: number;
  stats: DigimonBattleStats;
}

const SCAN_STORAGE_KEY = 'digidex_terminal_progress_v1';

interface PersistedTerminalProgress {
  scans: Record<string, number>;
  favorites: string[];
  squad: string[];
}

let cachedProgress: PersistedTerminalProgress | null = null;

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function loadProgress(): PersistedTerminalProgress {
  if (cachedProgress) return cachedProgress;
  const fallback: PersistedTerminalProgress = { scans: {}, favorites: [], squad: [] };
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(SCAN_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedTerminalProgress> | null;
        if (parsed && typeof parsed === 'object') {
          if (parsed.scans && typeof parsed.scans === 'object') {
            for (const [id, val] of Object.entries(parsed.scans)) {
              const num = Number(val);
              if (id && Number.isFinite(num) && num > 0) {
                fallback.scans[id] = Math.max(0, Math.min(200, Math.round(num)));
              }
            }
          }
          if (Array.isArray(parsed.favorites)) {
            fallback.favorites = parsed.favorites.map((v) => String(v)).filter(Boolean);
          }
          if (Array.isArray(parsed.squad)) {
            fallback.squad = Array.from(
              new Set(parsed.squad.map((v) => String(v).trim()).filter(Boolean))
            ).slice(0, 3);
          }
        }
      }
    } catch {
      // Ignore malformed localStorage state
    }
  }
  cachedProgress = fallback;
  return fallback;
}

function saveProgress(data: PersistedTerminalProgress): void {
  cachedProgress = data;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(SCAN_STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore storage quota errors
    }
    if (typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
      window.dispatchEvent(new CustomEvent('digidex:state-changed'));
    }
  }
}

function resolveFamily(entry: DigimonCatalogEntry): { code: string; name: string } {
  if (entry.elementZone === 'flame') {
    return { code: 'DR', name: "Dragon's Roar" };
  }
  if (entry.elementZone === 'cyber') {
    return { code: 'ME', name: 'Metal Empire' };
  }
  if (entry.elementZone === 'aqua') {
    return { code: 'DS', name: 'Deep Savers' };
  }
  if (entry.elementZone === 'holy') {
    return entry.attribute === 'Vaccine' || entry.attribute === 'Free'
      ? { code: 'VB', name: 'Virus Busters' }
      : { code: 'NSp', name: 'Nature Spirits' };
  }
  if (entry.attribute === 'Vaccine') {
    return { code: 'VB', name: 'Virus Busters' };
  }
  if (entry.attribute === 'Virus') {
    return { code: 'NS', name: 'Nightmare Soldiers' };
  }
  return { code: 'WG', name: 'Wind Guardians' };
}

function resolveMatchup(attribute: DigimonCatalogEntry['attribute']): {
  strongAgainst: string;
  weakAgainst: string;
} {
  if (attribute === 'Vaccine') return { strongAgainst: 'Virus', weakAgainst: 'Data' };
  if (attribute === 'Virus') return { strongAgainst: 'Data', weakAgainst: 'Vaccine' };
  if (attribute === 'Data') return { strongAgainst: 'Vaccine', weakAgainst: 'Virus' };
  return { strongAgainst: 'Neutral', weakAgainst: 'None' };
}

/**
 * Generates deterministic Digimon World DS-authentic family taxonomy, attribute triangle
 * matchups, signature technique costs, and 6-parameter combat stats for any catalog entry.
 */
export function getDigimonDexProfile(
  entry: DigimonCatalogEntry,
  catalogIndex: number
): DigimonDexProfile {
  const family = resolveFamily(entry);
  const matchup = resolveMatchup(entry.attribute);
  const sizeClass: DigimonBodySizeClass = getDigimonBodySizeClass(entry.id);
  const h = hashString(entry.id);

  const stageBonus = entry.stage === 'Ultra' ? 140 : entry.stage === 'Mega' ? 75 : 20;
  const tierBonus = entry.tier === 1 ? 85 : entry.tier === 2 ? 55 : entry.tier === 3 ? 25 : 0;

  const sizeMod: Record<
    DigimonBodySizeClass,
    { hp: number; atk: number; def: number; spd: number; int: number; mp: number }
  > = {
    humanoid: { hp: -20, atk: 20, def: -10, spd: 55, int: 25, mp: 20 },
    winged_knight: { hp: 0, atk: 35, def: 15, spd: 45, int: 30, mp: 35 },
    heavy_beast: { hp: 70, atk: 45, def: 50, spd: -15, int: 10, mp: 10 },
    giant_colossus: { hp: 120, atk: 60, def: 85, spd: -40, int: 20, mp: 45 },
  };
  const sm = sizeMod[sizeClass];

  const zoneMod =
    entry.elementZone === 'flame'
      ? { atk: 40, def: 5, spd: 10, int: 10, mp: 15 }
      : entry.elementZone === 'cyber'
        ? { atk: 20, def: 45, spd: 5, int: 35, mp: 20 }
        : entry.elementZone === 'aqua'
          ? { atk: 5, def: 20, spd: 30, int: 45, mp: 55 }
          : entry.elementZone === 'holy'
            ? { atk: 15, def: 15, spd: 20, int: 55, mp: 65 }
            : { atk: 25, def: 20, spd: 25, int: 25, mp: 30 };

  const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, Math.round(n)));

  const hp = clamp(560 + stageBonus * 1.6 + tierBonus + sm.hp + (h % 95), 480, 999);
  const mp = clamp(390 + stageBonus * 1.3 + tierBonus * 0.8 + sm.mp + zoneMod.mp + ((h >> 4) % 85), 320, 880);
  const atk = clamp(340 + stageBonus + tierBonus + sm.atk + zoneMod.atk + ((h >> 8) % 65), 280, 680);
  const def = clamp(305 + stageBonus * 0.9 + tierBonus * 0.9 + sm.def + zoneMod.def + ((h >> 12) % 60), 240, 640);
  const spd = clamp(315 + stageBonus * 0.75 + tierBonus * 0.7 + sm.spd + zoneMod.spd + ((h >> 16) % 70), 220, 650);
  const int = clamp(310 + stageBonus * 0.95 + tierBonus * 0.8 + sm.int + zoneMod.int + ((h >> 20) % 65), 240, 660);
  const apt = clamp(76 + (entry.stage === 'Ultra' ? 14 : entry.stage === 'Mega' ? 9 : 2) + (h % 10), 72, 99);
  const pwr = clamp(hp * 1.15 + mp * 0.75 + atk * 1.7 + def * 1.35 + spd * 1.2 + int * 1.45, 1200, 4950);

  const movePower = clamp(160 + (entry.stage === 'Ultra' ? 85 : entry.stage === 'Mega' ? 50 : 15) + (h % 55), 140, 320);
  const moveMp = clamp(38 + Math.round((movePower - 140) * 0.25) + ((h >> 5) % 9), 35, 90);

  return {
    dexNo: `#${String(Math.max(1, catalogIndex + 1)).padStart(3, '0')}`,
    index: catalogIndex,
    familyCode: family.code,
    familyName: family.name,
    strongAgainst: matchup.strongAgainst,
    weakAgainst: matchup.weakAgainst,
    movePower,
    moveMp,
    stats: { hp, mp, atk, def, spd, int, apt, pwr },
  };
}

/** Returns the persisted Digi-Scan percentage (`0`, `100`, `150`, or `200`) for a Digimon ID. */
export function getDigiScanPercent(id: string): number {
  return loadProgress().scans[id] ?? 0;
}

/** Monotonically upgrades Digi-Scan percentage up to the target milestone (`100` inspect, `150` attack, `200` bond/ride). */
export function boostDigiScanPercent(id: string, targetPercent: 100 | 150 | 200): number {
  const data = loadProgress();
  const prev = data.scans[id] ?? 0;
  if (targetPercent > prev) {
    data.scans[id] = targetPercent;
    saveProgress(data);
    return targetPercent;
  }
  return prev;
}

/** Returns global Digi-Scan completion counts across the entire catalog. */
export function getDigiScanSummary(total: number): {
  scannedCount: number;
  masteredCount: number;
  total: number;
} {
  const data = loadProgress();
  let scannedCount = 0;
  let masteredCount = 0;
  for (const val of Object.values(data.scans)) {
    if (val >= 100) scannedCount++;
    if (val >= 200) masteredCount++;
  }
  return { scannedCount, masteredCount, total };
}

/** Returns true if a Digimon ID is starred in the user's D-Terminal favorites list. */
export function isDigiFavorite(id: string): boolean {
  return loadProgress().favorites.includes(id);
}

/** Toggles favorite status for a Digimon ID and persists it to localStorage. */
export function toggleDigiFavorite(id: string): boolean {
  const data = loadProgress();
  const idx = data.favorites.indexOf(id);
  if (idx >= 0) {
    data.favorites.splice(idx, 1);
    saveProgress(data);
    return false;
  }
  data.favorites.push(id);
  saveProgress(data);
  return true;
}

/** Returns the set of starred favorite Digimon IDs. */
export function getDigiFavoriteIds(): Set<string> {
  return new Set(loadProgress().favorites);
}

/** Returns up to 3 active Digimon IDs assigned to the D-Terminal Party Squad. */
export function getDigiSquad(): string[] {
  return [...loadProgress().squad];
}

/** Assigns or clears a specific squad slot (`0`, `1`, or `2`), deduplicating existing entries. */
export function setDigiSquadSlot(slotIndex: 0 | 1 | 2, id: string | null): string[] {
  const data = loadProgress();
  const next = [...data.squad];
  const cleanId = id ? id.trim() : null;

  if (!cleanId) {
    if (slotIndex < next.length) {
      next.splice(slotIndex, 1);
    }
  } else {
    const existingIdx = next.indexOf(cleanId);
    if (existingIdx >= 0 && existingIdx !== slotIndex) {
      next.splice(existingIdx, 1);
    }
    if (slotIndex < next.length) {
      next[slotIndex] = cleanId;
    } else {
      next.push(cleanId);
    }
  }

  data.squad = Array.from(new Set(next.filter(Boolean))).slice(0, 3);
  saveProgress(data);
  return [...data.squad];
}

/** Toggles a Digimon into or out of the 3-slot D-Terminal Squad (replacing slot 2 if already full). */
export function toggleDigiInSquad(id: string): { inSquad: boolean; squad: string[] } {
  const data = loadProgress();
  const cleanId = id.trim();
  if (!cleanId) return { inSquad: false, squad: [...data.squad] };

  const idx = data.squad.indexOf(cleanId);
  if (idx >= 0) {
    data.squad.splice(idx, 1);
    saveProgress(data);
    return { inSquad: false, squad: [...data.squad] };
  }

  if (data.squad.length < 3) {
    data.squad.push(cleanId);
  } else {
    data.squad[2] = cleanId;
  }
  saveProgress(data);
  return { inSquad: true, squad: [...data.squad] };
}

export interface DigiSquadSynergy {
  totalPwr: number;
  avgApt: number;
  attributes: string[];
  hasFullTriangle: boolean;
  rank: 'S' | 'A' | 'B' | 'C' | '—';
  summary: string;
}

/** Splits technical `(3D)` / `(3D Live)` catalog suffixes from clean display names. */
export function formatDigimonDisplayName(rawName: string): { label: string; is3D: boolean } {
  const match = rawName.match(/\s*\(3D(?:\s+Live)?\)\s*$/i);
  if (!match) return { label: rawName, is3D: false };
  return { label: rawName.slice(0, match.index).trim(), is3D: true };
}

/** Evaluates power, aptitude, and Attribute Triangle synergy for a 0..3 member squad. */
export function evaluateDigiSquadSynergy(
  ids: readonly string[],
  catalog: readonly DigimonCatalogEntry[]
): DigiSquadSynergy {
  const indexMap = new Map(catalog.map((e, i) => [e.id, { entry: e, index: i }]));
  let totalPwr = 0;
  let aptSum = 0;
  const attrs = new Set<string>();
  let count = 0;

  for (const id of ids) {
    const rec = indexMap.get(id);
    if (!rec) continue;
    const p = getDigimonDexProfile(rec.entry, rec.index);
    totalPwr += p.stats.pwr;
    aptSum += p.stats.apt;
    attrs.add(rec.entry.attribute);
    count++;
  }

  const avgApt = count > 0 ? Math.round(aptSum / count) : 0;
  const hasFullTriangle = attrs.has('Vaccine') && attrs.has('Virus') && attrs.has('Data');

  let rank: DigiSquadSynergy['rank'] = count === 0 ? '—' : 'C';
  if ((count === 3 && hasFullTriangle) || totalPwr >= 11200) rank = 'S';
  else if (totalPwr >= 8500 || (count >= 2 && hasFullTriangle)) rank = 'A';
  else if (totalPwr >= 5000) rank = 'B';

  const summary =
    count === 0
      ? 'Assign up to 3 Digimon to activate Party Synergy.'
      : hasFullTriangle
        ? 'TRINITY COVERED (VAC+VIR+DAT) · Zero Blindspots'
        : count < 3
          ? `${3 - count} open slot(s) · Add complementary attributes.`
          : 'Full 3-member tactical squad active.';

  return {
    totalPwr,
    avgApt,
    attributes: Array.from(attrs),
    hasFullTriangle,
    rank,
    summary,
  };
}

export interface DigiMatchupResult {
  attackerMult: number;
  defenderMult: number;
  attackerDamage: number;
  defenderDamage: number;
  verdict: 'ADVANTAGE' | 'DISADVANTAGE' | 'EVEN';
  statDeltas: {
    hp: number;
    mp: number;
    atk: number;
    def: number;
    spd: number;
    int: number;
    pwr: number;
  };
  favored: 'left' | 'right' | 'tie';
}

function getTriangleMultiplier(
  atkAttr: DigimonCatalogEntry['attribute'],
  defAttr: DigimonCatalogEntry['attribute']
): number {
  if (atkAttr === 'Free' || defAttr === 'Free' || atkAttr === defAttr) return 1.0;
  if (
    (atkAttr === 'Vaccine' && defAttr === 'Virus') ||
    (atkAttr === 'Virus' && defAttr === 'Data') ||
    (atkAttr === 'Data' && defAttr === 'Vaccine')
  ) {
    return 1.5;
  }
  return 0.75;
}

/** Computes DS Attribute Triangle multipliers, estimated signature clash damage, and stat deltas. */
export function computeDigiMatchup(
  left: DigimonCatalogEntry,
  leftIdx: number,
  right: DigimonCatalogEntry,
  rightIdx: number
): DigiMatchupResult {
  const lp = getDigimonDexProfile(left, leftIdx);
  const rp = getDigimonDexProfile(right, rightIdx);

  const attackerMult = getTriangleMultiplier(left.attribute, right.attribute);
  const defenderMult = getTriangleMultiplier(right.attribute, left.attribute);

  const attackerDamage = Math.round(
    (lp.stats.atk * 2.2 + lp.movePower * 2.8) * attackerMult * (1 - rp.stats.def / 1500)
  );
  const defenderDamage = Math.round(
    (rp.stats.atk * 2.2 + rp.movePower * 2.8) * defenderMult * (1 - lp.stats.def / 1500)
  );

  const verdict: DigiMatchupResult['verdict'] =
    attackerMult > 1 ? 'ADVANTAGE' : attackerMult < 1 ? 'DISADVANTAGE' : 'EVEN';

  const statDeltas = {
    hp: lp.stats.hp - rp.stats.hp,
    mp: lp.stats.mp - rp.stats.mp,
    atk: lp.stats.atk - rp.stats.atk,
    def: lp.stats.def - rp.stats.def,
    spd: lp.stats.spd - rp.stats.spd,
    int: lp.stats.int - rp.stats.int,
    pwr: lp.stats.pwr - rp.stats.pwr,
  };

  const leftScore = attackerDamage * 1.15 + lp.stats.pwr * 0.25 + lp.stats.spd * 0.2;
  const rightScore = defenderDamage * 1.15 + rp.stats.pwr * 0.25 + rp.stats.spd * 0.2;
  const favored: DigiMatchupResult['favored'] =
    Math.abs(leftScore - rightScore) < 18 ? 'tie' : leftScore > rightScore ? 'left' : 'right';

  return {
    attackerMult,
    defenderMult,
    attackerDamage,
    defenderDamage,
    verdict,
    statDeltas,
    favored,
  };
}

/** Finds up to `limit` top related peers/rivals matching zone, family, counter attribute, and stage. */
export function getRelatedDigimon(
  entry: DigimonCatalogEntry,
  catalog: readonly DigimonCatalogEntry[],
  limit = 4
): DigimonCatalogEntry[] {
  const selfIdx = Math.max(0, catalog.findIndex((d) => d.id === entry.id));
  const selfFam = resolveFamily(entry).code;
  const selfCounter = resolveMatchup(entry.attribute).strongAgainst;
  const scored: Array<{ e: DigimonCatalogEntry; score: number }> = [];

  for (let i = 0; i < catalog.length; i++) {
    const candidate = catalog[i];
    if (candidate.id === entry.id) continue;
    let score = 0;
    if (candidate.elementZone === entry.elementZone) score += 3;
    if (resolveFamily(candidate).code === selfFam) score += 2;
    if (candidate.attribute === selfCounter) score += 1;
    if (candidate.stage === entry.stage) score += 1;
    // Slight tie-breaker for nearby Dex index
    score += Math.max(0, 0.4 - Math.abs(i - selfIdx) * 0.003);
    scored.push({ e: candidate, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.e);
}

/** Selects a balanced rival matching `entry`'s counter-triangle with close combat PWR. */
export function pickCounterRival(
  entry: DigimonCatalogEntry,
  catalog: readonly DigimonCatalogEntry[]
): DigimonCatalogEntry {
  if (catalog.length <= 1) return catalog[0] ?? entry;
  const selfIdx = Math.max(0, catalog.findIndex((d) => d.id === entry.id));
  const selfPwr = getDigimonDexProfile(entry, selfIdx).stats.pwr;
  const targetAttr = resolveMatchup(entry.attribute).weakAgainst;
  const fallbackAttr = resolveMatchup(entry.attribute).strongAgainst;

  let best: DigimonCatalogEntry = catalog[(selfIdx + 1) % catalog.length];
  let bestDist = Infinity;

  for (let i = 0; i < catalog.length; i++) {
    const c = catalog[i];
    if (c.id === entry.id) continue;
    const pwr = getDigimonDexProfile(c, i).stats.pwr;
    const attrPenalty =
      c.attribute === targetAttr ? 0 : c.attribute === fallbackAttr ? 220 : 650;
    const dist = Math.abs(pwr - selfPwr) + attrPenalty;
    if (dist < bestDist) {
      bestDist = dist;
      best = c;
    }
  }

  return best;
}
