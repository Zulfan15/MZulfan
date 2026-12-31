export interface KingdomWorldState {
  openedChests: string[];
  discoveredGlades: string[];
  canalFishCaught: string[];
  canalFishCount: number;
  noticesCompleted: string[];
  vistasEnjoyed: string[];
  signpostsRead: string[];
  royalMedals: number;
  sovereignAuraOwned: boolean;
  sovereignAuraActive: boolean;
  partnerReactionsSeen: string[];
}

const STORAGE_KEY = 'avalon:kingdom:world_v1';

const DEFAULT_STATE: KingdomWorldState = {
  openedChests: [],
  discoveredGlades: [],
  canalFishCaught: [],
  canalFishCount: 0,
  noticesCompleted: [],
  vistasEnjoyed: [],
  signpostsRead: [],
  royalMedals: 0,
  sovereignAuraOwned: false,
  sovereignAuraActive: false,
  partnerReactionsSeen: [],
};

export interface KingdomNoticeSpec {
  id: 'notice-canal-angler' | 'notice-secret-glades' | 'notice-capital-festival';
  title: string;
  requirement: string;
  rewardText: string;
}

export const KINGDOM_NOTICES: ReadonlyArray<KingdomNoticeSpec> = [
  {
    id: 'notice-canal-angler',
    title: 'I. Royal Canal Angler’s Bounty',
    requirement: 'Catch at least 1 fish from either Canal Fishing Pier (F or Click Pier).',
    rewardText: '+2 Royal Medals & +200₽',
  },
  {
    id: 'notice-secret-glades',
    title: 'II. Secret Postern Glades Survey',
    requirement: 'Step through either Curtain Wall Postern Bridge into an Outer Forest Glade.',
    rewardText: '+2 Royal Medals & +250₽',
  },
  {
    id: 'notice-capital-festival',
    title: 'III. Witness a Royal Capital Festival',
    requirement: 'Have Grand Jousting, Royal Parade, or Travelling Caravan active in Avalon.',
    rewardText: '+2 Royal Medals & +200₽',
  },
];

function cloneDefault(): KingdomWorldState {
  return {
    ...DEFAULT_STATE,
    openedChests: [],
    discoveredGlades: [],
    canalFishCaught: [],
    noticesCompleted: [],
    vistasEnjoyed: [],
    signpostsRead: [],
    partnerReactionsSeen: [],
  };
}

function cleanStrings(val: unknown): string[] {
  return Array.isArray(val) ? val.filter((v): v is string => typeof v === 'string') : [];
}

export function getKingdomWorldState(): KingdomWorldState {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return cloneDefault();
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefault();
    const parsed = JSON.parse(raw) as Partial<KingdomWorldState>;
    return {
      openedChests: cleanStrings(parsed.openedChests),
      discoveredGlades: cleanStrings(parsed.discoveredGlades),
      canalFishCaught: cleanStrings(parsed.canalFishCaught),
      canalFishCount: typeof parsed.canalFishCount === 'number' ? Math.max(0, parsed.canalFishCount) : 0,
      noticesCompleted: cleanStrings(parsed.noticesCompleted),
      vistasEnjoyed: cleanStrings(parsed.vistasEnjoyed),
      signpostsRead: cleanStrings(parsed.signpostsRead),
      royalMedals: typeof parsed.royalMedals === 'number' ? Math.max(0, parsed.royalMedals) : 0,
      sovereignAuraOwned: Boolean(parsed.sovereignAuraOwned),
      sovereignAuraActive: Boolean(parsed.sovereignAuraActive),
      partnerReactionsSeen: cleanStrings(parsed.partnerReactionsSeen),
    };
  } catch {
    return cloneDefault();
  }
}

function saveKingdomWorldState(state: KingdomWorldState): KingdomWorldState {
  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      window.dispatchEvent(new CustomEvent('kingdom:world-updated', { detail: state }));
    } catch {
      // Ignore storage quota errors
    }
  }
  return state;
}

