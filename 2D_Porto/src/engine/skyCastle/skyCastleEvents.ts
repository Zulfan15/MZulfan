import {
  collectStarlightShardState,
  getSkyWorldState,
  recordCloudFishCatch,
} from './skyCastleWorldState';

export interface StarlightShard {
  id: string;
  x: number;
  y: number;
  collected: boolean;
  expiresAt: number;
}

export interface SkyDynamicFxSnapshot {
  starfallActive: boolean;
  starfallRemainingMs: number;
  shards: ReadonlyArray<StarlightShard>;
  goldenGustActive: boolean;
  goldenGustRemainingMs: number;
  merchantActive: boolean;
  merchantRemainingMs: number;
  /** 0..1 normalized docking lifecycle (approaches 0..0.12, moored 0.12..0.88, departs 0.88..1) */
  merchantProgress: number;
  resonanceStage: number;
  fountainVaultOpened: boolean;
  skyWalkerAuraActive: boolean;
}

export interface CloudFishSpec {
  id: string;
  name: string;
  icon: string;
  rarity: 'Common' | 'Uncommon' | 'Rare' | 'Mythic';
  value: number;
  lore: string;
}

export const SKY_CLOUD_FISH_TABLE: ReadonlyArray<CloudFishSpec> = [
  {
    id: 'cumulus-koi',
    name: 'Cumulus Ribbon Koi',
    icon: '🐠',
    rarity: 'Common',
    value: 120,
    lore: 'A pearlescent sky-carp that swims gracefully along sun-warmed cloud currents.',
  },
  {
    id: 'zephyr-eel',
    name: 'Zephyr Needle-Eel',
    icon: '🐍',
    rarity: 'Common',
    value: 145,
    lore: 'Crackles lightly with stratospheric static when lifted above wooden piers.',
  },
  {
    id: 'aether-nautilus',
    name: 'Aether Shell Nautilus',
    icon: '🐚',
    rarity: 'Uncommon',
    value: 240,
    lore: 'An ancient floating mollusk whose spiral shell hums at Upper Windmill pitch.',
  },
  {
    id: 'starlight-drifter',
    name: 'Starlight Glass Drifter',
    icon: '✨',
    rarity: 'Rare',
    value: 380,
    lore: 'Translucent sky-tetra said to condense directly from Observatory meteor dust.',
  },
  {
    id: 'nimbus-ray',
    name: 'Royal Nimbus Manta',
    icon: '🪽',
    rarity: 'Rare',
    value: 460,
    lore: 'Glides silently beneath Sapphire Chapel waterfalls, trailing azure sparkles.',
  },
  {
    id: 'cloud-pearl-oyster',
    name: 'Sovereign Sky-Pearl Clam',
    icon: '🦪',
    rarity: 'Mythic',
    value: 750,
    lore: 'Holds a condensed droplet of the original Avalon Cloud Sea inside its golden hinge.',
  },
];

export interface SkyPartnerReactionSpot {
  id: 'overlook' | 'plaza' | 'garden' | 'citadel';
  emote: string;
  title: string;
  message: string;
  contains: (x: number, y: number) => boolean;
}

export const SKY_PARTNER_REACTION_SPOTS: ReadonlyArray<SkyPartnerReactionSpot> = [
  {
    id: 'overlook',
    emote: '✨',
    title: 'West Scenic Overlook',
    message: 'Your partner gazes across the sunlit cumulus sea toward Beacon Isle with sparkling eyes!',
    contains: (x, y) => x <= 5 && y >= 55 && y <= 59,
  },
  {
    id: 'plaza',
    emote: '💙',
    title: 'Crystal Plaza',
    message: 'Your partner dances happily around the levitating Azure Crystal Fountain!',
    contains: (x, y) => x >= 36 && x <= 44 && y >= 36 && y <= 44,
  },
  {
    id: 'garden',
    emote: '🍓',
    title: 'Sky-Berry Garden',
    message: 'Your partner sniffs the dew-sweet Sky-Berries beside Cloudhaven Inn!',
    contains: (x, y) => x >= 7 && x <= 12 && y >= 52 && y <= 57,
  },
  {
    id: 'citadel',
    emote: '👑',
    title: 'Sky Citadel Forecourt',
    message: 'Your partner stands tall in salute before the sapphire spires of Sky Citadel!',
    contains: (x, y) => x >= 37 && x <= 42 && y >= 18 && y <= 23,
  },
];

