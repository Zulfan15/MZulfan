import type { Dir } from './types';
import type { BuildingLayout } from './townConfig';
import { isCharacterNpcId } from './npcCharacterSprites';

const TILE_SIZE = 16;

export interface NpcWanderActorInput {
  id: string;
  anchorX: number;
  anchorY: number;
  defaultDir: Dir;
  behavior: 'stationary' | 'look_around' | 'patrol_small';
  /** Max Chebyshev tile radius from anchor (default 2 -> 5x5 local area) */
  radius?: number;
  /** True when frozen by active event/alert */
  frozen?: boolean;
}

export interface NpcWanderPose {
  tileX: number;
  tileY: number;
  pixelX: number;
  pixelY: number;
  dir: Dir;
  stepFrame: number;
  isWalking: boolean;
}

interface WanderState {
  id: string;
  anchorX: number;
  anchorY: number;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  moveProgress: number;
  isWalking: boolean;
  dir: Dir;
  pauseTimer: number;
  lookTimer: number;
  interactHoldTimer: number;
}

const DIR_STEPS: ReadonlyArray<{ dx: number; dy: number; dir: Dir }> = [
  { dx: 0, dy: 1, dir: 'down' },
  { dx: 0, dy: -1, dir: 'up' },
  { dx: -1, dy: 0, dir: 'left' },
  { dx: 1, dy: 0, dir: 'right' },
];

export function orientationToDir(orient?: 'N' | 'E' | 'S' | 'W'): Dir {
  if (orient === 'W') return 'left';
  if (orient === 'E') return 'right';
  if (orient === 'N') return 'up';
  return 'down';
}

export function isWanderingHumanNpc(b: Pick<BuildingLayout, 'kind' | 'subType' | 'hidden'>): boolean {
  if (b.hidden || b.kind !== 'npc') return false;
  return isCharacterNpcId(b.subType) || b.subType === 'npc';
}

/**
 * Tile-aware, collision-safe wandering controller for Digimon World DS Character NPCs
 * (both Town Editor placed NPCs and overworld Route Trainers).
 *
 * - Smoothly interpolates 1-tile steps with authentic 3-frame walk cycles.
 * - Never walks into water, walls, cliffs, buildings, doors, other NPCs, or the player.
 * - Stays neatly within `radius` tiles (default 2 -> 5×5 neighborhood) of placement anchor.
 * - Snaps cleanly back to anchor while Town Editor is open so editing never drifts.
 * - Politely turns to face the player and pauses briefly when interacted with.
 */
export class NpcWanderController {
  private states = new Map<string, WanderState>();

