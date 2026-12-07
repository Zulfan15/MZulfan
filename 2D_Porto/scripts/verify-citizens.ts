/**
 * Verification suite for the upgraded interactive Town Citizen system (`TOWN_CITIZENS`),
 * including Nox (Twilight Student) quests, blessings, sparring, trades, badges & companions.
 */
import assert from 'node:assert/strict';
import { gameStore } from '../src/game/store';
import { TOWN_CITIZENS } from '../src/game/pokemonRpgData';
import { PMD_POKEMON_CONFIGS } from '../src/engine/pokemonPMDAnimator';
import {
  CITIZEN_COMPANIONS,
  CITIZEN_SPARRING_TRAINERS,
  buildCitizenInteraction,
  getCitizenOverheadStatus,
  getCitizenProximityEmote,
  type CitizenContextSnapshot,
  type CitizenHostActions,
} from '../src/game/citizenSystems';

let passed = 0;
function check(label: string, fn: () => void) {
  fn();
  passed++;
  console.log(`✅ ${label}`);
}

function makeHost(log: { bubbles: Array<{ speaker: string; text: string }>; books: unknown[] }): CitizenHostActions {
  return {
    claimQuest: (questId, opts) => gameStore.claimCitizenQuest(questId, opts),
    claimDaily: (dailyId, opts) => gameStore.claimCitizenDaily(dailyId, opts, '2026-12-06'),
    completeTrade: (tradeId, matcher, partner) => gameStore.completeCitizenTrade(tradeId, matcher, partner),
    showBubble: (speaker, text) => log.bubbles.push({ speaker, text }),
    startTrainerBattle: () => {},
    openBattleBook: (detail) => log.books.push(detail),
    openModal: () => {},
    navigate: () => {},
    walkToObject: () => {},
    setAtmosphere: () => {},
    setWeather: () => {},
    triggerSparkle: () => {},
    playSfx: () => {},
  };
}

check('Every CITIZEN_COMPANIONS & CITIZEN_SPARRING_TRAINERS species exists in PMD_POKEMON_CONFIGS', () => {
  for (const [cid, spec] of Object.entries(CITIZEN_COMPANIONS)) {
    assert.ok(PMD_POKEMON_CONFIGS[spec.speciesId], `${cid} companion "${spec.speciesId}" missing in PMD_POKEMON_CONFIGS`);
  }
  for (const [cid, tr] of Object.entries(CITIZEN_SPARRING_TRAINERS)) {
    for (const mon of tr.team) {
      assert.ok(
        mon.critterId && PMD_POKEMON_CONFIGS[mon.critterId],
        `${cid} trainer member "${mon.name}" (${mon.critterId}) missing in PMD_POKEMON_CONFIGS`
      );
    }
  }
});

check('Every Town Citizen produces interactive actions instead of static 1-line dialogue', () => {
  gameStore.reset();
  gameStore.chooseStarter('charizard');
  const log = { bubbles: [], books: [] };
  const host = makeHost(log);
  const ctx: CitizenContextSnapshot = {
    atmosphere: 'day',
    weather: 'petals',
    activeFollowerId: null,
    activeFollowerName: null,
    state: gameStore.getState(),
    dateKey: '2026-12-06',
  };

  for (const citizen of TOWN_CITIZENS) {
    const res = buildCitizenInteraction(citizen, ctx, host);
    assert.ok(res.speaker.includes(citizen.name), `Missing speaker for ${citizen.id}`);
    assert.ok(res.actions.length >= 1, `Citizen ${citizen.id} should have >=1 interactive action`);
  }
});

