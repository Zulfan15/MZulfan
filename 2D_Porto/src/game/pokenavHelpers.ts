/**
 * Pure, Node-safe helpers for the Pokémon DS Top HUD Bar and
 * PokéNav Plus Area-Navi Search directory (`CommandPalette.astro`).
 *
 * Keeps zero DOM / Canvas / window references so `scripts/verify-town.ts`
 * can test every ranking, query prefix, HUD telemetry, and icon key rule directly.
 */

export type PokenavCategory = 'action' | 'skill' | 'project' | 'place' | 'pokemon';
export type PokenavFilter = 'all' | PokenavCategory;

export const HUD_ICON_KEYS = {
  brand: 'home_crest',
  poketch: 'poketch_watch',
  search: 'pokenav',
  sfx: 'menu_sfx',
  bgm: 'vinyl_disc',
  map: 'town_map',
  dex: 'pokedex',
  book: 'arena_crest',
  title: 'game_coin',
  help: 'radio_card',
} as const;

export const POKENAV_TAB_ICON_KEYS: Record<PokenavFilter, string> = {
  all: 'pokenav',
  action: 'cmd_skill',
  place: 'town_map',
  pokemon: 'pokeball',
  project: 'trainer_pc',
  skill: 'dojo_belt',
};

export interface PokenavSearchableItem {
  id: string;
  title: string;
  category: PokenavCategory;
  categoryLabel: string;
  desc: string;
  keywords: string;
  actionType: string;
  iconKey: string;
  target?: string;
  flyCoords?: { x: number; y: number };
  hotkey?: string;
  modalTab?: string;
  metaBadge?: string;
}

export interface ParsedPokenavQuery {
  filter: PokenavFilter;
  tokens: string[];
  prefixHint: string | null;
}

const PREFIX_MAP: Record<string, { filter: PokenavCategory; hint: string }> = {
  '@': { filter: 'place', hint: '@ PLACES' },
  '#': { filter: 'pokemon', hint: '# POKÉMON' },
  '/': { filter: 'action', hint: '/ ACTIONS' },
  '$': { filter: 'project', hint: '$ PROJECTS' },
  '%': { filter: 'skill', hint: '% SKILLS' },
};

export function parsePokenavQuery(
  rawQuery: string,
  manualFilter: PokenavFilter = 'all'
): ParsedPokenavQuery {
  const trimmed = (rawQuery || '').trim();
  if (!trimmed) {
    return { filter: manualFilter, tokens: [], prefixHint: null };
  }

  const firstChar = trimmed.charAt(0);
  const prefixMatch = PREFIX_MAP[firstChar];
  let filter: PokenavFilter = manualFilter;
  let prefixHint: string | null = null;
  let rest = trimmed;

  if (prefixMatch) {
    filter = prefixMatch.filter;
    prefixHint = prefixMatch.hint;
    rest = trimmed.slice(1).trim();
  }

  const tokens = rest
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 0);

  return { filter, tokens, prefixHint };
}

export interface FilterRankOptions {
  query?: string;
  filter?: PokenavFilter;
  pinnedIds?: Iterable<string>;
  recentIds?: Iterable<string>;
}