export interface SkyPanoramaWaypoint {
  x: number;
  y: number;
  label: string;
}

export const SKY_PANORAMA_WAYPOINTS: ReadonlyArray<SkyPanoramaWaypoint> = [
  { x: 40, y: 40, label: 'Celestial Crystal Plaza' },
  { x: 40, y: 15, label: 'White Marble Sky Citadel' },
  { x: 65, y: 33, label: 'Golden Astral Observatory' },
  { x: 67, y: 63, label: 'Radiant 9-Spire Sky Chapel' },
  { x: 40, y: 71, label: 'Winged South Triumphal Gate' },
  { x: 13, y: 50, label: 'West Archipelago & Cloudhaven Inn' },
  { x: 10, y: 27, label: 'Upper Cloud Windmill & Summit Isles' },
];

const SHARD_CANDIDATES: ReadonlyArray<{ id: string; x: number; y: number }> = [
  { id: 'shard-plaza-w', x: 35, y: 40 },
  { id: 'shard-plaza-e', x: 45, y: 40 },
  { id: 'shard-plaza-n', x: 40, y: 34 },
  { id: 'shard-citadel', x: 34, y: 21 },
  { id: 'shard-obs', x: 63, y: 37 },
  { id: 'shard-chapel', x: 63, y: 67 },
  { id: 'shard-west', x: 15, y: 39 },
  { id: 'shard-inn', x: 14, y: 57 },
];

const AUTO_CYCLE_INTERVAL_MS = 110_000;

class SkyCastleEventController {
  private starfallEndAt = 0;
  private goldenGustEndAt = 0;
  private merchantStartAt = 0;
  private merchantEndAt = 0;
  private shards: StarlightShard[] = [];
  private lastAutoCycleSlot = -1;
  private lastNotifySig = '';

