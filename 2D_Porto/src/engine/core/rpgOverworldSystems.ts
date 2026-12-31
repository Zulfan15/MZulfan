import type { BubbleAction, TownEngine } from '../TownEngine';
import { DIRS, Tile } from '../types';
import { TILE_SIZE, drawCharacter } from '../sprites';
import { sfx } from '../../game/sfx';
import { gameStore } from '../../game/store';
import {
  ROUTE_TRAINERS,
  TOWN_CITIZENS,
  ROAMING_LEGENDARY_SPOTS,
  getTownZoneAt,
  getFollowerBiomeReaction,
  type RouteTrainer,
  type TownCitizen,
  type TownZoneInfo,
} from '../../game/pokemonRpgData';
import {
  HIDDEN_POKEBALL_ITEMS,
  getFoundHiddenPokeballs,
} from '../world/townGeography';
import {
  CITIZEN_COMPANIONS,
  buildCitizenInteraction,
  getCitizenOverheadStatus,
  getCitizenProximityEmote,
  type CitizenContextSnapshot,
  type CitizenHostActions,
} from '../../game/citizenSystems';
import { kingdomEvents } from '../kingdom/kingdomEvents';
import {
  findBubblingFishingSpotNear,
  getPlayerRodTier,
  incrementFishingChain,
  resetFishingChain,
  rollCoralCoastFishingEncounter,
} from '../../game/coralCoast/coralCoastOcean';

interface GrassLeafParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

interface FishingState {
  phase: 'waiting' | 'bite';
  bobberX: number;
  bobberY: number;
  timer: number;
  biteWindow: number;
  isBubbling: boolean;
}

interface DowsingState {
  timer: number;
  maxTimer: number;
  angle: number;
  distTiles: number;
  foundAny: boolean;
}

interface TrainerAlertState {
  trainer: RouteTrainer;
  timer: number;
}

export class RpgOverworldController {
  private lastZoneId = '';
  private grassLeaves: GrassLeafParticle[] = [];
  private fishing: FishingState | null = null;
  private dowsing: DowsingState | null = null;
  private trainerAlert: TrainerAlertState | null = null;
  private roamingIndex = 0;
  private roamingTimer = 0;

  public getCurrentZone(engine: TownEngine): TownZoneInfo {
    return getTownZoneAt(engine.playerPos.x, engine.playerPos.y);
  }

  public getRoamingSpot() {
    return ROAMING_LEGENDARY_SPOTS[this.roamingIndex % ROAMING_LEGENDARY_SPOTS.length];
  }

  public isFishing(): boolean {
    return this.fishing !== null;
  }

  public hasActiveAlert(): boolean {
    return this.trainerAlert !== null;
  }

  public cancelFishing() {
    this.fishing = null;
  }

  public spawnGrassRustle(tileX: number, tileY: number) {
    const cx = tileX * TILE_SIZE + 8;
    const cy = tileY * TILE_SIZE + 12;
    const colors = ['#4ade80', '#22c55e', '#86efac', '#15803d'];
    for (let i = 0; i < 8; i++) {
      const ang = -Math.PI + (Math.PI * i) / 7 + (Math.random() - 0.5) * 0.35;
      const spd = 0.5 + Math.random() * 0.9;
      this.grassLeaves.push({
        x: cx + (Math.random() - 0.5) * 8,
        y: cy + (Math.random() - 0.5) * 4,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.45,
        life: 0,
        maxLife: 18 + Math.floor(Math.random() * 10),
        color: colors[i % colors.length],
      });
    }
  }

