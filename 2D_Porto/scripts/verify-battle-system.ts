/**
 * Verification suite for the canonical 18-type Pokémon battle system,
 * Dual-Type multipliers, 0× immunities, Dual-STAB, smart AI, and Battle Book data.
 */
import assert from 'node:assert/strict';
import {
  ALL_POKE_TYPES,
  POKE_TYPE_META,
  TYPE_EFFECTIVENESS_MATRIX,
  TYPE_IMMUNITIES_GUIDE,
  analyzePartyMatchups,
  getDefensiveProfile,
  getDualTypeMultiplier,
  getOffensiveProfile,
  getSingleTypeMultiplier,
  resolveSpeciesTyping,
} from '../src/game/pokemonTypeChart';
import {
  BATTLE_STATUS_META,
  BATTLE_WEATHER_META,
  applyEndOfTurnEffects,
  calculatePokemonBattleDamage,
  computeEffectiveSpeed,
  computeEnhancedCatchOdds,
  evaluatePartySwitchMatchup,
  getMoveEffectivenessHint,
  getMoveMaxPp,
  getMovePriority,
  getMoveStatEffect,
  getStatStageMultiplier,
  getWeatherDamageMultiplier,
  hasDualStab,
  pickSmartFoeMove,
  resolveTurnOrder,
  rollMoveSecondaryStatus,
} from '../src/game/battleEngine';
import { MOVES_DB, getMovesForType } from '../src/game/pokemonRpgData';
import {
  BATTLE_MECHANICS_GUIDE,
  BOOK_TABS,
  BOOK_UI_TEXT,
  DUAL_TYPE_PRESETS,
  describeEffectivenessReason,
  estimateBookDamageRange,
  findBestPartyCounters,
  generateBattleQuizQuestion,
  getQuizMasteryRank,
} from '../src/game/battleBookData';

let passed = 0;
function check(label: string, fn: () => void) {
  fn();
  passed++;
  console.log(`✅ ${label}`);
}

check('18 canonical Pokémon types exist in matrix & metadata', () => {
  assert.equal(ALL_POKE_TYPES.length, 18);
  for (const t of ALL_POKE_TYPES) {
    assert.ok(TYPE_EFFECTIVENESS_MATRIX[t], `Missing matrix row for ${t}`);
    assert.ok(POKE_TYPE_META[t], `Missing metadata for ${t}`);
    assert.ok(getMovesForType(t).length >= 2, `Expected >=2 moves for ${t}`);
  }
});

check('Canonical elemental weaknesses & resistances match Pokémon rules', () => {
  assert.equal(getSingleTypeMultiplier('Water', 'Fire'), 2);
  assert.equal(getSingleTypeMultiplier('Fire', 'Water'), 0.5);
  assert.equal(getSingleTypeMultiplier('Fire', 'Grass'), 2);
  assert.equal(getSingleTypeMultiplier('Grass', 'Water'), 2);
  assert.equal(getSingleTypeMultiplier('Electric', 'Water'), 2);
  assert.equal(getSingleTypeMultiplier('Ice', 'Dragon'), 2);
  assert.equal(getSingleTypeMultiplier('Fairy', 'Dragon'), 2);
  assert.equal(getSingleTypeMultiplier('Ground', 'Electric'), 2);
  assert.equal(getSingleTypeMultiplier('Poison', 'Fairy'), 2);
});

check('All 8 canonical 0× immunities yield 0 multiplier and strict 0 damage', () => {
  const immunities: Array<[string, string]> = [
    ['Normal', 'Ghost'],
    ['Fighting', 'Ghost'],
    ['Ghost', 'Normal'],
    ['Electric', 'Ground'],
    ['Ground', 'Flying'],
    ['Psychic', 'Dark'],
    ['Poison', 'Steel'],
    ['Dragon', 'Fairy'],
  ];
  assert.equal(TYPE_IMMUNITIES_GUIDE.length, 8);
  for (const [atk, def] of immunities) {
    assert.equal(getSingleTypeMultiplier(atk, def), 0, `${atk} -> ${def} should be 0×`);
    const dmgRes = calculatePokemonBattleDamage({
      movePower: 95,
      moveType: atk,
      attackerLevel: 60,
      attackerType: atk,
      defenderType: def,
      evAtk: 30,
      isOverdrive: true,
      rngRoll: 1,
    });
    assert.equal(dmgRes.damage, 0, `${atk} vs ${def} must deal strictly 0 damage`);
    assert.equal(dmgRes.isImmune, true);
    assert.equal(dmgRes.tier, 'immune');
  }
});

