import { getKingdomWorldState, recordKingdomFishCatch } from './kingdomWorldState';

export interface CanalFishSpec {
  id: string;
  name: string;
  icon: string;
  rarity: 'Common' | 'Uncommon' | 'Rare' | 'Mythic';
  value: number;
  lore: string;
}

export const ROYAL_CANAL_FISH_TABLE: ReadonlyArray<CanalFishSpec> = [
  {
    id: 'avalon-koi',
    name: 'Royal Avalon Koi',
    icon: '🐠',
    rarity: 'Common',
    value: 115,
    lore: 'Crimson-and-ivory ornamental carp bred in the sunlit moats surrounding Royal Castle.',
  },
  {
    id: 'silver-trout',
    name: 'Moat Silver Trout',
    icon: '🐟',
    rarity: 'Common',
    value: 135,
    lore: 'Swift gleaming trout fed by cool northern culvert springs rushing under North Drawbridge.',
  },
  {
    id: 'canal-perch',
    name: 'Emerald Canal Perch',
    icon: '🌿',
    rarity: 'Uncommon',
    value: 225,
    lore: 'Shimmers in mossy stone sluiceways along West Forge Canal and Whispering Glade brook.',
  },
  {
    id: 'gilded-sturgeon',
    name: 'Gilded Keep Sturgeon',
    icon: '🐡',
    rarity: 'Rare',
    value: 360,
    lore: 'Armored golden-scuted bottom dweller prized by Griffin Tavern master chefs.',
  },
  {
    id: 'sapphire-carp',
    name: 'Sapphire Crown Carp',
    icon: '💎',
    rarity: 'Rare',
    value: 440,
    lore: 'Its azure crown crest glitters whenever Excalibur Shrine reflects across the waterways.',
  },
  {
    id: 'sovereign-arowana',
    name: 'Mythic Avalon Arowana',
    icon: '🐉',
    rarity: 'Mythic',
    value: 720,
    lore: 'A legendary golden river dragonette seen only by keepers of the quiet canal piers.',
  },
];

export interface KingdomPartnerReactionSpot {
  id: 'excalibur' | 'rose-garden' | 'jousting' | 'tavern-terrace';
  emote: string;
  title: string;
  message: string;
  contains: (x: number, y: number) => boolean;
}

export const KINGDOM_PARTNER_REACTION_SPOTS: ReadonlyArray<KingdomPartnerReactionSpot> = [
  {
    id: 'excalibur',
    emote: '⚔️',
    title: 'Excalibur Shrine',
    message: 'Your partner stands in awe beside the luminous sword set inside Avalon’s octagonal shrine!',
    contains: (x, y) => x >= 46 && x <= 53 && y >= 47 && y <= 55,
  },
  {
    id: 'rose-garden',
    emote: '🌹',
    title: 'Castle Rose Gardens',
    message: 'Your partner admires the blooming crimson roses and spouting Tier-3 castle fountains!',
    contains: (x, y) => ((x >= 34 && x <= 37) || (x >= 62 && x <= 65)) && y >= 20 && y <= 28,
  },
  {
    id: 'jousting',
    emote: '🐎',
    title: 'Royal Jousting Lists',
    message: 'Your partner cheers enthusiastically as mounted knights charge along the tilting barrier!',
    contains: (x, y) => x >= 14 && x <= 35 && y >= 76 && y <= 84,
  },
  {
    id: 'tavern-terrace',
    emote: '🍺',
    title: 'Golden Griffin Terrace',
    message: 'Your partner’s ears perk up at warm stew aromas drifting from Golden Griffin Tavern!',
    contains: (x, y) => x >= 72 && x <= 86 && y >= 29 && y <= 32,
  },
];

export interface KingdomDynamicFxSnapshot {
  joustingActive: boolean;
  joustingRemainingMs: number;
  paradeActive: boolean;
  paradeRemainingMs: number;
  paradeProgress: number;
  caravanActive: boolean;
  caravanRemainingMs: number;
  caravanProgress: number;
  sovereignAuraActive: boolean;
  openedChests: ReadonlyArray<string>;
}

const AUTO_CYCLE_INTERVAL_MS = 120_000;

class KingdomEventController {
  private joustingEndAt = 0;
  private paradeStartAt = 0;
  private paradeEndAt = 0;
  private caravanStartAt = 0;
  private caravanEndAt = 0;
  private lastAutoCycleSlot = -1;
  private lastNotifySig = '';