  public checkZoneTransition(engine: TownEngine, silent = false) {
    if (engine.currentScene === 'dark-castle') {
      const px = engine.playerPos.x;
      const py = engine.playerPos.y;
      const darkZone =
        py <= 11 && px >= 19 && px <= 29
          ? { id: 'dark:gate', name: 'Abyssal Rift Gate', subtitle: 'Return Portal to File Island', icon: '🌀', accent: '#e879f9' }
          : px <= 15 && py <= 25
            ? { id: 'dark:cathedral', name: 'Shadow Cathedral Ward', subtitle: 'Northwest Obsidian Basilica', icon: '⛪', accent: '#a855f7' }
            : px >= 34 && py <= 25
              ? { id: 'dark:forge', name: 'Crimson Reactor Forge', subtitle: 'Northeast Magitech Foundry', icon: '🔥', accent: '#f97316' }
              : px >= 16 && px <= 32 && py >= 15 && py <= 29
                ? { id: 'dark:obelisk', name: 'Obsidian Obelisk Caldera', subtitle: 'Heart of the Molten Rift', icon: '🔮', accent: '#c084fc' }
                : px >= 21 && px <= 27 && py >= 46
                  ? { id: 'dark:overlook', name: 'Abyssal Overlook Balcony', subtitle: 'Southern Void Parapet', icon: '🌑', accent: '#f43f5e' }
                  : px <= 21 && py >= 31
                    ? { id: 'dark:manor', name: 'Blood Manor & Graveyard', subtitle: 'Southwest Keep & Whispering Tombs', icon: '🏰', accent: '#ef4444' }
                    : px >= 28 && py >= 31
                      ? { id: 'dark:vault', name: 'Chained Chrono Vault', subtitle: 'Southeast Clockwork Sanctum', icon: '⏳', accent: '#fbbf24' }
                      : { id: 'dark:boulevard', name: 'South Abyssal Boulevard', subtitle: 'Grand Causeway of Dark Castle', icon: '🕯️', accent: '#a855f7' };

      if (darkZone.id === this.lastZoneId) return;
      const prev = this.lastZoneId;
      this.lastZoneId = darkZone.id;
      if (typeof window !== 'undefined') {
        if (!silent && prev !== '') {
          window.dispatchEvent(new CustomEvent('town:zone-changed', { detail: darkZone }));
        } else if (prev === '') {
          window.dispatchEvent(new CustomEvent('town:zone-init', { detail: darkZone }));
        }
      }
      return;
    }
    if (engine.currentScene === 'digimon') {
      const px = engine.playerPos.x;
      const py = engine.playerPos.y;
      const digiZone =
        px >= 44 && px <= 56 && py >= 44 && py <= 56
          ? { id: 'digi:city', name: 'File City & World Tree Yggdrasil', subtitle: 'Digital Continent Sanctuary Hub', icon: '🌳', accent: '#eab308' }
          : px < 50 && py < 50
            ? { id: 'digi:flame', name: 'Obsidian Dragon Citadel', subtitle: 'Mount Infinity Volcanic Highlands', icon: '🌋', accent: '#ea580c' }
            : px >= 50 && py < 50
              ? { id: 'digi:zephyr', name: 'Skywind Aether Citadel', subtitle: 'Zephyr Highlands Wind Sanctuary', icon: '🍃', accent: '#14b8a6' }
              : px < 50 && py >= 50
                ? { id: 'digi:frost', name: 'Frostspire Aurora Citadel', subtitle: 'Freezeland Polar Peninsula', icon: '❄️', accent: '#38bdf8' }
                : { id: 'digi:celestia', name: 'Celestia Imperial Citadel', subtitle: 'Native Forest Sakura Sanctuary', icon: '🏯', accent: '#f472b6' };

      if (digiZone.id === this.lastZoneId) return;
      const prev = this.lastZoneId;
      this.lastZoneId = digiZone.id;
      if (typeof window !== 'undefined') {
        if (!silent && prev !== '') {
          window.dispatchEvent(new CustomEvent('town:zone-changed', { detail: digiZone }));
        } else if (prev === '') {
          window.dispatchEvent(new CustomEvent('town:zone-init', { detail: digiZone }));
        }
      }
      return;
    }
    if (engine.currentScene !== 'town') return;
    const zone = getTownZoneAt(engine.playerPos.x, engine.playerPos.y);
    if (zone.id === this.lastZoneId) return;
    const prev = this.lastZoneId;
    this.lastZoneId = zone.id;

    if (!silent && prev !== '') {
      window.dispatchEvent(new CustomEvent('town:zone-changed', { detail: zone }));
      if (sfx.isBgmEnabled()) {
        sfx.setBgmTheme(zone.bgm);
      }
    } else if (prev === '') {
      // Initial zone broadcast after slight delay so banner can greet cleanly
      window.dispatchEvent(new CustomEvent('town:zone-init', { detail: zone }));
    }
  }

  public getTrainerPose(engine: TownEngine, tr: RouteTrainer) {
    return engine.npcWander.getRenderPose(`route_trainer:${tr.id}`, tr.x, tr.y, tr.facing);
  }

  public getCitizenPose(engine: TownEngine, citizen: TownCitizen) {
    return engine.npcWander.getRenderPose(`town_citizen:${citizen.id}`, citizen.x, citizen.y, citizen.facing);
  }

  public findTownCitizenAt(tx: number, ty: number, engine?: TownEngine): TownCitizen | undefined {
    return TOWN_CITIZENS.find((c) => {
      if (engine) {
        const pose = this.getCitizenPose(engine, c);
        return pose.tileX === tx && pose.tileY === ty;
      }
      return c.x === tx && c.y === ty;
    });
  }

  private getCitizenContext(engine: TownEngine, state = gameStore.getState()): CitizenContextSnapshot {
    return {
      atmosphere: engine.townAtmosphere,
      weather: engine.weather,
      activeFollowerId: engine.activeFollower?.id || null,
      activeFollowerName: engine.activeFollower?.name || null,
      state,
    };
  }