check('Dual-Type stacking computes 4×, 0.25×, and 0× immunity overrides', () => {
  assert.equal(getDualTypeMultiplier('Ice', 'Dragon', 'Ground'), 4);
  assert.equal(getDualTypeMultiplier('Water', 'Ground', 'Fire'), 4);
  assert.equal(getDualTypeMultiplier('Rock', 'Fire', 'Flying'), 4);
  assert.equal(getDualTypeMultiplier('Fighting', 'Rock', 'Dark'), 4);
  assert.equal(getDualTypeMultiplier('Ground', 'Electric', 'Steel'), 4);
  assert.equal(getDualTypeMultiplier('Fire', 'Water', 'Dragon'), 0.25);
  assert.equal(getDualTypeMultiplier('Electric', 'Water', 'Ground'), 0);
  assert.equal(getDualTypeMultiplier('Ground', 'Fire', 'Flying'), 0);
  assert.equal(getDualTypeMultiplier('Psychic', 'Rock', 'Dark'), 0);

  const hintQuad = getMoveEffectivenessHint(40, 'Water', 'Ground', 'Fire');
  assert.equal(hintQuad.shortTag, '4× ULTRA!');
  const hintImm = getMoveEffectivenessHint(40, 'Electric', 'Dragon', 'Ground');
  assert.equal(hintImm.shortTag, '0× IMMUNE');
});

check('Dual-STAB applies 1.25× on both primary and secondary types', () => {
  assert.equal(hasDualStab('Fire', 'Fire', 'Flying'), true);
  assert.equal(hasDualStab('Flying', 'Fire', 'Flying'), true);
  assert.equal(hasDualStab('Dragon', 'Fire', 'Flying'), false);

  const flyingHit = calculatePokemonBattleDamage({
    movePower: 40,
    moveType: 'Flying',
    attackerLevel: 30,
    attackerType: 'Fire',
    attackerSecondaryType: 'Flying',
    defenderType: 'Normal',
    rngRoll: 0.5,
    critRoll: 0.99,
  });
  assert.equal(flyingHit.isStab, true);
  assert.equal(flyingHit.stabMultiplier, 1.25);
});

check('Smart Foe AI avoids 0× immune moves when hitting moves exist', () => {
  const moves = [
    { name: 'Thunderbolt', type: 'Electric', power: 40 },
    { name: 'Surf', type: 'Water', power: 42 },
  ];
  for (let i = 0; i < 15; i++) {
    const picked = pickSmartFoeMove(moves, 'Ground', 'Fire', () => i / 20);
    assert.equal(picked.name, 'Surf');
  }
});

check('Species typing hydration, defensive/offensive profiles & Party Scanner work', () => {
  assert.deepEqual(resolveSpeciesTyping('garchomp', 'Dragon'), {
    type: 'Dragon',
    secondaryType: 'Ground',
  });
  assert.deepEqual(resolveSpeciesTyping('charizard', 'Fire'), {
    type: 'Fire',
    secondaryType: 'Flying',
  });

  const garchompDef = getDefensiveProfile('Dragon', 'Ground');
  assert.ok(garchompDef.weak4x.includes('Ice'));
  assert.ok(garchompDef.immune0x.includes('Electric'));

  const iceOff = getOffensiveProfile('Ice');
  assert.ok(iceOff.superEffective.includes('Dragon'));
  assert.ok(iceOff.superEffective.includes('Ground'));

  const report = analyzePartyMatchups(
    [
      {
        speciesId: 'charizard',
        name: 'Charizard',
        type: 'Fire',
        secondaryType: 'Flying',
        moves: ['flamethrower', 'air_slash', 'dragon_pulse', 'hyper_beam'],
      },
      {
        speciesId: 'lucario',
        name: 'Lucario',
        type: 'Fighting',
        secondaryType: 'Steel',
        moves: ['aura_sphere', 'meteor_mash', 'shadow_ball', 'ice_beam'],
      },
    ],
    MOVES_DB
  );
  assert.equal(report.partySize, 2);
  assert.ok(report.coveredTypes.length >= 12);
  assert.ok(report.immunitiesCovered.includes('Ground'));
  assert.ok(report.immunitiesCovered.includes('Poison'));
});