  /**
   * Advances all active Character NPCs & Route Trainers.
   * Returns `true` if any actor is currently stepping or just turned (to wake canvas loop).
   */
  public update(
    dt: number,
    actors: readonly NpcWanderActorInput[],
    playerX: number,
    playerY: number,
    editorActive: boolean,
    isTileWalkable: (tx: number, ty: number) => boolean
  ): boolean {
    const activeIds = new Set<string>();
    let anyMovedOrTurned = false;

    for (let idx = 0; idx < actors.length; idx++) {
      const a = actors[idx];
      activeIds.add(a.id);

      let st = this.states.get(a.id);
      if (!st || st.anchorX !== a.anchorX || st.anchorY !== a.anchorY) {
        st = {
          id: a.id,
          anchorX: a.anchorX,
          anchorY: a.anchorY,
          x: a.anchorX,
          y: a.anchorY,
          targetX: a.anchorX,
          targetY: a.anchorY,
          moveProgress: 0,
          isWalking: false,
          dir: a.defaultDir,
          pauseTimer: 0.7 + ((idx * 0.65) % 2.1),
          lookTimer: 1.5 + ((idx * 0.5) % 2.0),
          interactHoldTimer: 0,
        };
        this.states.set(a.id, st);
      }

      // Snap cleanly back to exact placed anchor whenever Town Editor is open
      if (editorActive || a.behavior === 'stationary') {
        if (st.x !== a.anchorX || st.y !== a.anchorY || st.isWalking) {
          anyMovedOrTurned = true;
        }
        st.x = a.anchorX;
        st.y = a.anchorY;
        st.targetX = a.anchorX;
        st.targetY = a.anchorY;
        st.moveProgress = 0;
        st.isWalking = false;
        st.dir = a.defaultDir;
        continue;
      }

      // Respect temporary pause while speaking with player or during trainer alert
      if (a.frozen || st.interactHoldTimer > 0) {
        if (st.interactHoldTimer > 0) {
          st.interactHoldTimer = Math.max(0, st.interactHoldTimer - dt);
        }
        if (st.isWalking) {
          // Gently finish current tile step so sprite never freezes mid-tile
          anyMovedOrTurned = true;
          st.moveProgress += dt * 2.2;
          if (st.moveProgress >= 1) {
            st.x = st.targetX;
            st.y = st.targetY;
            st.moveProgress = 0;
            st.isWalking = false;
          }
        }
        continue;
      }

      // Look-around mode: stay on anchor tile and calmly turn in 4 directions
      if (a.behavior === 'look_around') {
        if (st.x !== a.anchorX || st.y !== a.anchorY) {
          st.x = a.anchorX;
          st.y = a.anchorY;
          st.targetX = a.anchorX;
          st.targetY = a.anchorY;
          st.moveProgress = 0;
          st.isWalking = false;
        }
        st.lookTimer -= dt;
        if (st.lookTimer <= 0) {
          const dirs: Dir[] = ['down', 'left', 'up', 'right'];
          st.dir = dirs[(dirs.indexOf(st.dir) + 1) % dirs.length];
          st.lookTimer = 1.8 + Math.random() * 1.8;
          anyMovedOrTurned = true;
        }
        continue;
      }

      // Patrol / Wander Around mode (`patrol_small`): smooth 1-tile walking around anchor!
      if (st.isWalking) {
        anyMovedOrTurned = true;
        // Gentle strolling pace (~1.65 tiles/sec, slightly slower than player walk)
        st.moveProgress += dt * 1.65;
        if (st.moveProgress >= 1) {
          st.x = st.targetX;
          st.y = st.targetY;
          st.moveProgress = 0;
          st.isWalking = false;
          st.pauseTimer = 1.3 + Math.random() * 2.1;
        }
        continue;
      }

      st.pauseTimer -= dt;
      if (st.pauseTimer > 0) continue;

      const radius = Math.max(1, a.radius ?? 2);
      const candidates = [...DIR_STEPS].sort(() => Math.random() - 0.5);

      // Gently bias back toward anchor if already at max edge so NPC explores naturally
      if (Math.abs(st.x - st.anchorX) >= radius || Math.abs(st.y - st.anchorY) >= radius) {
        candidates.sort((c1, c2) => {
          const d1 = Math.abs(st.x + c1.dx - st.anchorX) + Math.abs(st.y + c1.dy - st.anchorY);
          const d2 = Math.abs(st.x + c2.dx - st.anchorX) + Math.abs(st.y + c2.dy - st.anchorY);
          return d1 - d2;
        });
      }

      let stepped = false;
      for (const cand of candidates) {
        const nx = st.x + cand.dx;
        const ny = st.y + cand.dy;
        if (Math.abs(nx - st.anchorX) > radius || Math.abs(ny - st.anchorY) > radius) continue;
        if (nx === playerX && ny === playerY) continue;
        if (!isTileWalkable(nx, ny)) continue;

        // Avoid colliding with any other wandering NPC's current or target tile
        let occupiedByOther = false;
        for (const [otherId, other] of this.states.entries()) {
          if (otherId === a.id) continue;
          if ((other.x === nx && other.y === ny) || (other.isWalking && other.targetX === nx && other.targetY === ny)) {
            occupiedByOther = true;
            break;
          }
        }
        if (occupiedByOther) continue;

        st.dir = cand.dir;
        st.targetX = nx;
        st.targetY = ny;
        st.moveProgress = 0;
        st.isWalking = true;
        anyMovedOrTurned = true;
        stepped = true;
        break;
      }

      if (!stepped) {
        // Boxed in or player nearby: turn gently and pause before retrying
        st.dir = candidates[0].dir;
        st.pauseTimer = 1.1 + Math.random() * 1.4;
        anyMovedOrTurned = true;
      }
    }

    // Prune deleted / hidden actors
    for (const id of this.states.keys()) {
      if (!activeIds.has(id)) {
        this.states.delete(id);
      }
    }

    return anyMovedOrTurned;
  }