  public interactTownCitizen(engine: TownEngine, citizen: TownCitizen) {
    engine.npcWander.faceToward(
      `town_citizen:${citizen.id}`,
      engine.playerPos.x,
      engine.playerPos.y,
      5
    );
    const ctx = this.getCitizenContext(engine);
    const host: CitizenHostActions = {
      claimQuest: (questId, opts) => gameStore.claimCitizenQuest(questId, opts),
      claimDaily: (dailyId, opts) => gameStore.claimCitizenDaily(dailyId, opts),
      completeTrade: (tradeId, matcher, partnerSpec) =>
        gameStore.completeCitizenTrade(tradeId, matcher, partnerSpec),
      showBubble: (speaker, text, actions) =>
        engine.callbacks.onBubble?.(speaker, text, actions),
      startTrainerBattle: (trainer) =>
        window.dispatchEvent(new CustomEvent('town:trainer-battle', { detail: { trainer } })),
      openBattleBook: (detail) =>
        window.dispatchEvent(new CustomEvent('town:open-battle-book', { detail })),
      openModal: (target) =>
        document.dispatchEvent(new CustomEvent('town:open-modal', { detail: { target } })),
      navigate: (route) => engine.callbacks.onNavigate(route),
      walkToObject: (id) => engine.walkToObject(id),
      setAtmosphere: (atmo) => engine.setAtmosphere(atmo),
      setWeather: (weather) => engine.setWeather(weather),
      grantKeyItem: (key) => gameStore.addKeyItem(key),
      triggerSparkle: (x, y, speciesId) => {
        engine.spawnFlyBurst(x, y);
        if (speciesId) engine.triggerSignatureMove(speciesId, x, y);
      },
      playSfx: (kind) => sfx[kind](),
    };
    const res = buildCitizenInteraction(citizen, ctx, host);
    sfx.select();
    engine.callbacks.onBubble?.(res.speaker, res.text, res.actions);
  }

  public checkRouteTrainerSight(engine: TownEngine): boolean {
    if (engine.currentScene !== 'town' || this.trainerAlert || engine.isRidingPokemon) return false;
    const px = engine.playerPos.x;
    const py = engine.playerPos.y;

    for (const tr of ROUTE_TRAINERS) {
      if (gameStore.isTrainerDefeated(tr.id)) continue;
      const pose = this.getTrainerPose(engine, tr);
      const dVec = DIRS[pose.dir];
      let spotted = false;
      for (let step = 1; step <= tr.sightRange; step++) {
        const sx = pose.tileX + dVec.x * step;
        const sy = pose.tileY + dVec.y * step;
        if (sx === px && sy === py) {
          spotted = true;
          break;
        }
      }
      if (spotted) {
        engine.stopMovementForEvent();
        sfx.encounter();
        this.trainerAlert = { trainer: tr, timer: 42 };
        engine.npcWander.faceToward(`route_trainer:${tr.id}`, px, py, 5);
        // Face toward trainer
        if (pose.tileX > px) engine.playerDir = 'right';
        else if (pose.tileX < px) engine.playerDir = 'left';
        else if (pose.tileY > py) engine.playerDir = 'down';
        else if (pose.tileY < py) engine.playerDir = 'up';
        engine.wake();
        return true;
      }
    }
    return false;
  }

  public findRouteTrainerAt(tx: number, ty: number, engine?: TownEngine): RouteTrainer | undefined {
    return ROUTE_TRAINERS.find((t) => {
      if (engine) {
        const pose = this.getTrainerPose(engine, t);
        return pose.tileX === tx && pose.tileY === ty;
      }
      return t.x === tx && t.y === ty;
    });
  }

  public interactRouteTrainer(engine: TownEngine, trainer: RouteTrainer) {
    engine.npcWander.faceToward(
      `route_trainer:${trainer.id}`,
      engine.playerPos.x,
      engine.playerPos.y,
      5
    );
    const defeated = gameStore.isTrainerDefeated(trainer.id);
    if (defeated) {
      sfx.select();
      engine.callbacks.onBubble?.(
        `${trainer.name} (${trainer.title}) ✅`,
        `"${trainer.defeatLine}" (You already defeated this Trainer — want a rematch?)`,
        {
          label: '⚔️ Rematch Trainer Battle!',
          onClick: () => {
            window.dispatchEvent(
              new CustomEvent('town:trainer-battle', { detail: { trainer, rematch: true } })
            );
          },
        }
      );
      return;
    }

    sfx.encounter();
    engine.callbacks.onBubble?.(
      `❗ ${trainer.name} (${trainer.title})`,
      `"${trainer.introLine}"`,
      {
        label: '⚔️ Accept Battle Challenge!',
        onClick: () => {
          window.dispatchEvent(new CustomEvent('town:trainer-battle', { detail: { trainer } }));
        },
      }
    );
  }

  public isRoamingCelebiAt(tx: number, ty: number): boolean {
    const spot = this.getRoamingSpot();
    return spot.x === tx && spot.y === ty;
  }