check('Bilingual Battle Book content is complete and consistent', () => {
  assert.equal(BOOK_TABS.length, 7);
  assert.ok(BATTLE_MECHANICS_GUIDE.length >= 6);
  assert.ok(DUAL_TYPE_PRESETS.length >= 6);
  const enKeys = Object.keys(BOOK_UI_TEXT.en).sort();
  const idKeys = Object.keys(BOOK_UI_TEXT.id).sort();
  assert.deepEqual(enKeys, idKeys, 'BOOK_UI_TEXT.en and .id must share identical keys');
  assert.ok(BOOK_UI_TEXT.id.modalTitle.length > 0);
  assert.ok(BOOK_UI_TEXT.en.modalTitle.length > 0);
  const reasonId = describeEffectivenessReason('Water', 'Ground', 'Fire', 4, 2, 2, 'id');
  const reasonEn = describeEffectivenessReason('Water', 'Ground', 'Fire', 4, 2, 2, 'en');
  assert.ok(reasonId.includes('4×'));
  assert.ok(reasonEn.includes('4×'));
});

check('Battle Book Roster Counter Finder ranks 4× STAB & Box options cleanly', () => {
  const { partyCounters, boxCounters } = findBestPartyCounters(
    [
      {
        speciesId: 'zekrom',
        name: 'Zekrom',
        type: 'Dragon',
        secondaryType: 'Electric',
        level: 25,
        moves: ['thunderbolt', 'quick_attack'],
      },
      {
        speciesId: 'samurott',
        name: 'Samurott',
        type: 'Water',
        level: 25,
        moves: ['surf', 'ice_beam'],
      },
    ],
    [
      {
        speciesId: 'kyogre',
        name: 'Kyogre',
        type: 'Water',
        level: 30,
        moves: ['origin_pulse', 'thunderbolt'],
      },
    ],
    'Ground',
    'Fire',
    MOVES_DB
  );

  assert.equal(partyCounters.length, 2);
  assert.equal(partyCounters[0].name, 'Samurott');
  assert.equal(partyCounters[0].bestMult, 4);
  assert.equal(partyCounters[0].isStab, true);
  assert.equal(partyCounters[1].name, 'Zekrom');
  assert.equal(partyCounters[1].bestMoveName, 'Quick Attack');
  assert.equal(boxCounters[0].source, 'pcBox');
  assert.equal(boxCounters[0].bestMult, 4);
});

check('Battle Book Live Damage Estimator respects 0× immunity, terrain & guard', () => {
  const immuneEst = estimateBookDamageRange({
    movePower: 50,
    moveType: 'Electric',
    attackerLevel: 30,
    isStab: true,
    defType1: 'Ground',
    defType2: 'Fire',
    terrain: 'rain',
    isCrit: true,
    isGuard: false,
  });
  assert.equal(immuneEst.isImmune, true);
  assert.equal(immuneEst.minDmg, 0);
  assert.equal(immuneEst.maxDmg, 0);

  const sandEst = estimateBookDamageRange({
    movePower: 40,
    moveType: 'Water',
    attackerLevel: 25,
    isStab: true,
    defType1: 'Ground',
    defType2: 'Fire',
    terrain: 'standard',
    isCrit: false,
    isGuard: false,
  });
  const rainEst = estimateBookDamageRange({
    movePower: 40,
    moveType: 'Water',
    attackerLevel: 25,
    isStab: true,
    defType1: 'Ground',
    defType2: 'Fire',
    terrain: 'rain',
    isCrit: false,
    isGuard: false,
  });
  const sunGuardEst = estimateBookDamageRange({
    movePower: 40,
    moveType: 'Water',
    attackerLevel: 25,
    isStab: true,
    defType1: 'Ground',
    defType2: 'Fire',
    terrain: 'sun',
    isCrit: false,
    isGuard: true,
  });

  assert.ok(sandEst.minDmg > 0 && sandEst.minDmg <= sandEst.maxDmg);
  assert.ok(rainEst.minDmg > sandEst.minDmg, 'Monsoon rain boosts Water damage by 1.25×');
  assert.ok(sunGuardEst.maxDmg < sandEst.minDmg, 'Sun + Guard drastically lowers Water damage');
});