  /** Politely turns an NPC to face `(targetX, targetY)` and pauses wandering for `holdSec`. */
  public faceToward(id: string, targetX: number, targetY: number, holdSec = 3.8): void {
    const st = this.states.get(id);
    if (!st) return;
    const curX = st.isWalking ? st.targetX : st.x;
    const curY = st.isWalking ? st.targetY : st.y;
    const dx = targetX - curX;
    const dy = targetY - curY;
    if (Math.abs(dx) >= Math.abs(dy)) {
      if (dx !== 0) st.dir = dx > 0 ? 'right' : 'left';
    } else if (dy !== 0) {
      st.dir = dy > 0 ? 'down' : 'up';
    }
    st.interactHoldTimer = Math.max(st.interactHoldTimer, holdSec);
  }

  /** Returns live interpolated render pose for an actor, falling back to anchor if not yet ticked. */
  public getRenderPose(id: string, anchorX: number, anchorY: number, defaultDir: Dir): NpcWanderPose {
    const st = this.states.get(id);
    if (!st) {
      return {
        tileX: anchorX,
        tileY: anchorY,
        pixelX: anchorX * TILE_SIZE,
        pixelY: anchorY * TILE_SIZE,
        dir: defaultDir,
        stepFrame: 0,
        isWalking: false,
      };
    }
    const interpX = st.isWalking ? st.x + (st.targetX - st.x) * st.moveProgress : st.x;
    const interpY = st.isWalking ? st.y + (st.targetY - st.y) * st.moveProgress : st.y;
    const stepFrame = st.isWalking ? Math.floor(st.moveProgress * 4) % 4 : 0;
    return {
      tileX: st.isWalking && st.moveProgress >= 0.5 ? st.targetX : st.x,
      tileY: st.isWalking && st.moveProgress >= 0.5 ? st.targetY : st.y,
      pixelX: interpX * TILE_SIZE,
      pixelY: interpY * TILE_SIZE,
      dir: st.dir,
      stepFrame,
      isWalking: st.isWalking,
    };
  }

  /** Returns live integer tile anchor `{ x, y, w, h }` for click, hover, collision & interaction checks. */
  public getInteractAnchor(b: Pick<BuildingLayout, 'id' | 'x' | 'y' | 'w' | 'h'>): {
    x: number;
    y: number;
    w: number;
    h: number;
  } {
    const st = this.states.get(b.id);
    if (!st) {
      return { x: b.x, y: b.y, w: Math.max(1, b.w || 1), h: Math.max(1, b.h || 1) };
    }
    const tx = st.isWalking && st.moveProgress >= 0.5 ? st.targetX : st.x;
    const ty = st.isWalking && st.moveProgress >= 0.5 ? st.targetY : st.y;
    return { x: tx, y: ty, w: Math.max(1, b.w || 1), h: Math.max(1, b.h || 1) };
  }

  /** Checks whether any currently tracked wandering NPC occupies tile `(tx, ty)`. */
  public isOccupiedAt(tx: number, ty: number, excludeId?: string): boolean {
    for (const [id, st] of this.states.entries()) {
      if (excludeId && id === excludeId) continue;
      if ((st.x === tx && st.y === ty) || (st.isWalking && st.targetX === tx && st.targetY === ty)) {
        return true;
      }
    }
    return false;
  }
}