  public interactRoamingCelebi(engine: TownEngine) {
    const spot = this.getRoamingSpot();
    sfx.encounter();
    engine.spawnFlyBurst(spot.x, spot.y);
    const actions: BubbleAction[] = [
      {
        label: '✨ Challenge & Catch Celebi!',
        onClick: () => {
          document.dispatchEvent(
            new CustomEvent('town:wild-encounter', {
              detail: {
                habitat: 'roaming',
                forcedSpecies: 'celebi',
                superRod: true,
                zoneName: spot.name,
              },
            })
          );
          // Shift Celebi to next sanctuary after encounter
          this.advanceRoamingSpot();
        },
      },
    ];
    if (spot.id === 'ilex') {
      actions.push({ label: '⛩️ Enter Sacred Ilex Shrine', href: '/shrine', tag: 'GO' });
    } else if (spot.id === 'ember-glade') {
      actions.push({ label: '🔥 Enter Obsidian Forge', href: '/forge', tag: 'GO' });
    } else if (spot.id === 'spear') {
      actions.push({ label: '🏛️ Enter Spear Pillar', href: '/spear-pillar', tag: 'GO' });
    }
    engine.callbacks.onBubble?.(
      '✨ Roaming Legendary: Celebi!',
      `"Bi-bi-biii! 🌿✨" Celebi, Guardian of Time, paused at ${spot.name}! Battle or catch Celebi before it warps to the next sacred shrine!`,
      actions
    );
  }

  public advanceRoamingSpot() {
    this.roamingIndex = (this.roamingIndex + 1) % ROAMING_LEGENDARY_SPOTS.length;
    this.roamingTimer = 0;
    const spot = this.getRoamingSpot();
    window.dispatchEvent(
      new CustomEvent('town:roaming-moved', { detail: { spot } })
    );
  }

  public tryInteractWithFollower(engine: TownEngine, force = false): boolean {
    if (!engine.activeFollower || engine.isRidingPokemon) return false;
    const fx = engine.playerPos.x + DIRS[engine.playerDir].x;
    const fy = engine.playerPos.y + DIRS[engine.playerDir].y;
    const isFacingFollower =
      fx === engine.followerPos.x && fy === engine.followerPos.y;
    if (!force && !isFacingFollower) return false;

    const zone = this.getCurrentZone(engine);
    const reaction = getFollowerBiomeReaction(
      engine.activeFollower.name,
      zone,
      engine.townAtmosphere,
      engine.weather
    );
    engine.followerEmote = reaction.emote;
    engine.followerEmoteTime = 95;
    sfx.heal();
    const friendship = gameStore.boostLeadFriendship(8);

    // 30% chance follower finds a handy item!
    let bonusLine = '';
    if (Math.random() < 0.3) {
      if (Math.random() < 0.55) {
        gameStore.addBagItem('oran_berry', 1);
        bonusLine = ' 🍊 Your partner also found 1× Oran Berry on the ground!';
      } else {
        gameStore.addBagItem('pokeball', 1);
        bonusLine = ' 🔴 Your partner found 1× Poké Ball tucked in the bushes!';
      }
    }

    const actions = [
      {
        label: `⚡ ${engine.activeFollower.name}'s Signature Move`,
        onClick: () =>
          engine.triggerSignatureMove(
            engine.activeFollower!.id,
            engine.followerPos.x,
            engine.followerPos.y
          ),
      },
      {
        label: '🐎 Mount / Poké Ride (R)',
        onClick: () => engine.togglePokeRide(),
      },
    ];

    engine.callbacks.onBubble?.(
      `${engine.activeFollower.name} · Friendship ${friendship}/255 ${reaction.emote}`,
      `${reaction.line}${bonusLine}`,
      actions
    );
    engine.wake();
    return true;
  }