  private emitUpdate(): void {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sky:events-updated', { detail: this.getSnapshot() }));
    }
  }

  public isStarfallActive(now = Date.now()): boolean {
    return now < this.starfallEndAt;
  }

  public isGoldenGustActive(now = Date.now()): boolean {
    return now < this.goldenGustEndAt;
  }

  public isMerchantActive(now = Date.now()): boolean {
    return now < this.merchantEndAt;
  }

  public triggerStarfall(durationSec = 45, now = Date.now()): StarlightShard[] {
    this.starfallEndAt = now + Math.max(10, durationSec) * 1000;
    // Rotate 5 distinct walkable shard coordinates deterministically by seed
    const offset = Math.floor(now / 1000) % SHARD_CANDIDATES.length;
    const picked: StarlightShard[] = [];
    for (let i = 0; i < 5; i++) {
      const c = SHARD_CANDIDATES[(offset + i * 2) % SHARD_CANDIDATES.length];
      if (!picked.some((s) => s.id === c.id)) {
        picked.push({
          id: c.id,
          x: c.x,
          y: c.y,
          collected: false,
          expiresAt: this.starfallEndAt,
        });
      }
    }
    this.shards = picked;
    this.emitUpdate();
    return this.shards;
  }

  public triggerGoldenGust(durationSec = 45, now = Date.now()): void {
    this.goldenGustEndAt = now + Math.max(10, durationSec) * 1000;
    this.emitUpdate();
  }

  public triggerSkyMerchant(durationSec = 90, now = Date.now()): void {
    this.merchantStartAt = now;
    this.merchantEndAt = now + Math.max(15, durationSec) * 1000;
    this.emitUpdate();
  }

  public clearAllEvents(): void {
    this.starfallEndAt = 0;
    this.goldenGustEndAt = 0;
    this.merchantStartAt = 0;
    this.merchantEndAt = 0;
    this.shards = [];
    this.emitUpdate();
  }

  public collectShardNear(px: number, py: number, now = Date.now()): {
    collected: boolean;
    shard?: StarlightShard;
    totalShards: number;
  } {
    if (!this.isStarfallActive(now)) {
      return { collected: false, totalShards: getSkyWorldState().starlightShards };
    }
    const target = this.shards.find(
      (s) => !s.collected && now < s.expiresAt && Math.abs(s.x - px) <= 1 && Math.abs(s.y - py) <= 1
    );
    if (!target) {
      return { collected: false, totalShards: getSkyWorldState().starlightShards };
    }
    target.collected = true;
    const { state } = collectStarlightShardState();
    this.emitUpdate();
    return { collected: true, shard: target, totalShards: state.starlightShards };
  }

  public rollCloudFish(spot: 'overlook' | 'chapel-pool'): {
    fish: CloudFishSpec;
    firstDiscovery: boolean;
    totalCaught: number;
  } {
    const r = Math.random();
    let fish: CloudFishSpec;
    if (spot === 'chapel-pool') {
      if (r > 0.90) fish = SKY_CLOUD_FISH_TABLE[5];
      else if (r > 0.72) fish = SKY_CLOUD_FISH_TABLE[4];
      else if (r > 0.50) fish = SKY_CLOUD_FISH_TABLE[3];
      else if (r > 0.28) fish = SKY_CLOUD_FISH_TABLE[2];
      else fish = SKY_CLOUD_FISH_TABLE[0];
    } else {
      if (r > 0.93) fish = SKY_CLOUD_FISH_TABLE[5];
      else if (r > 0.78) fish = SKY_CLOUD_FISH_TABLE[3];
      else if (r > 0.55) fish = SKY_CLOUD_FISH_TABLE[2];
      else if (r > 0.28) fish = SKY_CLOUD_FISH_TABLE[1];
      else fish = SKY_CLOUD_FISH_TABLE[0];
    }
    const { firstDiscovery, state } = recordCloudFishCatch(fish.id);
    return { fish, firstDiscovery, totalCaught: state.cloudFishCount };
  }

  public tick(now = Date.now()): void {
    // Expire shards once Starfall ends
    if (now >= this.starfallEndAt && this.shards.length > 0) {
      this.shards = [];
    }

    // Gentle periodic living world rotation if no event is currently active
    const anyActive =
      this.isStarfallActive(now) || this.isGoldenGustActive(now) || this.isMerchantActive(now);
    const slot = Math.floor(now / AUTO_CYCLE_INTERVAL_MS);
    if (!anyActive && slot !== this.lastAutoCycleSlot) {
      this.lastAutoCycleSlot = slot;
      const cycle = slot % 3;
      if (cycle === 0) {
        this.triggerGoldenGust(35, now);
      } else if (cycle === 1) {
        this.triggerSkyMerchant(65, now);
      } else {
        this.triggerStarfall(40, now);
      }
    }

    const sig = `${this.isStarfallActive(now)}:${this.isGoldenGustActive(now)}:${this.isMerchantActive(now)}:${this.shards.filter((s) => !s.collected).length}`;
    if (sig !== this.lastNotifySig) {
      this.lastNotifySig = sig;
      this.emitUpdate();
    }
  }

  public getSnapshot(now = Date.now()): SkyDynamicFxSnapshot {
    const world = getSkyWorldState();
    const starfallActive = this.isStarfallActive(now);
    const goldenGustActive = this.isGoldenGustActive(now);
    const merchantActive = this.isMerchantActive(now);
    const mDur = Math.max(1, this.merchantEndAt - this.merchantStartAt);
    const merchantProgress = merchantActive
      ? Math.max(0, Math.min(1, (now - this.merchantStartAt) / mDur))
      : 0;
    return {
      starfallActive,
      starfallRemainingMs: starfallActive ? Math.max(0, this.starfallEndAt - now) : 0,
      shards: starfallActive ? this.shards.filter((s) => !s.collected && now < s.expiresAt) : [],
      goldenGustActive,
      goldenGustRemainingMs: goldenGustActive ? Math.max(0, this.goldenGustEndAt - now) : 0,
      merchantActive,
      merchantRemainingMs: merchantActive ? Math.max(0, this.merchantEndAt - now) : 0,
      merchantProgress,
      resonanceStage: world.resonanceStage,
      fountainVaultOpened: world.fountainVaultOpened,
      skyWalkerAuraActive: world.skyWalkerAuraOwned && world.skyWalkerAuraActive,
    };
  }
}

export const skyEvents = new SkyCastleEventController();