export function claimKingdomChest(chestId: string): { alreadyOpened: boolean; state: KingdomWorldState } {
  const st = getKingdomWorldState();
  if (st.openedChests.includes(chestId)) {
    return { alreadyOpened: true, state: st };
  }
  st.openedChests.push(chestId);
  st.royalMedals += 1;
  return { alreadyOpened: false, state: saveKingdomWorldState(st) };
}

export function recordKingdomGlade(gladeId: string): { firstTime: boolean; state: KingdomWorldState } {
  const st = getKingdomWorldState();
  const firstTime = !st.discoveredGlades.includes(gladeId);
  if (firstTime) {
    st.discoveredGlades.push(gladeId);
    saveKingdomWorldState(st);
  }
  return { firstTime, state: st };
}

export function recordKingdomFishCatch(fishId: string): { firstDiscovery: boolean; state: KingdomWorldState } {
  const st = getKingdomWorldState();
  const firstDiscovery = !st.canalFishCaught.includes(fishId);
  if (firstDiscovery) {
    st.canalFishCaught.push(fishId);
  }
  st.canalFishCount += 1;
  return { firstDiscovery, state: saveKingdomWorldState(st) };
}

export function completeKingdomNotice(noticeId: string): { completedNow: boolean; state: KingdomWorldState } {
  const st = getKingdomWorldState();
  if (st.noticesCompleted.includes(noticeId)) {
    return { completedNow: false, state: st };
  }
  st.noticesCompleted.push(noticeId);
  st.royalMedals += 2;
  return { completedNow: true, state: saveKingdomWorldState(st) };
}

export function recordKingdomVista(vistaId: string): { firstTime: boolean; state: KingdomWorldState } {
  const st = getKingdomWorldState();
  const firstTime = !st.vistasEnjoyed.includes(vistaId);
  if (firstTime) {
    st.vistasEnjoyed.push(vistaId);
    saveKingdomWorldState(st);
  }
  return { firstTime, state: st };
}

export function recordKingdomSignpost(signId: string): { firstTime: boolean; state: KingdomWorldState } {
  const st = getKingdomWorldState();
  const firstTime = !st.signpostsRead.includes(signId);
  if (firstTime) {
    st.signpostsRead.push(signId);
    saveKingdomWorldState(st);
  }
  return { firstTime, state: st };
}

export function addRoyalMedals(amount: number): KingdomWorldState {
  const st = getKingdomWorldState();
  st.royalMedals = Math.max(0, st.royalMedals + Math.max(0, Math.floor(amount)));
  return saveKingdomWorldState(st);
}

export function spendRoyalMedals(cost: number): { ok: boolean; state: KingdomWorldState } {
  const st = getKingdomWorldState();
  if (st.royalMedals < cost) {
    return { ok: false, state: st };
  }
  st.royalMedals -= cost;
  return { ok: true, state: saveKingdomWorldState(st) };
}

export function unlockSovereignAura(activate = true): KingdomWorldState {
  const st = getKingdomWorldState();
  st.sovereignAuraOwned = true;
  if (activate) st.sovereignAuraActive = true;
  return saveKingdomWorldState(st);
}

export function toggleSovereignAura(): { active: boolean; owned: boolean; state: KingdomWorldState } {
  const st = getKingdomWorldState();
  if (!st.sovereignAuraOwned) {
    return { active: false, owned: false, state: st };
  }
  st.sovereignAuraActive = !st.sovereignAuraActive;
  const saved = saveKingdomWorldState(st);
  return { active: saved.sovereignAuraActive, owned: true, state: saved };
}

export function markKingdomPartnerReactionSeen(spotId: string): boolean {
  const st = getKingdomWorldState();
  if (st.partnerReactionsSeen.includes(spotId)) return false;
  st.partnerReactionsSeen.push(spotId);
  saveKingdomWorldState(st);
  return true;
}