  public castOrReelFishingRod(engine: TownEngine): boolean {
    if (engine.currentScene !== 'town' && engine.currentScene !== 'kingdom') {
      window.dispatchEvent(
        new CustomEvent('town:editor-toast', {
          detail: '🎣 Fishing Rod can only be used by outdoor waters or Avalon canals!',
        })
      );
      return false;
    }

    // If currently fishing, check reel-in timing!
    if (this.fishing) {
      if (this.fishing.phase === 'bite') {
        const rodTier = getPlayerRodTier();
        const hasSuperRod = rodTier === 'super_rod';
        const isBubbling = this.fishing.isBubbling;
        const bx = this.fishing.bobberX;
        const by = this.fishing.bobberY;
        const tileX = Math.floor(bx / TILE_SIZE);
        this.fishing = null;
        sfx.catchSuccess();
        engine.spawnFlyBurst(tileX, Math.floor(by / TILE_SIZE));

        if (engine.currentScene === 'kingdom') {
          const pier = tileX < 50 ? 'west-canal' : 'east-canal';
          const { fish, firstDiscovery, totalCaught } = kingdomEvents.rollCanalFish(pier);
          gameStore.addMoney(fish.value);
          window.dispatchEvent(
            new CustomEvent('town:editor-toast', {
              detail: `${fish.icon} Caught ${fish.name}! (+₽${fish.value})`,
            })
          );
          engine.callbacks.onBubble?.(
            `${fish.icon} Caught ${fish.name}! (${fish.rarity})`,
            `${fish.lore} Rewarded +₽${fish.value} by the Royal Treasury.${firstDiscovery ? ' ✨ NEW ROYAL SPECIES LOGGED!' : ''} (Total canal fish: ${totalCaught})`
          );
          return true;
        }

        const chainRes = incrementFishingChain(isBubbling);
        const chainToast = `🎣 Chain ×${chainRes.chain}! (${rodTier.replace('_', ' ').toUpperCase()})${chainRes.shinyBuffActivated ? ' ✨ Shiny Odds Boosted!' : ''}`;
        window.dispatchEvent(new CustomEvent('town:editor-toast', { detail: chainToast }));

        // 35% chance to fish up Sunken Treasure / Loot, 65% Water Wild Battle!
        if (Math.random() < 0.35) {
          const lootPool: Array<{ key: 'pearl' | 'heart_scale' | 'nugget' | 'dome_fossil' | 'blue_shard' | 'shoal_shell'; label: string }> = [
            { key: 'pearl', label: '1× Sea Pearl 🦪 (sell ₽500 at Mart)' },
            { key: 'heart_scale', label: '1× Heart Scale 🩷 (for Move Relearner)' },
            { key: 'nugget', label: '1× Gold Nugget 🥇 (sell ₽1,000 at Mart!)' },
            { key: 'dome_fossil', label: '1× Dome Fossil 🪨 (revive at Professor Lab!)' },
            { key: 'blue_shard', label: '1× Blue Shard 🔵 (trade at Sea-Glass Arch!)' },
            { key: 'shoal_shell', label: '1× Shoal Shell 🐚 (coastal salvage!)' },
          ];
          const picked = lootPool[Math.floor(Math.random() * lootPool.length)];
          const prize = hasSuperRod ? 320 : rodTier === 'good_rod' ? 220 : 150;
          gameStore.addMoney(prize);
          gameStore.addBagItem(picked.key, 1);
          engine.callbacks.onBubble?.(
            `🎣 Sunken Underwater Treasure! (Chain ×${chainRes.chain})`,
            `You reeled in a Sunken Chest! Received ₽${prize} & ${picked.label}!`
          );
        } else if (tileX <= 20) {
          const leadLv = gameStore.getState().party[0]?.level || 16;
          const detail = rollCoralCoastFishingEncounter({
            rodTier,
            chain: chainRes.chain,
            isBubbling,
            atmosphere: engine.townAtmosphere,
            leadLevel: leadLv,
          });
          document.dispatchEvent(new CustomEvent('town:wild-encounter', { detail }));
        } else {
          document.dispatchEvent(
            new CustomEvent('town:wild-encounter', {
              detail: {
                habitat: 'water',
                superRod: hasSuperRod || chainRes.chain >= 3 || isBubbling,
                zoneName: this.getCurrentZone(engine).name,
              },
            })
          );
        }
        return true;
      } else {
        // Pulled too early!
        this.fishing = null;
        resetFishingChain();
        sfx.bump();
        window.dispatchEvent(
          new CustomEvent('town:editor-toast', {
            detail: '🎣 Reeled in too soon — fishing chain reset! Wait for the "❗" alert.',
          })
        );
        return true;
      }
    }

    // Check if facing water tile
    const dVec = DIRS[engine.playerDir];
    const tx = engine.playerPos.x + dVec.x;
    const ty = engine.playerPos.y + dVec.y;
    const tx2 = engine.playerPos.x + dVec.x * 2;
    const ty2 = engine.playerPos.y + dVec.y * 2;
    const isWaterTile = (x: number, y: number) => {
      if (x < 0 || y < 0 || x >= engine.map.w || y >= engine.map.h) return false;
      const t = engine.map.ground[y * engine.map.w + x];
      return t === Tile.WATER || t === Tile.SHALLOW_WATER;
    };

    const targetWater = isWaterTile(tx, ty)
      ? { x: tx, y: ty }
      : isWaterTile(tx2, ty2)
        ? { x: tx2, y: ty2 }
        : null;

    if (!targetWater) {
      sfx.bump();
      window.dispatchEvent(
        new CustomEvent('town:editor-toast', {
          detail: '🎣 Face a river, lake, shore, or lagoon and press F to fish!',
        })
      );
      return false;
    }

    const bubblingSpot = findBubblingFishingSpotNear(targetWater.x, targetWater.y);
    const isBubbling = Boolean(bubblingSpot);
    const baseTimer = 72 + Math.floor(Math.random() * 68);
    engine.stopMovementForEvent();
    sfx.select();
    this.fishing = {
      phase: 'waiting',
      bobberX: targetWater.x * TILE_SIZE + 8,
      bobberY: targetWater.y * TILE_SIZE + 8,
      timer: isBubbling ? Math.round(baseTimer * 0.65) : baseTimer,
      biteWindow: 110,
      isBubbling,
    };
    window.dispatchEvent(
      new CustomEvent('town:editor-toast', {
        detail: isBubbling
          ? `🫧 Bubbling Spot (${bubblingSpot!.name})! Faster bites & boosted Chain odds!`
          : '🎣 Line cast... Wait for a bite (❗), then press F / Space!',
      })
    );
    engine.wake();
    return true;
  }

