export type SkyRallyStampId =
  | 'citadel'
  | 'windmill'
  | 'workshop'
  | 'inn'
  | 'observatory'
  | 'chapel'
  | 'secret_isle';

export const SKY_RALLY_STAMPS: ReadonlyArray<{ id: SkyRallyStampId; name: string; icon: string }> = [
  { id: 'citadel', name: 'Sky Citadel', icon: '👑' },
  { id: 'windmill', name: 'Upper Windmill', icon: '🌬️' },
  { id: 'workshop', name: 'Sky Workshop', icon: '⚙️' },
  { id: 'inn', name: 'Cloudhaven Inn', icon: '🏠' },
  { id: 'observatory', name: 'Astral Observatory', icon: '🔭' },
  { id: 'chapel', name: 'Radiant Sky Chapel', icon: '⛪' },
  { id: 'secret_isle', name: 'Summit Secret Isle', icon: '🌸' },
];

export interface SkyWorldState {
  berries: number;
  berriesTraded: number;
  discoveredIslets: string[];
  openedChests: string[];
  vistasEnjoyed: string[];
  scoutStampClaimed: boolean;
  rumorIndex: number;
  starlightShards: number;
  resonanceStage: number;
  fountainVaultOpened: boolean;
  cloudFishCaught: string[];
  cloudFishCount: number;
  skyWalkerAuraOwned: boolean;
  skyWalkerAuraActive: boolean;
  rallyStamps: SkyRallyStampId[];
  partnerReactionsSeen: string[];
}

const STORAGE_KEY = 'sky_castle:world_v1';
const MAX_CARRIED_BERRIES = 5;

const DEFAULT_STATE: SkyWorldState = {
  berries: 0,
  berriesTraded: 0,
  discoveredIslets: [],
  openedChests: [],
  vistasEnjoyed: [],
  scoutStampClaimed: false,
  rumorIndex: 0,
  starlightShards: 0,
  resonanceStage: 0,
  fountainVaultOpened: false,
  cloudFishCaught: [],
  cloudFishCount: 0,
  skyWalkerAuraOwned: false,
  skyWalkerAuraActive: false,
  rallyStamps: [],
  partnerReactionsSeen: [],
};

export const SKY_CASTLE_RUMORS: ReadonlyArray<string> = [
  '“At Starlight Night, the stained-glass lancets of Sky Citadel and Sky Chapel glow bright enough to guide drifting airships home.”',
  '“A swirling Aether Wind Pad on the Lower Wooden Scenic Overlook lifts brave Tamers straight to the isolated Beacon Lighthouse Isle!”',
  '“From the Observatory’s eastern spring overlook, a second Aether Wind Current carries explorers up to the Amethyst Crystal Islet.”',
  '“Iris tends dew-fed Sky-Berries beside Cloudhaven Inn — bring one to the NE Crystal Plaza Tea Stall for Cloud-Berry Tea!”',
  '“Sit at either the West Scenic Overlook bench or the Sky Chapel South Balcony and press Enter to take in the grand cloud panorama.”',
];

function cloneDefault(): SkyWorldState {
  return {
    ...DEFAULT_STATE,
    discoveredIslets: [],
    openedChests: [],
    vistasEnjoyed: [],
    cloudFishCaught: [],
    rallyStamps: [],
    partnerReactionsSeen: [],
  };
}

const VALID_RALLY_SET = new Set<string>(SKY_RALLY_STAMPS.map((s) => s.id));