  private emitUpdate(): void {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('kingdom:events-updated', { detail: this.getSnapshot() }));
    }
  }

  public isJoustingActive(now = Date.now()): boolean {
    return now < this.joustingEndAt;
  }

  public isParadeActive(now = Date.now()): boolean {
    return now < this.paradeEndAt;
  }

  public isCaravanActive(now = Date.now()): boolean {
    return now < this.caravanEndAt;
  }

  public hasAnyEventActive(now = Date.now()): boolean {
    return this.isJoustingActive(now) || this.isParadeActive(now) || this.isCaravanActive(now);
  }

  public triggerJoustingTournament(durationSec = 50, now = Date.now()): void {
    this.joustingEndAt = now + Math.max(12, durationSec) * 1000;
    this.emitUpdate();
  }

  public triggerRoyalParade(durationSec = 55, now = Date.now()): void {
    this.paradeStartAt = now;
    this.paradeEndAt = now + Math.max(12, durationSec) * 1000;
    this.emitUpdate();
  }

  public triggerTravellingCaravan(durationSec = 85, now = Date.now()): void {
    this.caravanStartAt = now;
    this.caravanEndAt = now + Math.max(15, durationSec) * 1000;
    this.emitUpdate();
  }

  public clearAllEvents(): void {
    this.joustingEndAt = 0;
    this.paradeStartAt = 0;
    this.paradeEndAt = 0;
    this.caravanStartAt = 0;
    this.caravanEndAt = 0;
    this.emitUpdate();
  }

  public rollCanalFish(pier: 'west-canal' | 'east-canal'): {
    fish: CanalFishSpec;
    firstDiscovery: boolean;
    totalCaught: number;
  } {
    const r = Math.random();
    let fish: CanalFishSpec;
    if (pier === 'east-canal') {
      if (r > 0.91) fish = ROYAL_CANAL_FISH_TABLE[5];
      else if (r > 0.74) fish = ROYAL_CANAL_FISH_TABLE[4];
      else if (r > 0.52) fish = ROYAL_CANAL_FISH_TABLE[3];
      else if (r > 0.28) fish = ROYAL_CANAL_FISH_TABLE[2];
      else fish = ROYAL_CANAL_FISH_TABLE[1];
    } else {
      if (r > 0.92) fish = ROYAL_CANAL_FISH_TABLE[5];
      else if (r > 0.76) fish = ROYAL_CANAL_FISH_TABLE[3];
      else if (r > 0.52) fish = ROYAL_CANAL_FISH_TABLE[2];
      else if (r > 0.26) fish = ROYAL_CANAL_FISH_TABLE[1];
      else fish = ROYAL_CANAL_FISH_TABLE[0];
    }
    const { firstDiscovery, state } = recordKingdomFishCatch(fish.id);
    return { fish, firstDiscovery, totalCaught: state.canalFishCount };
  }

  public tick(now = Date.now()): void {
    const anyActive = this.hasAnyEventActive(now);
    const slot = Math.floor(now / AUTO_CYCLE_INTERVAL_MS);
    if (!anyActive && slot !== this.lastAutoCycleSlot) {
      this.lastAutoCycleSlot = slot;
      const cycle = slot % 3;
      if (cycle === 0) {
        this.triggerJoustingTournament(45, now);
      } else if (cycle === 1) {
        this.triggerRoyalParade(50, now);
      } else {
        this.triggerTravellingCaravan(75, now);
      }
    }

    const sig = `${this.isJoustingActive(now)}:${this.isParadeActive(now)}:${this.isCaravanActive(now)}`;
    if (sig !== this.lastNotifySig) {
      this.lastNotifySig = sig;
      this.emitUpdate();
    }
  }

  public getSnapshot(now = Date.now()): KingdomDynamicFxSnapshot {
    const world = getKingdomWorldState();
    const joustingActive = this.isJoustingActive(now);
    const paradeActive = this.isParadeActive(now);
    const caravanActive = this.isCaravanActive(now);

    const pDur = Math.max(1, this.paradeEndAt - this.paradeStartAt);
    const paradeProgress = paradeActive ? Math.max(0, Math.min(1, (now - this.paradeStartAt) / pDur)) : 0;

    const cDur = Math.max(1, this.caravanEndAt - this.caravanStartAt);
    const caravanProgress = caravanActive ? Math.max(0, Math.min(1, (now - this.caravanStartAt) / cDur)) : 0;

    return {
      joustingActive,
      joustingRemainingMs: joustingActive ? Math.max(0, this.joustingEndAt - now) : 0,
      paradeActive,
      paradeRemainingMs: paradeActive ? Math.max(0, this.paradeEndAt - now) : 0,
      paradeProgress,
      caravanActive,
      caravanRemainingMs: caravanActive ? Math.max(0, this.caravanEndAt - now) : 0,
      caravanProgress,
      sovereignAuraActive: world.sovereignAuraOwned && world.sovereignAuraActive,
      openedChests: world.openedChests,
    };
  }
}

export const kingdomEvents = new KingdomEventController();