check('Nox reacts to Time, Weather, Reshiram Follower, & completes Tier 1 + Tier 2 Sundial Quests', () => {
  gameStore.reset();
  gameStore.addCaughtToParty({
    speciesId: 'gardevoir',
    name: 'Gardevoir',
    type: 'Psychic',
    secondaryType: 'Fairy',
    level: 12,
  }); // Psychic/Fairy satisfies Tier 1 Astral check!
  const nox = TOWN_CITIZENS.find((c) => c.id === 'citizen_nox')!;
  const log = { bubbles: [], books: [] };
  const host = makeHost(log);

  // Day context -> offers Night+Stars toggle + Quest Tier 1 claim
  const dayRes = buildCitizenInteraction(
    nox,
    {
      atmosphere: 'day',
      weather: 'petals',
      activeFollowerId: 'reshiram',
      activeFollowerName: 'Reshiram',
      state: gameStore.getState(),
      dateKey: '2026-12-06',
    },
    host
  );
  assert.ok(dayRes.text.includes('Reshiram'), 'Nox should react to Reshiram follower');
  assert.ok(dayRes.actions.some((a) => a.label.includes('Night + Stars')), 'Daytime Nox offers instant Night+Stars toggle');

  const quest1Btn = dayRes.actions.find((a) => a.label.includes('Quest #1'));
  assert.ok(quest1Btn, 'Tier 1 Sundial quest button should appear when Psychic lead is in party');
  const moneyBefore = gameStore.getState().pokedollars;
  const duskBefore = gameStore.getState().bag.duskball;
  quest1Btn.onClick?.();
  assert.ok(gameStore.hasClaimedCitizenQuest('nox_astral_novice'));
  assert.equal(gameStore.getState().pokedollars, moneyBefore + 350);
  assert.equal(gameStore.getState().bag.duskball, duskBefore + 2);

  // Night + Stars + Lunala Follower -> Tier 2 Master Alignment + Twilight Blessing!
  gameStore.damagePartyMember(0, 40);
  const hpAfterDamage = gameStore.getState().party[0].hp;
  const nightRes = buildCitizenInteraction(
    nox,
    {
      atmosphere: 'night',
      weather: 'stars',
      activeFollowerId: 'lunala',
      activeFollowerName: 'Lunala',
      state: gameStore.getState(),
      dateKey: '2026-12-06',
    },
    host
  );
  assert.ok(nightRes.text.includes('Lunala'), 'Nox reacts specifically to Lunala follower');
  const quest2Btn = nightRes.actions.find((a) => a.label.includes('Quest #2'));
  assert.ok(quest2Btn, 'Tier 2 Master Alignment quest should unlock when bringing Lunala');
  quest2Btn.onClick?.();
  assert.ok(gameStore.hasClaimedCitizenQuest('nox_sundial_master'));

  const blessingBtn = nightRes.actions.find((a) => a.label.includes('Twilight Blessing'));
  assert.ok(blessingBtn, 'Twilight Blessing should be available under Night/Stars');
  blessingBtn.onClick?.();
  assert.ok(gameStore.getState().party[0].hp > hpAfterDamage, 'Twilight Blessing heals party HP');
  assert.equal(gameStore.canClaimCitizenDaily('nox:blessing', '2026-12-06'), false, 'Daily cooldown blocks double claim today');
  assert.equal(gameStore.canClaimCitizenDaily('nox:blessing', '2026-12-07'), true, 'Next calendar day resets daily gift');

  // Battle Book integration inside Nox actions
  const bookBtn = nightRes.actions.find((a) => a.label.includes('Matchup'));
  assert.ok(bookBtn);
  bookBtn.onClick?.();
  assert.equal(log.books.length, 1);
  assert.ok(CITIZEN_SPARRING_TRAINERS.citizen_nox.team.length === 3);
});

check('Citizen Overhead Status Badges & Proximity Emotes track live progress', () => {
  gameStore.reset();
  gameStore.addCaughtToParty({
    speciesId: 'gardevoir',
    name: 'Gardevoir',
    type: 'Psychic',
    secondaryType: 'Fairy',
    level: 12,
  });

  const noxCtx: CitizenContextSnapshot = {
    atmosphere: 'night',
    weather: 'stars',
    activeFollowerId: 'lunala',
    activeFollowerName: 'Lunala',
    state: gameStore.getState(),
    dateKey: '2026-12-06',
  };
  assert.equal(getCitizenOverheadStatus('citizen_nox', noxCtx).kind, 'quest');
  assert.equal(getCitizenProximityEmote('citizen_nox', noxCtx), '❗');

  gameStore.claimCitizenQuest('nox_astral_novice');
  gameStore.claimCitizenQuest('nox_sundial_master');
  const afterQuestCtx = { ...noxCtx, state: gameStore.getState() };
  assert.equal(getCitizenOverheadStatus('citizen_nox', afterQuestCtx).kind, 'gift');
  assert.equal(getCitizenProximityEmote('citizen_nox', afterQuestCtx), '🌠');
});

check('In-game Citizen Trade safeguards last Pokémon & awards Gouging Fire cleanly', () => {
  gameStore.reset();
  gameStore.chooseStarter('charizard');

  // Cannot trade when player only owns 1 Pokémon!
  const blocked = gameStore.completeCitizenTrade(
    'amber_gouging_trade',
    { wantTypes: ['Water'] },
    {
      speciesId: 'gougingfire',
      name: 'Gouging Fire',
      type: 'Fire',
      secondaryType: 'Dragon',
      level: 18,
      color: '#ef4444',
      icon: '🌋',
    }
  );
  assert.equal(blocked.ok, false);
  assert.equal(blocked.reason, 'need_more_pokemon');

  // Catch a Water Pokémon and complete trade cleanly
  gameStore.addCaughtToParty({
    speciesId: 'vaporeon',
    name: 'Vaporeon',
    type: 'Water',
    level: 10,
  });
  const okRes = gameStore.completeCitizenTrade(
    'amber_gouging_trade',
    { wantTypes: ['Water'] },
    {
      speciesId: 'gougingfire',
      name: 'Gouging Fire',
      type: 'Fire',
      secondaryType: 'Dragon',
      level: 18,
      color: '#ef4444',
      icon: '🌋',
    }
  );
  assert.equal(okRes.ok, true);
  assert.equal(okRes.tradedName, 'Vaporeon');
  assert.ok(gameStore.hasCompletedCitizenTrade('amber_gouging_trade'));
  assert.ok(
    gameStore.getState().party.some((p) => p.speciesId === 'gougingfire' && p.secondaryType === 'Dragon'),
    'Gouging Fire joins party with canonical Fire/Dragon typing'
  );
});

console.log(`\n🎉 All ${passed} Town Citizen checks passed!`);