export function filterAndRankPokenavItems<T extends PokenavSearchableItem>(
  items: T[],
  options: FilterRankOptions = {}
): T[] {
  const { filter, tokens } = parsePokenavQuery(options.query || '', options.filter || 'all');
  const pinnedSet = new Set(options.pinnedIds || []);
  const recentOrder = new Map<string, number>();
  if (options.recentIds) {
    let idx = 0;
    for (const id of options.recentIds) {
      if (!recentOrder.has(id)) {
        recentOrder.set(id, idx++);
      }
    }
  }

  const categoryMatches = items.filter((item) => filter === 'all' || item.category === filter);

  if (tokens.length === 0) {
    return categoryMatches
      .map((item, idx) => ({ item, idx }))
      .sort((a, b) => {
        const aPinned = pinnedSet.has(a.item.id) ? 1 : 0;
        const bPinned = pinnedSet.has(b.item.id) ? 1 : 0;
        if (aPinned !== bPinned) return bPinned - aPinned;

        const aRecent = recentOrder.has(a.item.id) ? recentOrder.get(a.item.id)! : Infinity;
        const bRecent = recentOrder.has(b.item.id) ? recentOrder.get(b.item.id)! : Infinity;
        if (aRecent !== bRecent) return aRecent - bRecent;

        return a.idx - b.idx;
      })
      .map((entry) => entry.item);
  }

  const fullQuery = tokens.join(' ');
  const scored: Array<{ item: T; score: number; idx: number }> = [];

  categoryMatches.forEach((item, idx) => {
    const titleLower = item.title.toLowerCase();
    const catLower = item.categoryLabel.toLowerCase();
    const metaLower = (item.metaBadge || '').toLowerCase();
    const keywordsLower = item.keywords.toLowerCase();
    const descLower = item.desc.toLowerCase();
    const hay = `${titleLower} ${catLower} ${metaLower} ${keywordsLower} ${descLower}`;

    for (const tok of tokens) {
      if (!hay.includes(tok)) return;
    }

    let score = 0;
    if (titleLower === fullQuery) score += 120;
    else if (titleLower.startsWith(fullQuery)) score += 85;
    else if (titleLower.includes(fullQuery)) score += 55;

    for (const tok of tokens) {
      if (titleLower.startsWith(tok)) score += 35;
      else if (titleLower.includes(tok)) score += 25;
      if (metaLower.includes(tok) || catLower.includes(tok)) score += 30;
      if (keywordsLower.includes(tok)) score += 24;
      if (descLower.includes(tok)) score += 14;
    }

    if (pinnedSet.has(item.id)) score += 10;
    if (recentOrder.has(item.id)) score += 4;

    scored.push({ item, score, idx });
  });

  scored.sort((a, b) => (b.score !== a.score ? b.score - a.score : a.idx - b.idx));
  return scored.map((entry) => entry.item);
}

const ACTION_BADGE_LABELS: Record<string, string> = {
  download: 'PDF',
  copy: 'COPY',
  fly: 'HM02 FLY',
  'toggle-bike': 'BIKE',
  'toggle-minimap': 'RADAR',
  'toggle-editor': 'EDITOR',
  'open-battle-book': 'GUIDE',
  'set-atmosphere': 'SKY',
  'set-weather': 'WEATHER',
  'set-follower': 'PARTNER',
  'toggle-bgm': 'AUDIO',
};

export function formatPokenavActionBadge(actionType: string): string {
  return ACTION_BADGE_LABELS[actionType] || 'OPEN';
}

export const POKENAV_SUGGESTED_QUERIES = [
  'CV',
  'Fly Lab',
  'Garudrake',
  'Night',
  'Job-Fit',
  'Battle Book',
] as const;

export type PartyHealthState = 'healthy' | 'warn' | 'crit' | 'fainted';

export function getPartySlotHealthState(hp: number, maxHp: number): PartyHealthState {
  if (!Number.isFinite(hp) || !Number.isFinite(maxHp) || maxHp <= 0 || hp <= 0) {
    return 'fainted';
  }
  const ratio = hp / maxHp;
  if (ratio <= 0.22) return 'crit';
  if (ratio <= 0.5) return 'warn';
  return 'healthy';
}

export interface HudAtmosphereTag {
  label: 'DAY' | 'DUSK' | 'NIGHT';
  next: 'day' | 'sunset' | 'night';
  tone: 'day' | 'sunset' | 'night';
}

export function formatHudAtmosphereTag(mode: string): HudAtmosphereTag {
  const clean = (mode || '').toLowerCase().trim();
  if (clean === 'night') {
    return { label: 'NIGHT', next: 'day', tone: 'night' };
  }
  if (clean === 'sunset' || clean === 'dusk') {
    return { label: 'DUSK', next: 'night', tone: 'sunset' };
  }
  return { label: 'DAY', next: 'sunset', tone: 'day' };
}