check('Battle Book Interactive Quiz Engine & Mastery Ranks work across seeds', () => {
  for (let s = 0; s < 12; s++) {
    const q = generateBattleQuizQuestion(s);
    assert.equal(q.choices.length, 4, `Seed ${s} should have 4 choices`);
    assert.ok(q.correctIndex >= 0 && q.correctIndex < 4, `Seed ${s} invalid correctIndex`);
    assert.ok(q.prompt.en.length > 0 && q.prompt.id.length > 0);
    assert.ok(q.explanation.en.length > 0 && q.explanation.id.length > 0);
    assert.ok(q.simTarget.atkType && q.simTarget.defType1);
  }
  assert.equal(getQuizMasteryRank(0).title.en, 'Novice Trainer');
  assert.equal(getQuizMasteryRank(3).title.en, 'Ace Tactician');
  assert.equal(getQuizMasteryRank(6).title.en, 'Frontier Brain');
  assert.equal(getQuizMasteryRank(10).title.en, 'Pokémon Professor');
});

check('Speed & Move Priority determine turn order & Paralysis cuts speed by 50%', () => {
  assert.equal(getMovePriority('quick_attack'), 1);
  assert.equal(getMovePriority('aura_sphere'), 0);

  const deoxysSpd = computeEffectiveSpeed({
    level: 20,
    speciesId: 'deoxys',
    type: 'Psychic',
  });
  const groudonSpd = computeEffectiveSpeed({
    level: 20,
    speciesId: 'groudon',
    type: 'Ground',
  });
  assert.ok(deoxysSpd > groudonSpd);
  assert.equal(
    resolveTurnOrder({ speed: groudonSpd, priority: 0 }, { speed: deoxysSpd, priority: 0 }),
    'foe'
  );
  assert.equal(
    resolveTurnOrder({ speed: groudonSpd, priority: 1 }, { speed: deoxysSpd, priority: 0 }),
    'player'
  );

  const parDeoxysSpd = computeEffectiveSpeed({
    level: 20,
    speciesId: 'deoxys',
    type: 'Psychic',
    status: 'PAR',
  });
  assert.equal(parDeoxysSpd, Math.max(1, Math.round(deoxysSpd * 0.5)));
});