  public triggerDowsingRadar(engine: TownEngine) {
    if (engine.currentScene !== 'town') {
      window.dispatchEvent(
        new CustomEvent('town:editor-toast', {
          detail: '📡 Dowsing Radar works while exploring the main town map!',
        })
      );
      return;
    }

    const found = getFoundHiddenPokeballs();
    const remaining = HIDDEN_POKEBALL_ITEMS.filter((i) => !found.has(i.id));
    if (remaining.length === 0) {
      sfx.confirm();
      this.dowsing = { timer: 90, maxTimer: 90, angle: 0, distTiles: 0, foundAny: false };
      window.dispatchEvent(
        new CustomEvent('town:editor-toast', {
          detail: '📡 Dowsing Radar: You already found every hidden Poké Ball in town! 🏆',
        })
      );
      engine.wake();
      return;
    }

    let nearest = remaining[0];
    let bestDist = Infinity;
    for (const item of remaining) {
      const d = Math.hypot(item.x - engine.playerPos.x, item.y - engine.playerPos.y);
      if (d < bestDist) {
        bestDist = d;
        nearest = item;
      }
    }

    const dx = nearest.x - engine.playerPos.x;
    const dy = nearest.y - engine.playerPos.y;
    const angle = Math.atan2(dy, dx);
    const arrow =
      dx > 2 && dy < -2
        ? 'Northeast (↗)'
        : dx < -2 && dy < -2
          ? 'Northwest (↖)'
          : dx > 2 && dy > 2
            ? 'Southeast (↘)'
            : dx < -2 && dy > 2
              ? 'Southwest (↙)'
              : Math.abs(dx) >= Math.abs(dy)
                ? dx >= 0
                  ? 'East (→)'
                  : 'West (←)'
                : dy >= 0
                  ? 'South (↓)'
                  : 'North (↑)';

    sfx.select();
    this.dowsing = {
      timer: 120,
      maxTimer: 120,
      angle,
      distTiles: Math.round(bestDist),
      foundAny: true,
    };
    const offshoreTip =
      nearest.id === 'loot_coral_islet'
        ? ' — offshore Coral Islet (use Poké Ride [R] to Surf/Fly across!)'
        : '';
    window.dispatchEvent(
      new CustomEvent('town:editor-toast', {
        detail: `📡 Dowsing Radar: Hidden item detected ~${Math.round(bestDist)} tiles ${arrow} (${remaining.length} left)${offshoreTip}!`,
      })
    );
    engine.wake();
  }

