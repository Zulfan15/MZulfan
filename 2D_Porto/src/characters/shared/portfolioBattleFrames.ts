import type { CharacterFrame } from './types';

export interface ThreeSheetBattleShowcaseInput {
  idleLarge: CharacterFrame[];
  walk: CharacterFrame[];
  battle: CharacterFrame[];
  battleLarge: CharacterFrame[];
  hd: CharacterFrame[];
  overworld: CharacterFrame[];
}

export interface ThreeSheetBattleShowcaseResult {
  largeIdle: CharacterFrame[];
  largeAttack: CharacterFrame[];
}

export interface AttackPlaybackSpec {
  durationMs: number;
  impactMs: number;
  frameIndexAt(elapsedMs: number): number;
}

function isValidFrame(frame?: CharacterFrame | null): frame is CharacterFrame {
  return Boolean(frame && frame.width > 1 && frame.height > 1);
}

/**
 * Builds animated multi-frame `largeIdle` and full `largeAttack` sequences for 3-sheet Digimon
 * so DigiDex BATTLE previews animate smoothly and utilize every frame of `walk-cycle` & `battle`.
 */
export function buildThreeSheetBattleShowcase(
  input: ThreeSheetBattleShowcaseInput
): ThreeSheetBattleShowcaseResult {
  const southWalk = input.walk.slice(0, 4).filter(isValidFrame);
  const validIdleLarge = input.idleLarge.filter(isValidFrame);
  const validHd = input.hd.filter(isValidFrame);
  const idleAlternate = [input.idleLarge[0], input.idleLarge[7], input.idleLarge[1]].filter(isValidFrame);

  let largeIdle: CharacterFrame[];
  if (southWalk.length >= 2) {
    largeIdle = southWalk;
  } else if (idleAlternate.length >= 2) {
    largeIdle = idleAlternate;
  } else if (validIdleLarge.length > 0) {
    largeIdle = [validIdleLarge[0]];
  } else if (validHd.length > 0) {
    largeIdle = validHd.slice(0, 1);
  } else {
    largeIdle = input.overworld.filter(isValidFrame).slice(0, 1);
  }

  const validBattleLarge = input.battleLarge.filter(isValidFrame);
  const validBattle = input.battle.filter(isValidFrame);
  const largeAttack =
    validBattleLarge.length > 0
      ? validBattleLarge
      : validBattle.length > 0
        ? validBattle
        : largeIdle.slice(0, 2);

  return { largeIdle, largeAttack };
}

/**
 * Computes deterministic playback duration, impact timing, and frame index lookup
 * for 2-frame DS strikes, 4-frame specialized combos, and 8-frame 3-sheet combat sequences.
 */
export function resolveAttackPlaybackSpec(frameCount: number): AttackPlaybackSpec {
  const count = Math.max(1, Math.floor(Number.isFinite(frameCount) ? frameCount : 1));
  if (count <= 2) {
    return {
      durationMs: 1400,
      impactMs: 360,
      frameIndexAt: (elapsedMs: number) => (elapsedMs < 360 ? 0 : Math.min(1, count - 1)),
    };
  }

  const durationMs = count >= 6 ? count * 210 : Math.max(1400, count * 350);
  const stepMs = durationMs / count;
  const impactMs = count >= 6 ? Math.round(stepMs * 4) : Math.round(stepMs * Math.min(count - 1, 1));

  return {
    durationMs,
    impactMs,
    frameIndexAt: (elapsedMs: number) =>
      Math.min(count - 1, Math.max(0, Math.floor(Math.max(0, elapsedMs) / stepMs))),
  };
}