check('Status conditions enforce type immunities, Burn physical reduction, ticks & catch bonuses', () => {
  assert.equal(
    rollMoveSecondaryStatus({ id: 'flamethrower', type: 'Fire', power: 40 }, { type: 'Fire' }, null, () => 0),
    null
  );
  assert.equal(
    rollMoveSecondaryStatus({ id: 'flamethrower', type: 'Fire', power: 40 }, { type: 'Grass' }, null, () => 0),
    'BRN'
  );
  assert.equal(
    rollMoveSecondaryStatus({ id: 'force_palm', type: 'Fighting', power: 32, effect: 'calm' }, { type: 'Electric' }, null, () => 0),
    null
  );
  assert.equal(
    rollMoveSecondaryStatus({ id: 'force_palm', type: 'Fighting', power: 32, effect: 'calm' }, { type: 'Normal' }, null, () => 0),
    'PAR'
  );
  assert.equal(
    rollMoveSecondaryStatus({ id: 'sludge_bomb', type: 'Poison', power: 38 }, { type: 'Steel' }, null, () => 0),
    null
  );
  assert.equal(
    rollMoveSecondaryStatus({ id: 'ice_beam', type: 'Ice', power: 40 }, { type: 'Ice' }, null, () => 0),
    null
  );

  const healthyPhys = calculatePokemonBattleDamage({
    movePower: 40,
    moveType: 'Fighting',
    moveCategory: 'physical',
    attackerLevel: 30,
    attackerType: 'Fighting',
    defenderType: 'Normal',
    rngRoll: 0.5,
    critRoll: 0.99,
  });
  const burnedPhys = calculatePokemonBattleDamage({
    movePower: 40,
    moveType: 'Fighting',
    moveCategory: 'physical',
    attackerStatus: 'BRN',
    attackerLevel: 30,
    attackerType: 'Fighting',
    defenderType: 'Normal',
    rngRoll: 0.5,
    critRoll: 0.99,
  });
  const burnedSpec = calculatePokemonBattleDamage({
    movePower: 40,
    moveType: 'Fighting',
    moveCategory: 'special',
    attackerStatus: 'BRN',
    attackerLevel: 30,
    attackerType: 'Fighting',
    defenderType: 'Normal',
    rngRoll: 0.5,
    critRoll: 0.99,
  });
  assert.ok(burnedPhys.damage < healthyPhys.damage, 'Burn reduces physical attack damage');
  assert.equal(burnedSpec.damage, healthyPhys.damage, 'Burn leaves special moves untouched');

  const eotBrnSand = applyEndOfTurnEffects({
    maxHp: 120,
    status: 'BRN',
    weather: 'sandstorm',
    types: ['Grass'],
  });
  assert.ok(eotBrnSand.statusDmg > 0 && eotBrnSand.weatherDmg > 0);
  const eotRock = applyEndOfTurnEffects({
    maxHp: 120,
    status: 'PSN',
    weather: 'sandstorm',
    types: ['Rock'],
  });
  assert.ok(eotRock.statusDmg > 0 && eotRock.weatherDmg === 0);

  const oddsClear = computeEnhancedCatchOdds({ baseOdds: 0.3, hp: 50, maxHp: 100, ballMult: 1, status: null });
  const oddsPar = computeEnhancedCatchOdds({ baseOdds: 0.3, hp: 50, maxHp: 100, ballMult: 1, status: 'PAR' });
  const oddsSlp = computeEnhancedCatchOdds({ baseOdds: 0.3, hp: 50, maxHp: 100, ballMult: 1, status: 'SLP' });
  assert.equal(BATTLE_STATUS_META.SLP.catchMult, 1.5);
  assert.equal(BATTLE_STATUS_META.PAR.catchMult, 1.25);
  assert.ok(oddsPar > oddsClear && oddsSlp > oddsPar);
});

check('Move PP bounds, Stat Stages (-3..+3), Weather multipliers & Party Switch Matchup work', () => {
  assert.equal(getMoveMaxPp({ power: 0 }), 10);
  assert.equal(getMoveMaxPp({ power: 52 }), 5);
  assert.equal(getMoveMaxPp({ power: 40 }), 10);
  assert.equal(getMoveMaxPp({ power: 34 }), 15);
  assert.equal(getMoveMaxPp({ power: 24 }), 20);

  assert.equal(getStatStageMultiplier(0), 1);
  assert.equal(getStatStageMultiplier(3), 2.5);
  assert.equal(getStatStageMultiplier(99), 2.5);
  assert.equal(getStatStageMultiplier(-3), 0.4);
  assert.equal(getStatStageMultiplier(-99), 0.4);
  assert.equal(getMoveStatEffect('metal_claw')?.stat, 'atk');

  assert.equal(BATTLE_WEATHER_META.starlight.shortTag, 'STARLIGHT');
  assert.equal(getWeatherDamageMultiplier('sun', 'Fire'), 1.3);
  assert.equal(getWeatherDamageMultiplier('sun', 'Water'), 0.7);
  assert.equal(getWeatherDamageMultiplier('rain', 'Water'), 1.3);
  assert.equal(getWeatherDamageMultiplier('starlight', 'Psychic'), 1.15);

  const counter = evaluatePartySwitchMatchup(
    { type: 'Water', moves: ['surf'] },
    'Ground',
    'Fire',
    MOVES_DB
  );
  assert.equal(counter.badge, 'counter');
  assert.equal(counter.bestMult, 4);

  const weak = evaluatePartySwitchMatchup(
    { type: 'Rock', secondaryType: 'Ground', moves: ['quick_attack'] },
    'Water',
    undefined,
    MOVES_DB
  );
  assert.equal(weak.badge, 'weak');
});

console.log(`\n🎉 All ${passed} battle system checks passed!`);