  public tick(engine: TownEngine) {
    if (engine.currentScene !== 'town' && engine.currentScene !== 'kingdom') return;

    if (engine.currentScene === 'town') {
      // 1. Roaming Legendary rotation (~45s = 2700 ticks)
      this.roamingTimer += 1;
      if (this.roamingTimer >= 2700) {
        this.advanceRoamingSpot();
      }

      // 2. Trainer Exclamation Alert countdown -> triggers battle dialogue
      if (this.trainerAlert) {
        this.trainerAlert.timer -= 1;
        if (this.trainerAlert.timer <= 0) {
          const tr = this.trainerAlert.trainer;
          this.trainerAlert = null;
          this.interactRouteTrainer(engine, tr);
        }
      }
    }

    // 3. Fishing bobber timer
    if (this.fishing) {
      if (this.fishing.phase === 'waiting') {
        this.fishing.timer -= 1;
        if (this.fishing.timer <= 0) {
          this.fishing.phase = 'bite';
          sfx.encounter();
          window.dispatchEvent(
            new CustomEvent('town:editor-toast', {
              detail: '❗ OH! A BITE! Press F / Space NOW!',
            })
          );
        }
      } else {
        this.fishing.biteWindow -= 1;
        if (this.fishing.biteWindow <= 0) {
          this.fishing = null;
          resetFishingChain();
          sfx.bump();
          window.dispatchEvent(
            new CustomEvent('town:editor-toast', {
              detail: '🎣 The Pokémon got away — fishing chain reset! Press F again to cast.',
            })
          );
        }
      }
    }

    // 4. Dowsing Radar decay
    if (this.dowsing) {
      this.dowsing.timer -= 1;
      if (this.dowsing.timer <= 0) this.dowsing = null;
    }

    // 5. Grass leaf rustle particles
    for (let i = this.grassLeaves.length - 1; i >= 0; i--) {
      const p = this.grassLeaves[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.life += 1;
      if (p.life >= p.maxLife) this.grassLeaves.splice(i, 1);
    }
  }

  public renderWorldEntities(engine: TownEngine, ctx: CanvasRenderingContext2D) {
    if (engine.currentScene !== 'town') return;

    // 1. Render 5 Route NPC Trainers at their live wandering poses!
    for (const tr of ROUTE_TRAINERS) {
      const pose = this.getTrainerPose(engine, tr);
      const px = pose.pixelX;
      const py = pose.pixelY;
      const defeated = gameStore.isTrainerDefeated(tr.id);

      // Soft shadow
      ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
      ctx.beginPath();
      ctx.ellipse(px + 8, py + 15, 6, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

      drawCharacter(
        ctx,
        {
          skin: '#f6cfa6',
          hair: tr.hairColor,
          shirt: tr.shirtColor,
          pants: '#1e293b',
          shoes: '#0f172a',
          cap: tr.capColor,
          isAsh: false,
          npcSpriteId: tr.npcSpriteId,
        },
        pose.dir,
        pose.stepFrame,
        px,
        py,
        1,
        true,
        () => engine.wake()
      );

      // Subtle Battle Ready / Defeated badge floating cleanly above taller DS character sprite head
      if (this.trainerAlert && this.trainerAlert.trainer.id === tr.id) {
        // Iconic Pokémon "!" Exclamation Bubble!
        const bounce = Math.sin(engine.tick * 0.45) * 2;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(px + 3, py - 24 + bounce, 10, 11);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px + 4, py - 23 + bounce, 8, 9);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(px + 7, py - 22 + bounce, 2, 5);
        ctx.fillRect(px + 7, py - 16 + bounce, 2, 2);
      } else if (!defeated) {
        const bob = Math.sin(engine.tick * 0.1 + tr.x) * 1.2;
        ctx.fillStyle = '#ef4444';
        ctx.beginPath();
        ctx.arc(px + 8, py - 15 + bob, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(px + 7, py - 16 + bob, 2, 2);
      } else {
        ctx.fillStyle = '#16a34a';
        ctx.fillRect(px + 5, py - 16, 6, 4);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(px + 6, py - 15, 4, 2);
      }
    }

    // 1b. Render 11 Living Town Citizens, their PMD Partners, Overhead Badges & Proximity Emotes
    const citizenCtx = this.getCitizenContext(engine);
    for (const citizen of TOWN_CITIZENS) {
      const pose = this.getCitizenPose(engine, citizen);
      const px = pose.pixelX;
      const py = pose.pixelY;

      // Companion Pokémon beside specialist Citizens (Nox's Gardevoir, Toby's Celebi, etc.)
      const comp = CITIZEN_COMPANIONS[citizen.id];
      if (comp) {
        const cx = px + 8 + comp.offsetX;
        const cy = py + 12 + comp.offsetY;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
        ctx.beginPath();
        ctx.ellipse(cx, cy + 2, 5, 2, 0, 0, Math.PI * 2);
        ctx.fill();
        engine.pmdAnimator.draw(ctx, comp.speciesId, 'idle', pose.dir, cx, cy, engine.tick, comp.scale);
      }

      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
      ctx.beginPath();
      ctx.ellipse(px + 8, py + 15, 6, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

      drawCharacter(
        ctx,
        {
          skin: '#f6cfa6',
          hair: '#334155',
          shirt: '#3b82f6',
          pants: '#1e293b',
          shoes: '#0f172a',
          isAsh: false,
          npcSpriteId: citizen.npcSpriteId,
        },
        pose.dir,
        pose.stepFrame,
        px,
        py,
        1,
        true,
        () => engine.wake()
      );

      // Proximity Emote Capsule OR Overhead Quest / Gift / Trade Indicator
      const distToPlayer = Math.hypot(pose.tileX - engine.playerPos.x, pose.tileY - engine.playerPos.y);
      const bob = Math.sin(engine.tick * 0.12 + citizen.x) * 1.4;
      if (distToPlayer <= 2.35) {
        const emote = getCitizenProximityEmote(citizen.id, citizenCtx) || '💬';
        ctx.fillStyle = '#181425';
        ctx.fillRect(px + 2, py - 27 + bob, 12, 10);
        ctx.fillStyle = '#fefce8';
        ctx.fillRect(px + 3, py - 26 + bob, 10, 8);
        ctx.fillStyle = '#181425';
        ctx.font = '7px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(emote, px + 8, py - 21.5 + bob);
      } else {
        const status = getCitizenOverheadStatus(citizen.id, citizenCtx);
        if (status.kind) {
          ctx.fillStyle = '#181425';
          ctx.fillRect(px + 3, py - 24 + bob, 10, 10);
          ctx.fillStyle = status.bgColor;
          ctx.fillRect(px + 4, py - 23 + bob, 8, 8);
          ctx.fillStyle = status.color;
          ctx.font = 'bold 7px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(status.symbol, px + 8, py - 18.5 + bob);
        }
      }
    }

    // 2. Render Roaming Legendary Celebi shimmering at active altar
    const spot = this.getRoamingSpot();
    const rx = spot.x * TILE_SIZE + 8;
    const ry = spot.y * TILE_SIZE + 10 + Math.sin(engine.tick * 0.1) * 2.4;
    const glow = ctx.createRadialGradient(rx, ry - 6, 2, rx, ry - 6, 18);
    glow.addColorStop(0, 'rgba(254, 240, 138, 0.75)');
    glow.addColorStop(0.5, 'rgba(74, 222, 128, 0.35)');
    glow.addColorStop(1, 'rgba(34, 197, 94, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(rx, ry - 6, 18, 0, Math.PI * 2);
    ctx.fill();
    const drawn = engine.pmdAnimator.draw(ctx, 'celebi', 'idle', 'down', rx, ry + 4, engine.tick);
    if (!drawn) {
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.arc(rx, ry - 4, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  public renderPlayerOverlays(
    engine: TownEngine,
    ctx: CanvasRenderingContext2D,
    playerDrawX: number,
    playerDrawY: number
  ) {
    // 1. Grass rustle leaves
    for (const p of this.grassLeaves) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), 2.5, 2.5);
      ctx.restore();
    }

    // 2. Fishing Rod, Line & Bobber on Water
    if (this.fishing) {
      const rodStartX = playerDrawX + 8;
      const rodStartY = playerDrawY + 6;
      const dVec = DIRS[engine.playerDir];
      const rodTipX = rodStartX + dVec.x * 11;
      const rodTipY = rodStartY + dVec.y * 9 - 6;
      const bobY =
        this.fishing.bobberY +
        (this.fishing.phase === 'bite'
          ? Math.sin(engine.tick * 0.7) * 2.5
          : Math.sin(engine.tick * 0.14) * 1.1);

      ctx.save();
      // Fishing Rod Pole
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(rodStartX, rodStartY);
      ctx.lineTo(rodTipX, rodTipY);
      ctx.stroke();
      // Line to bobber
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.85)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(rodTipX, rodTipY);
      ctx.lineTo(this.fishing.bobberX, bobY);
      ctx.stroke();

      // Ripple ring around bobber
      const ringR =
        this.fishing.phase === 'bite'
          ? 4 + ((engine.tick * 0.6) % 10)
          : 3 + ((engine.tick * 0.15) % 6);
      ctx.strokeStyle =
        this.fishing.phase === 'bite'
          ? 'rgba(255, 255, 255, 0.92)'
          : 'rgba(186, 230, 253, 0.65)';
      ctx.beginPath();
      ctx.ellipse(this.fishing.bobberX, this.fishing.bobberY + 1, ringR, ringR * 0.5, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Poké Ball Float
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(Math.round(this.fishing.bobberX - 2.5), Math.round(bobY - 2.5), 5, 5);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(Math.round(this.fishing.bobberX - 1.5), Math.round(bobY - 1.5), 3, 1.5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.round(this.fishing.bobberX - 1.5), Math.round(bobY), 3, 1.5);

      // Giant "!" alert over player when fish bites!
      if (this.fishing.phase === 'bite') {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(playerDrawX + 3, playerDrawY - 16, 10, 12);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(playerDrawX + 4, playerDrawY - 15, 8, 10);
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(playerDrawX + 7, playerDrawY - 13, 2, 5);
        ctx.fillRect(playerDrawX + 7, playerDrawY - 7, 2, 2);
      }
      ctx.restore();
    }

    // 3. Dowsing Machine Radar Pulse & Directional Arrow
    if (this.dowsing) {
      const progress = 1 - this.dowsing.timer / this.dowsing.maxTimer;
      const cx = playerDrawX + 8;
      const cy = playerDrawY + 8;
      const waveR = 8 + ((progress * 3) % 1) * 34;
      const alpha = Math.max(0, 1 - ((progress * 3) % 1));

      ctx.save();
      ctx.strokeStyle = `rgba(34, 211, 238, ${alpha.toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, waveR, 0, Math.PI * 2);
      ctx.stroke();

      if (this.dowsing.foundAny) {
        const ax = cx + Math.cos(this.dowsing.angle) * 20;
        const ay = cy + Math.sin(this.dowsing.angle) * 20;
        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(ax, ay, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(ax, ay, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