export function getSkyWorldState(): SkyWorldState {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return cloneDefault();
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefault();
    const parsed = JSON.parse(raw) as Partial<SkyWorldState>;
    return {
      berries: typeof parsed.berries === 'number' ? Math.max(0, parsed.berries) : 0,
      berriesTraded: typeof parsed.berriesTraded === 'number' ? Math.max(0, parsed.berriesTraded) : 0,
      discoveredIslets: Array.isArray(parsed.discoveredIslets) ? parsed.discoveredIslets.filter((v): v is string => typeof v === 'string') : [],
      openedChests: Array.isArray(parsed.openedChests) ? parsed.openedChests.filter((v): v is string => typeof v === 'string') : [],
      vistasEnjoyed: Array.isArray(parsed.vistasEnjoyed) ? parsed.vistasEnjoyed.filter((v): v is string => typeof v === 'string') : [],
      scoutStampClaimed: Boolean(parsed.scoutStampClaimed),
      rumorIndex: typeof parsed.rumorIndex === 'number' ? Math.max(0, parsed.rumorIndex) : 0,
      starlightShards: typeof parsed.starlightShards === 'number' ? Math.max(0, parsed.starlightShards) : 0,
      resonanceStage: typeof parsed.resonanceStage === 'number' ? Math.max(0, Math.min(3, parsed.resonanceStage)) : 0,
      fountainVaultOpened: Boolean(parsed.fountainVaultOpened),
      cloudFishCaught: Array.isArray(parsed.cloudFishCaught) ? parsed.cloudFishCaught.filter((v): v is string => typeof v === 'string') : [],
      cloudFishCount: typeof parsed.cloudFishCount === 'number' ? Math.max(0, parsed.cloudFishCount) : 0,
      skyWalkerAuraOwned: Boolean(parsed.skyWalkerAuraOwned),
      skyWalkerAuraActive: Boolean(parsed.skyWalkerAuraActive),
      rallyStamps: Array.isArray(parsed.rallyStamps)
        ? parsed.rallyStamps.filter((v): v is SkyRallyStampId => typeof v === 'string' && VALID_RALLY_SET.has(v))
        : [],
      partnerReactionsSeen: Array.isArray(parsed.partnerReactionsSeen)
        ? parsed.partnerReactionsSeen.filter((v): v is string => typeof v === 'string')
        : [],
    };
  } catch {
    return cloneDefault();
  }
}

function saveSkyWorldState(state: SkyWorldState): SkyWorldState {
  if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      window.dispatchEvent(new CustomEvent('sky:world-updated', { detail: state }));
    } catch {
      // Ignore storage quota errors
    }
  }
  return state;
}

export function harvestSkyBerries(): { gained: number; state: SkyWorldState } {
  const st = getSkyWorldState();
  if (st.berries >= MAX_CARRIED_BERRIES) {
    return { gained: 0, state: st };
  }
  const gained = Math.min(2, MAX_CARRIED_BERRIES - st.berries);
  st.berries += gained;
  return { gained, state: saveSkyWorldState(st) };
}

export function tradeSkyBerryForTea(): { ok: boolean; state: SkyWorldState } {
  const st = getSkyWorldState();
  if (st.berries <= 0) {
    return { ok: false, state: st };
  }
  st.berries -= 1;
  st.berriesTraded += 1;
  return { ok: true, state: saveSkyWorldState(st) };
}

export function recordSkyVista(vistaId: string): { firstTime: boolean; state: SkyWorldState } {
  const st = getSkyWorldState();
  const firstTime = !st.vistasEnjoyed.includes(vistaId);
  if (firstTime) {
    st.vistasEnjoyed.push(vistaId);
    saveSkyWorldState(st);
  }
  return { firstTime, state: st };
}

export function recordSatelliteDiscovery(isletId: string): { firstTime: boolean; state: SkyWorldState } {
  const st = getSkyWorldState();
  const firstTime = !st.discoveredIslets.includes(isletId);
  if (firstTime) {
    st.discoveredIslets.push(isletId);
    saveSkyWorldState(st);
  }
  return { firstTime, state: st };
}

export function claimSatelliteChest(chestId: string): { alreadyOpened: boolean; state: SkyWorldState } {
  const st = getSkyWorldState();
  if (st.openedChests.includes(chestId)) {
    return { alreadyOpened: true, state: st };
  }
  st.openedChests.push(chestId);
  return { alreadyOpened: false, state: saveSkyWorldState(st) };
}

export function nextSkyRumor(): { rumor: string; index: number; state: SkyWorldState } {
  const st = getSkyWorldState();
  const nextIdx = (st.rumorIndex + 1) % SKY_CASTLE_RUMORS.length;
  st.rumorIndex = nextIdx;
  saveSkyWorldState(st);
  return { rumor: SKY_CASTLE_RUMORS[nextIdx], index: nextIdx, state: st };
}

export function claimSkyScoutStamp(): { claimedNow: boolean; state: SkyWorldState } {
  const st = getSkyWorldState();
  if (st.scoutStampClaimed) {
    return { claimedNow: false, state: st };
  }
  st.scoutStampClaimed = true;
  return { claimedNow: true, state: saveSkyWorldState(st) };
}

export function collectStarlightShardState(): { state: SkyWorldState } {
  const st = getSkyWorldState();
  st.starlightShards += 1;
  return { state: saveSkyWorldState(st) };
}

export function spendStarlightShards(cost: number): { ok: boolean; state: SkyWorldState } {
  const st = getSkyWorldState();
  if (st.starlightShards < cost) {
    return { ok: false, state: st };
  }
  st.starlightShards -= cost;
  return { ok: true, state: saveSkyWorldState(st) };
}

export function advanceResonanceNode(nodeStep: 1 | 2 | 3): {
  status: 'advanced' | 'already_done' | 'wrong_order' | 'completed';
  stage: number;
  state: SkyWorldState;
} {
  const st = getSkyWorldState();
  if (st.resonanceStage >= nodeStep) {
    return { status: 'already_done', stage: st.resonanceStage, state: st };
  }
  if (st.resonanceStage + 1 !== nodeStep) {
    return { status: 'wrong_order', stage: st.resonanceStage, state: st };
  }
  st.resonanceStage = nodeStep;
  const saved = saveSkyWorldState(st);
  return {
    status: nodeStep === 3 ? 'completed' : 'advanced',
    stage: saved.resonanceStage,
    state: saved,
  };
}

export function openFountainVault(): { openedNow: boolean; state: SkyWorldState } {
  const st = getSkyWorldState();
  if (st.resonanceStage < 3 || st.fountainVaultOpened) {
    return { openedNow: false, state: st };
  }
  st.fountainVaultOpened = true;
  return { openedNow: true, state: saveSkyWorldState(st) };
}

export function recordCloudFishCatch(fishId: string): { firstDiscovery: boolean; state: SkyWorldState } {
  const st = getSkyWorldState();
  const firstDiscovery = !st.cloudFishCaught.includes(fishId);
  if (firstDiscovery) {
    st.cloudFishCaught.push(fishId);
  }
  st.cloudFishCount += 1;
  return { firstDiscovery, state: saveSkyWorldState(st) };
}

export function awardRallyStamp(stampId: SkyRallyStampId): {
  awardedNow: boolean;
  justCompletedRally: boolean;
  state: SkyWorldState;
} {
  const st = getSkyWorldState();
  if (st.rallyStamps.includes(stampId)) {
    return { awardedNow: false, justCompletedRally: false, state: st };
  }
  st.rallyStamps.push(stampId);
  let justCompletedRally = false;
  if (st.rallyStamps.length >= SKY_RALLY_STAMPS.length && !st.skyWalkerAuraOwned) {
    st.skyWalkerAuraOwned = true;
    st.skyWalkerAuraActive = true;
    justCompletedRally = true;
  }
  return { awardedNow: true, justCompletedRally, state: saveSkyWorldState(st) };
}

export function unlockSkyWalkerAura(activate = true): SkyWorldState {
  const st = getSkyWorldState();
  st.skyWalkerAuraOwned = true;
  if (activate) st.skyWalkerAuraActive = true;
  return saveSkyWorldState(st);
}

export function toggleSkyWalkerAura(): { active: boolean; owned: boolean; state: SkyWorldState } {
  const st = getSkyWorldState();
  if (!st.skyWalkerAuraOwned) {
    return { active: false, owned: false, state: st };
  }
  st.skyWalkerAuraActive = !st.skyWalkerAuraActive;
  const saved = saveSkyWorldState(st);
  return { active: saved.skyWalkerAuraActive, owned: true, state: saved };
}

export function markPartnerReactionSeen(spotId: string): boolean {
  const st = getSkyWorldState();
  if (st.partnerReactionsSeen.includes(spotId)) return false;
  st.partnerReactionsSeen.push(spotId);
  saveSkyWorldState(st);
  return true;
}

export function syncRallyStampsFromPlumes(plumes: {
  sovereignty?: boolean;
  gale?: boolean;
  thrust?: boolean;
  hearth?: boolean;
  starlight?: boolean;
  radiance?: boolean;
}): { added: SkyRallyStampId[]; justCompletedRally: boolean; state: SkyWorldState } {
  const st = getSkyWorldState();
  const mapping: ReadonlyArray<[boolean | undefined, SkyRallyStampId]> = [
    [plumes.sovereignty, 'citadel'],
    [plumes.gale, 'windmill'],
    [plumes.thrust, 'workshop'],
    [plumes.hearth, 'inn'],
    [plumes.starlight, 'observatory'],
    [plumes.radiance, 'chapel'],
  ];
  const added: SkyRallyStampId[] = [];
  for (const [hasPlume, id] of mapping) {
    if (hasPlume && !st.rallyStamps.includes(id)) {
      st.rallyStamps.push(id);
      added.push(id);
    }
  }
  let justCompletedRally = false;
  if (st.rallyStamps.length >= SKY_RALLY_STAMPS.length && !st.skyWalkerAuraOwned) {
    st.skyWalkerAuraOwned = true;
    st.skyWalkerAuraActive = true;
    justCompletedRally = true;
  }
  if (added.length > 0 || justCompletedRally) {
    return { added, justCompletedRally, state: saveSkyWorldState(st) };
  }
  return { added, justCompletedRally, state: st };
}
