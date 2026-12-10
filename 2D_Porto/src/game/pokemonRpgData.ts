import type { Dir } from '../engine/types';
import type { BgmTheme } from './sfx';
import {
  ALL_POKE_TYPES,
  getDualTypeMultiplier,
  resolveSpeciesTyping,
  type PokeType,
} from './pokemonTypeChart';

export type { PokeType };
export { ALL_POKE_TYPES, getDualTypeMultiplier, resolveSpeciesTyping };

export interface PokemonMove {
  id: string;
  name: string;
  type: PokeType;
  power: number;
  accuracy: number;
  category: 'physical' | 'special' | 'status';
  effect?: 'calm' | 'heal' | 'boost';
  desc: string;
}

export const MOVES_DB: Record<string, PokemonMove> = {
  aura_sphere: {
    id: 'aura_sphere',
    name: 'Aura Sphere',
    type: 'Fighting',
    power: 42,
    accuracy: 100,
    category: 'special',
    desc: 'A focused blast of aura power from deep within that never misses.',
  },
  metal_claw: {
    id: 'metal_claw',
    name: 'Metal Claw',
    type: 'Steel',
    power: 30,
    accuracy: 95,
    category: 'physical',
    desc: 'The target is raked with steel claws. May raise the user’s Attack.',
  },
  quick_attack: {
    id: 'quick_attack',
    name: 'Quick Attack',
    type: 'Normal',
    power: 24,
    accuracy: 100,
    category: 'physical',
    desc: 'The user lunges at blinding speed, always striking first.',
  },
  force_palm: {
    id: 'force_palm',
    name: 'Force Palm',
    type: 'Fighting',
    power: 32,
    accuracy: 95,
    category: 'physical',
    effect: 'calm',
    desc: 'A shock wave strike that may calm or stun wild Pokémon.',
  },
  luster_purge: {
    id: 'luster_purge',
    name: 'Luster Purge',
    type: 'Psychic',
    power: 44,
    accuracy: 100,
    category: 'special',
    desc: 'Latios’s signature supersonic burst of dazzling psychic light.',
  },
  dragon_breath: {
    id: 'dragon_breath',
    name: 'Dragon Breath',
    type: 'Dragon',
    power: 34,
    accuracy: 95,
    category: 'special',
    effect: 'calm',
    desc: 'A mighty exhalation of draconic flame that may stun the foe.',
  },
  mist_ball: {
    id: 'mist_ball',
    name: 'Mist Ball',
    type: 'Psychic',
    power: 38,
    accuracy: 100,
    category: 'special',
    desc: 'A flurry of starlit down that weakens the target’s offense.',
  },
  moonblast: {
    id: 'moonblast',
    name: 'Moonblast',
    type: 'Fairy',
    power: 44,
    accuracy: 100,
    category: 'special',
    desc: 'Channels the radiant power of the full moon to strike the foe.',
  },
  magical_leaf: {
    id: 'magical_leaf',
    name: 'Magical Leaf',
    type: 'Grass',
    power: 32,
    accuracy: 100,
    category: 'special',
    desc: 'Glowing curious leaves pursue the target without ever missing.',
  },
  calm_mind: {
    id: 'calm_mind',
    name: 'Calm Mind',
    type: 'Psychic',
    power: 0,
    accuracy: 100,
    category: 'status',
    effect: 'heal',
    desc: 'Quietly focuses spirit to restore 35% HP and boost power.',
  },
  flamethrower: {
    id: 'flamethrower',
    name: 'Flamethrower',
    type: 'Fire',
    power: 40,
    accuracy: 100,
    category: 'special',
    desc: 'The target is scorched with an intense blast of fire.',
  },
  surf: {
    id: 'surf',
    name: 'Surf',
    type: 'Water',
    power: 40,
    accuracy: 100,
    category: 'special',
    desc: 'A towering tidal wave crashes across the battle arena.',
  },
  thunderbolt: {
    id: 'thunderbolt',
    name: 'Thunderbolt',
    type: 'Electric',
    power: 40,
    accuracy: 100,
    category: 'special',
    effect: 'calm',
    desc: 'A 100,000-volt electric blast that may paralyze the foe.',
  },
  leaf_blade: {
    id: 'leaf_blade',
    name: 'Leaf Blade',
    type: 'Grass',
    power: 38,
    accuracy: 100,
    category: 'physical',
    desc: 'Slashes the target with a razor-sharp leaf blade.',
  },
  shadow_ball: {
    id: 'shadow_ball',
    name: 'Shadow Ball',
    type: 'Ghost',
    power: 38,
    accuracy: 100,
    category: 'special',
    desc: 'Hurls a shadowy blob of astral energy at the opponent.',
  },
  rock_slide: {
    id: 'rock_slide',
    name: 'Rock Slide',
    type: 'Rock',
    power: 36,
    accuracy: 92,
    category: 'physical',
    desc: 'Large volcanic boulders are hurled from above at the target.',
  },
  x_scissor: {
    id: 'x_scissor',
    name: 'X-Scissor',
    type: 'Bug',
    power: 34,
    accuracy: 100,
    category: 'physical',
    desc: 'Slashes the foe with crossed scythes in a lightning X-strike.',
  },
  tackle: {
    id: 'tackle',
    name: 'Tackle',
    type: 'Normal',
    power: 22,
    accuracy: 100,
    category: 'physical',
    desc: 'A full-body charge attack slammed into the opponent.',
  },
  ice_beam: {
    id: 'ice_beam',
    name: 'Ice Beam',
    type: 'Ice',
    power: 44,
    accuracy: 100,
    category: 'special',
    desc: 'Strikes the target with a precision sub-zero freezing beam.',
  },
  earthquake: {
    id: 'earthquake',
    name: 'Earthquake',
    type: 'Ground',
    power: 48,
    accuracy: 100,
    category: 'physical',
    desc: 'Sets off a seismic tremor that shatters everything around.',
  },
  dragon_pulse: {
    id: 'dragon_pulse',
    name: 'Dragon Pulse',
    type: 'Dragon',
    power: 45,
    accuracy: 100,
    category: 'special',
    desc: 'Generates a shock wave of pure draconic energy from wide jaws.',
  },
  psychic: {
    id: 'psychic',
    name: 'Psychic',
    type: 'Psychic',
    power: 46,
    accuracy: 100,
    category: 'special',
    desc: 'Hits the opponent with a strong telekinetic force.',
  },
  hyper_beam: {
    id: 'hyper_beam',
    name: 'Hyper Beam',
    type: 'Normal',
    power: 56,
    accuracy: 92,
    category: 'special',
    desc: 'Unleashes an overwhelming beam of ultimate destructive energy!',
  },
  iron_head: {
    id: 'iron_head',
    name: 'Iron Head',
    type: 'Steel',
    power: 42,
    accuracy: 100,
    category: 'physical',
    desc: 'Slams the target with an iron-hard headbutt.',
  },
  giga_drain: {
    id: 'giga_drain',
    name: 'Giga Drain',
    type: 'Grass',
    power: 36,
    accuracy: 100,
    category: 'special',
    effect: 'heal',
    desc: 'Absorbs natural vitality to deal damage and restore HP.',
  },
  crunch: {
    id: 'crunch',
    name: 'Crunch',
    type: 'Dark',
    power: 42,
    accuracy: 100,
    category: 'physical',
    desc: 'Crunches down with sharp fangs to crack the foe’s defense.',
  },
  roar_of_time: {
    id: 'roar_of_time',
    name: 'Roar of Time',
    type: 'Dragon',
    power: 60,
    accuracy: 95,
    category: 'special',
    desc: 'Dialga blasts the target with cosmic energy so fierce that time itself distorts.',
  },
  spacial_rend: {
    id: 'spacial_rend',
    name: 'Spacial Rend',
    type: 'Dragon',
    power: 58,
    accuracy: 96,
    category: 'special',
    desc: 'Palkia tears the target and the very fabric of surrounding space apart.',
  },
  shadow_force: {
    id: 'shadow_force',
    name: 'Shadow Force',
    type: 'Ghost',
    power: 58,
    accuracy: 100,
    category: 'physical',
    desc: 'Giratina vanishes into the Distortion World and strikes from the shadows.',
  },
  judgment: {
    id: 'judgment',
    name: 'Judgment',
    type: 'Normal',
    power: 64,
    accuracy: 100,
    category: 'special',
    desc: 'Arceus releases countless beams of divine alpha light upon the foe.',
  },
  blue_flare: {
    id: 'blue_flare',
    name: 'Blue Flare',
    type: 'Fire',
    power: 60,
    accuracy: 95,
    category: 'special',
    desc: 'Reshiram engulfs the opponent in an intense, radiant blue truthfire.',
  },
  bolt_strike: {
    id: 'bolt_strike',
    name: 'Bolt Strike',
    type: 'Electric',
    power: 60,
    accuracy: 95,
    category: 'physical',
    desc: 'Zekrom surrounds itself with colossal azure lightning and charges the foe.',
  },
  dragon_ascent: {
    id: 'dragon_ascent',
    name: 'Dragon Ascent',
    type: 'Flying',
    power: 60,
    accuracy: 100,
    category: 'physical',
    desc: 'Rayquaza plummets from the stratosphere cloaked in emerald hurricane winds.',
  },
  precipice_blades: {
    id: 'precipice_blades',
    name: 'Precipice Blades',
    type: 'Ground',
    power: 60,
    accuracy: 95,
    category: 'physical',
    desc: 'Groudon summons tectonic magma blades that erupt from beneath the earth.',
  },
  origin_pulse: {
    id: 'origin_pulse',
    name: 'Origin Pulse',
    type: 'Water',
    power: 60,
    accuracy: 95,
    category: 'special',
    desc: 'Kyogre blasts the foe with countless beams of primordial deep-sea light.',
  },
  aeroblast: {
    id: 'aeroblast',
    name: 'Aeroblast',
    type: 'Flying',
    power: 58,
    accuracy: 96,
    category: 'special',
    desc: 'Lugia fires a pressurized vortex of ocean-gale air with high critical impact.',
  },
  psystrike: {
    id: 'psystrike',
    name: 'Psystrike',
    type: 'Psychic',
    power: 60,
    accuracy: 100,
    category: 'special',
    desc: 'Mewtwo materializes an overwhelming psychic wave that slams the target.',
  },
  dark_void: {
    id: 'dark_void',
    name: 'Dark Void',
    type: 'Dark',
    power: 56,
    accuracy: 95,
    category: 'special',
    effect: 'calm',
    desc: 'Darkrai drags the foe into a moonless world of swirling nightmare shadow.',
  },
  sunsteel_strike: {
    id: 'sunsteel_strike',
    name: 'Sunsteel Strike',
    type: 'Steel',
    power: 58,
    accuracy: 100,
    category: 'physical',
    desc: 'A blazing meteoric charge that strikes with the unstoppable force of a sun.',
  },
  moongeist_beam: {
    id: 'moongeist_beam',
    name: 'Moongeist Beam',
    type: 'Ghost',
    power: 58,
    accuracy: 100,
    category: 'special',
    desc: 'Lunala unleashes a sinister beam of full-moon spectral starlight.',
  },
  glaciate: {
    id: 'glaciate',
    name: 'Glaciate',
    type: 'Ice',
    power: 56,
    accuracy: 96,
    category: 'special',
    desc: 'Kyurem sweeps the battlefield in freezing sub-zero crystalline wind.',
  },
  dynamax_cannon: {
    id: 'dynamax_cannon',
    name: 'Dynamax Cannon',
    type: 'Dragon',
    power: 62,
    accuracy: 100,
    category: 'special',
    desc: 'Eternatus fires a concentrated crimson-violet beam from its cosmic core.',
  },
  collision_course: {
    id: 'collision_course',
    name: 'Collision Course',
    type: 'Fighting',
    power: 60,
    accuracy: 100,
    category: 'physical',
    desc: 'Koraidon rockets upward and crashes down with ancient apex impact.',
  },
  crush_grip: {
    id: 'crush_grip',
    name: 'Crush Grip',
    type: 'Normal',
    power: 58,
    accuracy: 100,
    category: 'physical',
    desc: 'Regigigas crushes the target with continental titan strength.',
  },
  electro_shot: {
    id: 'electro_shot',
    name: 'Electro Shot',
    type: 'Electric',
    power: 56,
    accuracy: 100,
    category: 'special',
    desc: 'Archaludon charges high-voltage railgun energy and fires a piercing beam.',
  },
  burning_bulwark: {
    id: 'burning_bulwark',
    name: 'Burning Bulwark',
    type: 'Fire',
    power: 56,
    accuracy: 100,
    category: 'special',
    desc: 'Gouging Fire erupts with primeval volcanic flame shields around the foe.',
  },
  headlong_rush: {
    id: 'headlong_rush',
    name: 'Headlong Rush',
    type: 'Ground',
    power: 56,
    accuracy: 100,
    category: 'physical',
    desc: 'Great Tusk barrels forward with full prehistoric tusk-shattering momentum.',
  },
  surging_strikes: {
    id: 'surging_strikes',
    name: 'Surging Strikes',
    type: 'Water',
    power: 56,
    accuracy: 100,
    category: 'physical',
    desc: 'Urshifu delivers a flowing Rapid Strike combo of three crisp water blows.',
  },
  razor_shell: {
    id: 'razor_shell',
    name: 'Razor Shell',
    type: 'Water',
    power: 48,
    accuracy: 100,
    category: 'physical',
    desc: 'Samurott slashes swiftly with honed aqua seamitar shells.',
  },
  hydro_cannon: {
    id: 'hydro_cannon',
    name: 'Hydro Cannon',
    type: 'Water',
    power: 54,
    accuracy: 95,
    category: 'special',
    desc: 'Empoleon unleashes a pressurized royal torrent of icy ocean water.',
  },
  draco_meteor: {
    id: 'draco_meteor',
    name: 'Draco Meteor',
    type: 'Dragon',
    power: 58,
    accuracy: 95,
    category: 'special',
    desc: 'Summons blazing draconic comets raining down from the upper sky.',
  },
  body_slam: {
    id: 'body_slam',
    name: 'Body Slam',
    type: 'Normal',
    power: 48,
    accuracy: 100,
    category: 'physical',
    desc: 'Snorlax drops its full colossal weight onto the foe with a ground-shaking thud.',
  },
  hydro_pump: {
    id: 'hydro_pump',
    name: 'Hydro Pump',
    type: 'Water',
    power: 54,
    accuracy: 92,
    category: 'special',
    desc: 'Gyarados blasts a raging high-pressure column of sea water at the target.',
  },
  sludge_bomb: {
    id: 'sludge_bomb',
    name: 'Sludge Bomb',
    type: 'Poison',
    power: 44,
    accuracy: 100,
    category: 'special',
    desc: 'Hurls corrosive toxic sludge that crushes Grass and Fairy defenses (0× vs Steel).',
  },
  air_slash: {
    id: 'air_slash',
    name: 'Air Slash',
    type: 'Flying',
    power: 40,
    accuracy: 96,
    category: 'special',
    desc: 'Slices with a vacuum blade of sky wind; immune to Ground counters.',
  },
  earth_power: {
    id: 'earth_power',
    name: 'Earth Power',
    type: 'Ground',
    power: 44,
    accuracy: 100,
    category: 'special',
    desc: 'Erupts subterranean tectonic energy beneath grounded foes (0× vs Flying).',
  },
  blizzard: {
    id: 'blizzard',
    name: 'Blizzard',
    type: 'Ice',
    power: 54,
    accuracy: 90,
    category: 'special',
    desc: 'A howling sub-zero tempest that shatters Dragon, Grass, Ground, and Flying.',
  },
};

export interface OverworldPokemonEncounterSpec {
  speciesId: string;
  name: string;
  title: string;
  type: PokeType;
  secondaryType?: PokeType;
  rarity: 'rare' | 'legendary';
  minLevel: number;
  maxLevel: number;
  level: number;
  icon: string;
  color: string;
  moves: string[];
  zoneName: string;
  blurb: string;
}

export type LegendaryRecruitSpec = OverworldPokemonEncounterSpec;

export const OVERWORLD_POKEMON_ENCOUNTERS: Record<string, OverworldPokemonEncounterSpec> = {
  arceus: {
    speciesId: 'arceus',
    name: 'Arceus',
    title: 'Alpha Pokémon',
    type: 'Normal',
    rarity: 'legendary',
    minLevel: 10,
    maxLevel: 30,
    level: 30,
    icon: '🌟',
    color: '#facc15',
    moves: ['judgment', 'hyper_beam', 'psychic', 'earthquake'],
    zoneName: 'Dev Center Sanctum',
    blurb: 'The Alpha Creator Pokémon watching over Zulfan’s Town from the northern plaza.',
  },
  dialga: {
    speciesId: 'dialga',
    name: 'Dialga',
    title: 'Temporal Pokémon',
    type: 'Steel',
    secondaryType: 'Dragon',
    rarity: 'legendary',
    minLevel: 8,
    maxLevel: 28,
    level: 25,
    icon: '⏳',
    color: '#38bdf8',
    moves: ['roar_of_time', 'iron_head', 'dragon_pulse', 'earthquake'],
    zoneName: 'Spear Pillar Summit',
    blurb: 'The Temporal Dragon whose diamond core commands the flow of time.',
  },
  palkia: {
    speciesId: 'palkia',
    name: 'Palkia',
    title: 'Spatial Pokémon',
    type: 'Water',
    secondaryType: 'Dragon',
    rarity: 'legendary',
    minLevel: 8,
    maxLevel: 28,
    level: 25,
    icon: '🌌',
    color: '#c084fc',
    moves: ['spacial_rend', 'surf', 'dragon_pulse', 'ice_beam'],
    zoneName: 'Spear Pillar Summit',
    blurb: 'The Spatial Dragon whose cosmic pearls bend space across dimensions.',
  },
  giratina: {
    speciesId: 'giratina',
    name: 'Giratina',
    title: 'Renegade Pokémon',
    type: 'Ghost',
    secondaryType: 'Dragon',
    rarity: 'legendary',
    minLevel: 8,
    maxLevel: 28,
    level: 25,
    icon: '👻',
    color: '#a855f7',
    moves: ['shadow_force', 'shadow_ball', 'dragon_pulse', 'crunch'],
    zoneName: 'Distortion Gate',
    blurb: 'The Renegade Sovereign guarding the dimensional rift on the southern border.',
  },
  reshiram: {
    speciesId: 'reshiram',
    name: 'Reshiram',
    title: 'Vast White Pokémon',
    type: 'Dragon',
    secondaryType: 'Fire',
    rarity: 'legendary',
    minLevel: 8,
    maxLevel: 28,
    level: 25,
    icon: '🤍',
    color: '#f97316',
    moves: ['blue_flare', 'flamethrower', 'dragon_pulse', 'psychic'],
    zoneName: 'Truth Shrine Terrace',
    blurb: 'The Vast White Dragon whose tail turbine blazes with pure truthfire.',
  },
  zekrom: {
    speciesId: 'zekrom',
    name: 'Zekrom',
    title: 'Deep Black Pokémon',
    type: 'Dragon',
    secondaryType: 'Electric',
    rarity: 'legendary',
    minLevel: 8,
    maxLevel: 28,
    level: 25,
    icon: '🖤',
    color: '#6366f1',
    moves: ['bolt_strike', 'thunderbolt', 'dragon_pulse', 'crunch'],
    zoneName: 'Ideals Spire Terrace',
    blurb: 'The Deep Black Dragon generating colossal lightning in pursuit of ideals.',
  },
  rayquaza: {
    speciesId: 'rayquaza',
    name: 'Rayquaza',
    title: 'Sky High Pokémon',
    type: 'Dragon',
    secondaryType: 'Flying',
    rarity: 'legendary',
    minLevel: 9,
    maxLevel: 30,
    level: 28,
    icon: '🐉',
    color: '#10b981',
    moves: ['dragon_ascent', 'dragon_pulse', 'flamethrower', 'hyper_beam'],
    zoneName: 'Sky Pillar Overlook',
    blurb: 'The emerald Sky Sovereign that descends from the ozone layer to test worthy trainers.',
  },
  groudon: {
    speciesId: 'groudon',
    name: 'Groudon',
    title: 'Continent Pokémon',
    type: 'Ground',
    rarity: 'legendary',
    minLevel: 9,
    maxLevel: 29,
    level: 26,
    icon: '🌋',
    color: '#dc2626',
    moves: ['precipice_blades', 'earthquake', 'flamethrower', 'rock_slide'],
    zoneName: 'Continental Ridge',
    blurb: 'The Continent Sovereign radiating searing volcanic power over the western plains.',
  },
  kyogre: {
    speciesId: 'kyogre',
    name: 'Kyogre',
    title: 'Sea Basin Pokémon',
    type: 'Water',
    rarity: 'legendary',
    minLevel: 9,
    maxLevel: 29,
    level: 26,
    icon: '🌊',
    color: '#2563eb',
    moves: ['origin_pulse', 'surf', 'ice_beam', 'thunderbolt'],
    zoneName: 'Primordial Coast',
    blurb: 'The Sea Basin Sovereign commanding endless tides along the western shore.',
  },
  lugia: {
    speciesId: 'lugia',
    name: 'Lugia',
    title: 'Diving Pokémon',
    type: 'Psychic',
    secondaryType: 'Flying',
    rarity: 'legendary',
    minLevel: 9,
    maxLevel: 29,
    level: 26,
    icon: '🪶',
    color: '#60a5fa',
    moves: ['aeroblast', 'psychic', 'surf', 'ice_beam'],
    zoneName: 'Whirl Coast Sanctuary',
    blurb: 'The silver Guardian of the Seas capable of calming forty-day storms.',
  },
  mewtwo: {
    speciesId: 'mewtwo',
    name: 'Mewtwo',
    title: 'Genetic Pokémon',
    type: 'Psychic',
    rarity: 'legendary',
    minLevel: 9,
    maxLevel: 30,
    level: 28,
    icon: '🔮',
    color: '#a855f7',
    moves: ['psystrike', 'psychic', 'aura_sphere', 'shadow_ball'],
    zoneName: 'Battle Arena Plaza',
    blurb: 'A pinnacle psychic challenger waiting outside the Battle Arena.',
  },
  darkrai: {
    speciesId: 'darkrai',
    name: 'Darkrai',
    title: 'Pitch-Black Pokémon',
    type: 'Dark',
    rarity: 'legendary',
    minLevel: 8,
    maxLevel: 28,
    level: 25,
    icon: '🌑',
    color: '#475569',
    moves: ['dark_void', 'shadow_ball', 'crunch', 'psychic'],
    zoneName: 'Newmoon Border',
    blurb: 'The Pitch-Black Mythical sentinel drifting silently in moonless shadows.',
  },
  necrozma: {
    speciesId: 'necrozma',
    name: 'Necrozma',
    title: 'Prism Pokémon',
    type: 'Psychic',
    secondaryType: 'Steel',
    rarity: 'legendary',
    minLevel: 9,
    maxLevel: 30,
    level: 28,
    icon: '🦁',
    color: '#f59e0b',
    moves: ['sunsteel_strike', 'psychic', 'iron_head', 'earthquake'],
    zoneName: 'Ultra Prism Terrace',
    blurb: 'Dusk Mane Necrozma channeling blazing solar prism light across Ultra Space.',
  },
  lunala: {
    speciesId: 'lunala',
    name: 'Lunala',
    title: 'Moone Pokémon',
    type: 'Psychic',
    secondaryType: 'Ghost',
    rarity: 'legendary',
    minLevel: 9,
    maxLevel: 29,
    level: 26,
    icon: '🌙',
    color: '#7c3aed',
    moves: ['moongeist_beam', 'shadow_ball', 'psychic', 'moonblast'],
    zoneName: 'Parthenon Moon Court',
    blurb: 'The Emissary of the Moon scattering radiant starlight above the marble sanctuary.',
  },
  solgaleo: {
    speciesId: 'solgaleo',
    name: 'Solgaleo',
    title: 'Sunne Pokémon',
    type: 'Psychic',
    secondaryType: 'Steel',
    rarity: 'legendary',
    minLevel: 9,
    maxLevel: 29,
    level: 26,
    icon: '☀️',
    color: '#eab308',
    moves: ['sunsteel_strike', 'iron_head', 'psychic', 'flamethrower'],
    zoneName: 'Radiant Sun Plaza',
    blurb: 'The Emissary of the Sun blazing with stellar solar plasma.',
  },
  latios: {
    speciesId: 'latios',
    name: 'Latios',
    title: 'Eon Pokémon',
    type: 'Dragon',
    secondaryType: 'Psychic',
    rarity: 'legendary',
    minLevel: 8,
    maxLevel: 26,
    level: 24,
    icon: '✈️',
    color: '#3b82f6',
    moves: ['luster_purge', 'dragon_pulse', 'psychic', 'surf'],
    zoneName: 'Alto Sky Overlook',
    blurb: 'The supersonic blue Eon Pokémon soaring across the eastern skyline.',
  },
  latias: {
    speciesId: 'latias',
    name: 'Latias',
    title: 'Eon Pokémon',
    type: 'Dragon',
    secondaryType: 'Psychic',
    rarity: 'legendary',
    minLevel: 8,
    maxLevel: 26,
    level: 24,
    icon: '💖',
    color: '#ec4899',
    moves: ['mist_ball', 'dragon_pulse', 'moonblast', 'calm_mind'],
    zoneName: 'Alto Garden Sky',
    blurb: 'The empathetic crimson Eon Pokémon refracting dazzling light over town.',
  },
  kyurem: {
    speciesId: 'kyurem',
    name: 'Kyurem',
    title: 'Boundary Pokémon',
    type: 'Dragon',
    secondaryType: 'Ice',
    rarity: 'legendary',
    minLevel: 9,
    maxLevel: 29,
    level: 26,
    icon: '❄️',
    color: '#38bdf8',
    moves: ['glaciate', 'ice_beam', 'dragon_pulse', 'hyper_beam'],
    zoneName: 'Glacial Summit',
    blurb: 'The Boundary Dragon cloaked in absolute zero crystalline frost.',
  },
  eternatus: {
    speciesId: 'eternatus',
    name: 'Eternatus',
    title: 'Gigantic Pokémon',
    type: 'Poison',
    secondaryType: 'Dragon',
    rarity: 'legendary',
    minLevel: 10,
    maxLevel: 30,
    level: 28,
    icon: '☄️',
    color: '#ec4899',
    moves: ['dynamax_cannon', 'sludge_bomb', 'dragon_pulse', 'flamethrower'],
    zoneName: 'Cosmic Core Border',
    blurb: 'An extraterrestrial dragon pulsing with infinite Dynamax core energy.',
  },
  koraidon: {
    speciesId: 'koraidon',
    name: 'Koraidon',
    title: 'Paradox Pokémon',
    type: 'Fighting',
    secondaryType: 'Dragon',
    rarity: 'legendary',
    minLevel: 9,
    maxLevel: 29,
    level: 26,
    icon: '🪶',
    color: '#ef4444',
    moves: ['collision_course', 'dragon_pulse', 'flamethrower', 'aura_sphere'],
    zoneName: 'Apex Canyon Trail',
    blurb: 'The Winged King of ancient eras charging with untamed primal strength.',
  },
  regigigas: {
    speciesId: 'regigigas',
    name: 'Regigigas',
    title: 'Colossal Pokémon',
    type: 'Normal',
    rarity: 'legendary',
    minLevel: 9,
    maxLevel: 29,
    level: 26,
    icon: '🗿',
    color: '#f59e0b',
    moves: ['crush_grip', 'earthquake', 'rock_slide', 'hyper_beam'],
    zoneName: 'Ancient Titan Gate',
    blurb: 'The Colossal Titan said to have towed entire continents into place.',
  },
  urshifu: {
    speciesId: 'urshifu',
    name: 'Urshifu',
    title: 'Wushu Pokémon',
    type: 'Fighting',
    secondaryType: 'Water',
    rarity: 'legendary',
    minLevel: 8,
    maxLevel: 27,
    level: 25,
    icon: '🌊',
    color: '#0ea5e9',
    moves: ['surging_strikes', 'aura_sphere', 'surf', 'iron_head'],
    zoneName: 'Rapid Strike Grounds',
    blurb: 'The Rapid Strike Wushu Master unleashing relentless torrential strikes.',
  },
  garchomp: {
    speciesId: 'garchomp',
    name: 'Garchomp',
    title: 'Mach Pokémon',
    type: 'Dragon',
    secondaryType: 'Ground',
    rarity: 'rare',
    minLevel: 7,
    maxLevel: 25,
    level: 22,
    icon: '🦈',
    color: '#2563eb',
    moves: ['draco_meteor', 'earthquake', 'dragon_pulse', 'crunch'],
    zoneName: 'Champion Ridge',
    blurb: 'A jet-fast land-shark dragon famous across Sinnoh for supersonic strikes.',
  },
  tyranitar: {
    speciesId: 'tyranitar',
    name: 'Tyranitar',
    title: 'Armor Pokémon',
    type: 'Rock',
    secondaryType: 'Dark',
    rarity: 'rare',
    minLevel: 7,
    maxLevel: 25,
    level: 22,
    icon: '🪨',
    color: '#16a34a',
    moves: ['rock_slide', 'crunch', 'earthquake', 'hyper_beam'],
    zoneName: 'Eastern Outpost',
    blurb: 'An armored mountain titan whose footfalls reshape entire valleys.',
  },
  samurott: {
    speciesId: 'samurott',
    name: 'Samurott',
    title: 'Formidable Pokémon',
    type: 'Water',
    rarity: 'rare',
    minLevel: 6,
    maxLevel: 24,
    level: 20,
    icon: '⚔️',
    color: '#0284c7',
    moves: ['razor_shell', 'surf', 'ice_beam', 'x_scissor'],
    zoneName: 'Coastal Dojo Pier',
    blurb: 'A disciplined seamitar warrior drawing twin aqua blades in the blink of an eye.',
  },
  empoleon: {
    speciesId: 'empoleon',
    name: 'Empoleon',
    title: 'Emperor Pokémon',
    type: 'Water',
    secondaryType: 'Steel',
    rarity: 'rare',
    minLevel: 6,
    maxLevel: 24,
    level: 20,
    icon: '👑',
    color: '#1d4ed8',
    moves: ['hydro_cannon', 'surf', 'iron_head', 'ice_beam'],
    zoneName: 'Mirror Lake Bank',
    blurb: 'The proud Sinnoh Emperor Pokémon whose steel-edged wings cleave ice floes.',
  },
  gyarados: {
    speciesId: 'gyarados',
    name: 'Gyarados',
    title: 'Atrocious Pokémon',
    type: 'Water',
    secondaryType: 'Flying',
    rarity: 'rare',
    minLevel: 7,
    maxLevel: 25,
    level: 22,
    icon: '🌊',
    color: '#0284c7',
    moves: ['hydro_pump', 'surf', 'crunch', 'ice_beam'],
    zoneName: 'Serpent Lagoon',
    blurb: 'A ferocious sea serpent surging out of the eastern waters.',
  },
  snorlax: {
    speciesId: 'snorlax',
    name: 'Snorlax',
    title: 'Sleeping Pokémon',
    type: 'Normal',
    rarity: 'rare',
    minLevel: 6,
    maxLevel: 24,
    level: 20,
    icon: '💤',
    color: '#0f766e',
    moves: ['body_slam', 'earthquake', 'crunch', 'hyper_beam'],
    zoneName: 'Western Meadow',
    blurb: 'A colossal relaxed giant napping peacefully along the meadow path.',
  },
  archaludon: {
    speciesId: 'archaludon',
    name: 'Archaludon',
    title: 'Alloy Pokémon',
    type: 'Steel',
    secondaryType: 'Dragon',
    rarity: 'rare',
    minLevel: 8,
    maxLevel: 26,
    level: 24,
    icon: '⚡',
    color: '#475569',
    moves: ['electro_shot', 'dragon_pulse', 'iron_head', 'thunderbolt'],
    zoneName: 'Alloy Bridge Crossing',
    blurb: 'A living steel-alloy bridge tower crackling with railgun lightning.',
  },
  salamence: {
    speciesId: 'salamence',
    name: 'Salamence',
    title: 'Dragon Pokémon',
    type: 'Dragon',
    secondaryType: 'Flying',
    rarity: 'rare',
    minLevel: 7,
    maxLevel: 25,
    level: 22,
    icon: '🐉',
    color: '#dc2626',
    moves: ['draco_meteor', 'air_slash', 'flamethrower', 'crunch'],
    zoneName: 'Crimson Wing Cliff',
    blurb: 'A fierce crimson-winged dragon streaking over the eastern cliffs.',
  },
  greattusk: {
    speciesId: 'greattusk',
    name: 'Great Tusk',
    title: 'Paradox Pokémon',
    type: 'Ground',
    secondaryType: 'Fighting',
    rarity: 'rare',
    minLevel: 8,
    maxLevel: 26,
    level: 24,
    icon: '🦣',
    color: '#b45309',
    moves: ['headlong_rush', 'earthquake', 'rock_slide', 'force_palm'],
    zoneName: 'Prehistoric Badlands',
    blurb: 'An ancient armored Paradox colossus charging with earth-shattering tusks.',
  },
  gougingfire: {
    speciesId: 'gougingfire',
    name: 'Gouging Fire',
    title: 'Paradox Pokémon',
    type: 'Fire',
    secondaryType: 'Dragon',
    rarity: 'rare',
    minLevel: 8,
    maxLevel: 26,
    level: 24,
    icon: '🔥',
    color: '#ea580c',
    moves: ['burning_bulwark', 'flamethrower', 'dragon_pulse', 'earthquake'],
    zoneName: 'Volcanic Ember Ridge',
    blurb: 'A primeval flame-crested Paradox beast cloaked in molten volcanic fire.',
  },
  lucario: {
    speciesId: 'lucario',
    name: 'Lucario',
    title: 'Aura Pokémon',
    type: 'Fighting',
    secondaryType: 'Steel',
    rarity: 'rare',
    minLevel: 6,
    maxLevel: 24,
    level: 18,
    icon: '🌀',
    color: '#2563eb',
    moves: ['aura_sphere', 'metal_claw', 'force_palm', 'quick_attack'],
    zoneName: 'Grand Marble Plaza',
    blurb: 'A keen Aura master sensing every trainer’s fighting spirit.',
  },
  charizard: {
    speciesId: 'charizard',
    name: 'Charizard',
    title: 'Flame Pokémon',
    type: 'Fire',
    secondaryType: 'Flying',
    rarity: 'rare',
    minLevel: 6,
    maxLevel: 24,
    level: 18,
    icon: '🔥',
    color: '#f97316',
    moves: ['flamethrower', 'air_slash', 'dragon_breath', 'quick_attack'],
    zoneName: 'Town Central Plaza',
    blurb: 'A fiery winged dragon blazing proudly across the central plaza.',
  },
  pikachu: {
    speciesId: 'pikachu',
    name: 'Pikachu',
    title: 'Mouse Pokémon',
    type: 'Electric',
    rarity: 'rare',
    minLevel: 6,
    maxLevel: 22,
    level: 16,
    icon: '⚡',
    color: '#eab308',
    moves: ['thunderbolt', 'quick_attack', 'iron_head', 'tackle'],
    zoneName: "Zulfan's Town",
    blurb: 'An energetic Electric-type icon sparking brightly with Thunderbolt.',
  },
};

const OVERWORLD_SPECIES_ALIASES: Record<string, string> = {
  urshifu_gmax: 'urshifu',
  necrozma_dusk_mane: 'necrozma',
  ranger: 'tyranitar',
  ace: 'mewtwo',
  twin: 'lucario',
  lebron: 'charizard',
};

export function resolveOverworldEncounterSpec(rawId?: string): OverworldPokemonEncounterSpec | null {
  if (!rawId) return null;
  const clean = rawId.toLowerCase().trim();
  if (OVERWORLD_POKEMON_ENCOUNTERS[clean]) return OVERWORLD_POKEMON_ENCOUNTERS[clean];
  if (OVERWORLD_SPECIES_ALIASES[clean]) {
    return OVERWORLD_POKEMON_ENCOUNTERS[OVERWORLD_SPECIES_ALIASES[clean]] || null;
  }
  const basePrefix = clean.split('_')[0];
  if (OVERWORLD_POKEMON_ENCOUNTERS[basePrefix]) return OVERWORLD_POKEMON_ENCOUNTERS[basePrefix];
  if (OVERWORLD_SPECIES_ALIASES[basePrefix]) {
    return OVERWORLD_POKEMON_ENCOUNTERS[OVERWORLD_SPECIES_ALIASES[basePrefix]] || null;
  }
  return null;
}

export const RECRUITABLE_LEGENDARIES: Record<
  'dialga' | 'palkia' | 'giratina' | 'arceus' | 'reshiram' | 'zekrom',
  OverworldPokemonEncounterSpec
> = {
  dialga: OVERWORLD_POKEMON_ENCOUNTERS.dialga,
  palkia: OVERWORLD_POKEMON_ENCOUNTERS.palkia,
  giratina: OVERWORLD_POKEMON_ENCOUNTERS.giratina,
  arceus: OVERWORLD_POKEMON_ENCOUNTERS.arceus,
  reshiram: OVERWORLD_POKEMON_ENCOUNTERS.reshiram,
  zekrom: OVERWORLD_POKEMON_ENCOUNTERS.zekrom,
};

/**
 * Canonical 18-Type Pokémon effectiveness lookup (supports single or dual types:
 * `getTypeMultiplier('Water', 'Fire')`, `getTypeMultiplier('Ice', 'Dragon', 'Ground')`,
 * or `getTypeMultiplier('Rock', 'Fire / Flying')`).
 */
export function getTypeMultiplier(
  moveType: string,
  defType: string,
  defType2?: string | null
): number {
  return getDualTypeMultiplier(moveType, defType, defType2);
}

export function getMovesForType(type: string): string[] {
  switch (type) {
    case 'Fire':
      return ['flamethrower', 'quick_attack', 'rock_slide', 'tackle'];
    case 'Water':
      return ['surf', 'ice_beam', 'quick_attack', 'tackle'];
    case 'Grass':
      return ['leaf_blade', 'magical_leaf', 'giga_drain', 'tackle'];
    case 'Electric':
      return ['thunderbolt', 'quick_attack', 'iron_head', 'tackle'];
    case 'Ice':
      return ['ice_beam', 'blizzard', 'quick_attack', 'surf'];
    case 'Ground':
      return ['earthquake', 'earth_power', 'rock_slide', 'tackle'];
    case 'Flying':
      return ['air_slash', 'quick_attack', 'dragon_breath', 'tackle'];
    case 'Poison':
      return ['sludge_bomb', 'shadow_ball', 'quick_attack', 'tackle'];
    case 'Psychic':
      return ['psychic', 'luster_purge', 'calm_mind', 'quick_attack'];
    case 'Dragon':
      return ['dragon_pulse', 'dragon_breath', 'flamethrower', 'quick_attack'];
    case 'Fighting':
      return ['aura_sphere', 'force_palm', 'rock_slide', 'quick_attack'];
    case 'Steel':
      return ['iron_head', 'metal_claw', 'aura_sphere', 'quick_attack'];
    case 'Bug':
      return ['x_scissor', 'magical_leaf', 'quick_attack', 'tackle'];
    case 'Ghost':
      return ['shadow_ball', 'psychic', 'calm_mind', 'quick_attack'];
    case 'Dark':
      return ['crunch', 'shadow_ball', 'quick_attack', 'tackle'];
    case 'Rock':
      return ['rock_slide', 'earthquake', 'metal_claw', 'tackle'];
    case 'Fairy':
      return ['moonblast', 'magical_leaf', 'calm_mind', 'quick_attack'];
    default:
      return ['quick_attack', 'tackle', 'force_palm', 'calm_mind'];
  }
}

export interface StarterSpec {
  id: 'lucario' | 'charizard' | 'samurott';
  name: string;
  icon: string;
  type: PokeType;
  secondaryType?: PokeType;
  subType: string;
  color: string;
  accentBg: string;
  pillar: string;
  tagline: string;
  moves: string[];
  spriteUrl: string;
}

export const STARTER_CHOICES: StarterSpec[] = [
  {
    id: 'lucario',
    name: 'Lucario',
    icon: '🐺',
    type: 'Fighting',
    secondaryType: 'Steel',
    subType: 'Fighting / Steel',
    color: '#2563eb',
    accentBg: 'from-blue-600 to-indigo-800',
    pillar: 'Aura Striker · Balanced',
    tagline: 'Loyal Aura partner with Aura Sphere and sharp tactical instincts for battles and exploration.',
    moves: ['aura_sphere', 'metal_claw', 'force_palm', 'quick_attack'],
    spriteUrl: '/assets/pokemon/lucario/Walk-Anim.png',
  },
  {
    id: 'charizard',
    name: 'Charizard',
    icon: '🔥',
    type: 'Fire',
    secondaryType: 'Flying',
    subType: 'Fire / Flying',
    color: '#ea580c',
    accentBg: 'from-orange-500 to-red-700',
    pillar: 'Flame Titan · Striker',
    tagline: 'Fierce flame dragon wielding scorching Flamethrower and soaring above the town via Poké Ride.',
    moves: ['flamethrower', 'air_slash', 'dragon_breath', 'quick_attack'],
    spriteUrl: '/assets/pokemon/charizard/Walk-Anim.png',
  },
  {
    id: 'samurott',
    name: 'Samurott',
    icon: '🌊',
    type: 'Water',
    subType: 'Water · Samurai',
    color: '#0284c7',
    accentBg: 'from-sky-500 to-blue-800',
    pillar: 'Tidal Blade · Vanguard',
    tagline: 'Disciplined seamitar samurai mastering Surf, Ice Beam, Calm Mind, and swift coastal strikes.',
    moves: ['surf', 'ice_beam', 'calm_mind', 'quick_attack'],
    spriteUrl: '/assets/pokemon/samurott/Walk-Anim.png',
  },
];

export interface TownZoneInfo {
  id: string;
  name: string;
  subtitle: string;
  icon: string;
  accent: string;
  bgm: BgmTheme;
  preferredTypes: PokeType[];
}

export function getTownZoneAt(x: number, y: number): TownZoneInfo {
  if (x >= 5 && x <= 20 && y >= 90 && y <= 98) {
    return {
      id: 'starlight-glade',
      name: 'Starlight Ember Glade',
      subtitle: 'Volcanic Forge & Geothermal Spring',
      icon: '🔥',
      accent: '#f97316',
      bgm: 'sunset',
      preferredTypes: ['Fire', 'Steel', 'Dragon'],
    };
  }
  if (x >= 5 && x <= 20 && y >= 78 && y <= 89) {
    return {
      id: 'ember-ridge',
      name: 'Ember Ridge Caldera',
      subtitle: 'Groudon Magma Peak',
      icon: '🌋',
      accent: '#dc2626',
      bgm: 'legends',
      preferredTypes: ['Fire', 'Rock', 'Dragon'],
    };
  }
  if (x >= 5 && x <= 20 && y >= 65 && y <= 77) {
    return {
      id: 'newmoon-lagoon',
      name: 'Newmoon Crescent Lagoon',
      subtitle: 'Darkrai Dream Sanctuary',
      icon: '🌑',
      accent: '#9333ea',
      bgm: 'night',
      preferredTypes: ['Psychic', 'Dark', 'Ghost'],
    };
  }
  if (x >= 21 && x <= 35 && y >= 88 && y <= 98) {
    return {
      id: 'arcade-plaza',
      name: 'Neon Game Corner',
      subtitle: 'Arcade Plaza & Prize Booth',
      icon: '🕹️',
      accent: '#ec4899',
      bgm: 'cyber',
      preferredTypes: ['Electric', 'Psychic', 'Normal'],
    };
  }
  if (x <= 24 && y <= 64) {
    return {
      id: 'coral-coast',
      name: 'Coral Coast & Marina',
      subtitle: 'Tiki Beach & Alolan Coral Atoll',
      icon: '🌊',
      accent: '#0284c7',
      bgm: 'day',
      preferredTypes: ['Water', 'Electric', 'Grass'],
    };
  }
  if (x >= 68 && y <= 46) {
    return {
      id: 'mt-coronet',
      name: 'Mt. Coronet Highlands',
      subtitle: 'Spear Pillar & Crystal Mine',
      icon: '⛰️',
      accent: '#38bdf8',
      bgm: 'legends',
      preferredTypes: ['Dragon', 'Steel', 'Rock'],
    };
  }
  if (x >= 68 && y >= 47 && y <= 76) {
    return {
      id: 'mirror-lake',
      name: 'Mirror Lake & Sakura Isle',
      subtitle: 'Soul-Dew Sanctuary & Tea Wharf',
      icon: '🌸',
      accent: '#f472b6',
      bgm: 'lofi',
      preferredTypes: ['Water', 'Psychic', 'Fairy'],
    };
  }
  if (x >= 58 && y >= 77) {
    return {
      id: 'ilex-twinleaf',
      name: 'Sacred Ilex & Twinleaf Hamlet',
      subtitle: 'Time-Shrine, Day Care & Home',
      icon: '⛩️',
      accent: '#16a34a',
      bgm: 'day',
      preferredTypes: ['Grass', 'Bug', 'Fairy'],
    };
  }
  if (x >= 35 && x <= 48 && y >= 12 && y <= 34) {
    return {
      id: 'hall-of-legends',
      name: 'Hall of Legends',
      subtitle: 'Arceus & Cosmic Guardians',
      icon: '👑',
      accent: '#eab308',
      bgm: 'legends',
      preferredTypes: ['Dragon', 'Psychic', 'Steel'],
    };
  }
  if (y >= 58) {
    return {
      id: 'route-201',
      name: 'Route 201 · South Wilds',
      subtitle: 'Crystal River & Digi-Gate Road',
      icon: '🌿',
      accent: '#22c55e',
      bgm: 'day',
      preferredTypes: ['Grass', 'Bug', 'Normal'],
    };
  }
  return {
    id: 'town-square',
    name: "Zulfan's Town Square",
    subtitle: 'Central Plaza & Civic Landmarks',
    icon: '🏡',
    accent: '#10b981',
    bgm: 'day',
    preferredTypes: ['Normal', 'Grass', 'Electric'],
  };
}

export interface RouteTrainer {
  id: string;
  name: string;
  title: string;
  x: number;
  y: number;
  facing: Dir;
  sightRange: number;
  shirtColor: string;
  hairColor: string;
  capColor: string;
  npcSpriteId: string;
  introLine: string;
  defeatLine: string;
  rewardMoney: number;
  rewardXp: number;
  arenaTheme?: 'meadow' | 'colosseum' | 'water' | 'volcanic' | 'cosmic';
  rewardBond?: number;
  bonusHeartScale?: boolean;
  defeatHealLine?: string;
  skipDefeatedMark?: boolean;
  allowRetreat?: boolean;
  retreatLine?: string;
  rotomBonusTypes?: PokeType[];
  vaultRewardTag?: string;
  team: Array<{
    name: string;
    type: PokeType;
    level: number;
    hp: number;
    critterId?: string;
    color: string;
    moves?: string[];
  }>;
}

export const CORAL_COAST_TRAINER_IDS = [
  'trainer_coral_swimmer',
  'trainer_coral_tuber',
  'trainer_coral_fisherman',
  'trainer_coral_sailor',
] as const;

export const ROUTE_TRAINERS: RouteTrainer[] = [
  {
    id: 'trainer_scout_leo',
    name: 'Youngster Leo',
    title: 'Route 201 Scout',
    x: 45,
    y: 74,
    facing: 'right',
    sightRange: 4,
    shirtColor: '#f59e0b',
    hairColor: '#78350f',
    capColor: '#ef4444',
    npcSpriteId: 'npc_char_15',
    introLine: 'Hey! Our eyes met on Route 201! Let’s battle with our Pokémon teams!',
    defeatLine: 'Whoa, sharp strategy! Here are your prize Pokédollars!',
    rewardMoney: 350,
    rewardXp: 70,
    team: [
      { name: 'Sproutling', type: 'Grass', level: 6, hp: 46, color: '#22c55e' },
      { name: 'Sparkbit', type: 'Electric', level: 7, hp: 50, color: '#eab308' },
    ],
  },
  {
    id: 'trainer_swimmer_kai',
    name: 'Mariner Kai',
    title: 'Coral Coast Diver',
    x: 20,
    y: 32,
    facing: 'right',
    sightRange: 3,
    shirtColor: '#0284c7',
    hairColor: '#0f172a',
    capColor: '#38bdf8',
    npcSpriteId: 'npc_char_25',
    introLine: 'The Coral Coast tide is calm—perfect time for a Water-type Pokémon battle!',
    defeatLine: 'Awesome! Your team surfed right over my waves!',
    rewardMoney: 480,
    rewardXp: 95,
    team: [
      { name: 'Tidefin', type: 'Water', level: 9, hp: 62, color: '#3b82f6' },
      { name: 'Coralix', type: 'Water', level: 10, hp: 68, color: '#06b6d4' },
    ],
  },
  {
    id: 'trainer_smith_bren',
    name: 'Forgemaster Bren',
    title: 'Starlight Glade Smith',
    x: 17,
    y: 94,
    facing: 'down',
    sightRange: 3,
    shirtColor: '#991b1b',
    hairColor: '#451a03',
    capColor: '#f97316',
    npcSpriteId: 'npc_char_3',
    introLine: 'Welcome to Starlight Ember Glade! Prove your team’s mettle beside our magma forge!',
    defeatLine: 'What a scorching battle! Even our forged steel can’t outshine your team!',
    rewardMoney: 620,
    rewardXp: 120,
    team: [
      { name: 'Emberfox', type: 'Fire', level: 11, hp: 74, color: '#f97316' },
      { name: 'Ferrocore', type: 'Steel', level: 12, hp: 82, color: '#64748b' },
    ],
  },
  {
    id: 'trainer_hex_luna',
    name: 'Mystic Luna',
    title: 'Newmoon Dreamer',
    x: 24,
    y: 74,
    facing: 'left',
    sightRange: 4,
    shirtColor: '#6b21a8',
    hairColor: '#1e1b4b',
    capColor: '#a855f7',
    npcSpriteId: 'npc_char_19',
    introLine: 'The Newmoon mist whispers your name... Can your mind pierce our illusions?',
    defeatLine: 'Your partner’s aura cut cleanly through the dream haze...',
    rewardMoney: 680,
    rewardXp: 135,
    team: [
      { name: 'Wispgeist', type: 'Ghost', level: 12, hp: 78, color: '#9333ea' },
      { name: 'Psybloom', type: 'Psychic', level: 13, hp: 86, color: '#c084fc' },
    ],
  },
  {
    id: 'trainer_ace_dante',
    name: 'Ace Trainer Dante',
    title: 'Coronet Peak Guardian',
    x: 72,
    y: 25,
    facing: 'down',
    sightRange: 3,
    shirtColor: '#1e293b',
    hairColor: '#dc2626',
    capColor: '#facc15',
    npcSpriteId: 'npc_char_4',
    introLine: 'Only elite Trainers reach the heights of Mt. Coronet! Show me your training!',
    defeatLine: 'Extraordinary! You truly deserve a place in the Hall of Fame!',
    rewardMoney: 950,
    rewardXp: 185,
    team: [
      { name: 'Dracospark', type: 'Dragon', level: 15, hp: 96, color: '#6366f1' },
      { name: 'Aegisblade', type: 'Steel', level: 16, hp: 104, color: '#94a3b8' },
    ],
  },
  {
    id: 'trainer_coral_swimmer',
    name: 'Swimmer♀ Shelly',
    title: 'Coral Coast Swimmer',
    x: 14,
    y: 12,
    facing: 'right',
    sightRange: 3,
    shirtColor: '#06b6d4',
    hairColor: '#f59e0b',
    capColor: '#38bdf8',
    npcSpriteId: 'npc_char_31',
    introLine: 'Careful along North Pearl Cove! Our Surf Association swimmers never miss a wave battle!',
    defeatLine: 'Splashdown! Your team carved right through my reef currents!',
    rewardMoney: 420,
    rewardXp: 110,
    arenaTheme: 'water',
    team: [
      {
        name: 'Staryu',
        critterId: 'staryu',
        type: 'Water',
        level: 14,
        hp: 78,
        color: '#d97706',
        moves: ['surf', 'quick_attack', 'calm_mind'],
      },
      {
        name: 'Mantine',
        critterId: 'mantine',
        type: 'Water',
        level: 15,
        hp: 88,
        color: '#1e3a8a',
        moves: ['surf', 'air_slash', 'ice_beam'],
      },
    ],
  },
  {
    id: 'trainer_coral_tuber',
    name: 'Tuber♂ Pip',
    title: 'North Cove Sand Tuber',
    x: 16,
    y: 7,
    facing: 'right',
    sightRange: 3,
    shirtColor: '#facc15',
    hairColor: '#92400e',
    capColor: '#fb7185',
    npcSpriteId: 'npc_char_7',
    introLine: 'Hey! Watch my sandcastle tower! Nobody steps past North Cove without a beach battle!',
    defeatLine: 'Whoa, you soaked my whole floatie! Take these Pokédollars!',
    rewardMoney: 340,
    rewardXp: 85,
    arenaTheme: 'water',
    team: [
      {
        name: 'Tentacool',
        critterId: 'tentacool',
        type: 'Water',
        level: 12,
        hp: 70,
        color: '#0284c7',
        moves: ['surf', 'sludge_bomb', 'quick_attack'],
      },
      {
        name: 'Wingull',
        critterId: 'wingull',
        type: 'Water',
        level: 13,
        hp: 72,
        color: '#38bdf8',
        moves: ['surf', 'air_slash', 'quick_attack'],
      },
    ],
  },
  {
    id: 'trainer_coral_fisherman',
    name: 'Fisherman Wade',
    title: 'Coral Coast Angler',
    x: 14,
    y: 19,
    facing: 'right',
    sightRange: 3,
    shirtColor: '#1d4ed8',
    hairColor: '#451a03',
    capColor: '#fde047',
    npcSpriteId: 'npc_char_16',
    introLine: 'Just reeled in a fresh catch off Sea-Glass Cape! Let’s see if your team hooks a win!',
    defeatLine: 'Reel nice battle! Keep chaining catches at the Bubbling Spots!',
    rewardMoney: 520,
    rewardXp: 135,
    arenaTheme: 'water',
    team: [
      {
        name: 'Chinchou',
        critterId: 'chinchou',
        type: 'Water',
        level: 14,
        hp: 82,
        color: '#1d4ed8',
        moves: ['surf', 'thunderbolt', 'quick_attack'],
      },
      {
        name: 'Tentacool',
        critterId: 'tentacool',
        type: 'Water',
        level: 15,
        hp: 84,
        color: '#0284c7',
        moves: ['surf', 'sludge_bomb', 'ice_beam'],
      },
      {
        name: 'Gyarados',
        critterId: 'gyarados',
        type: 'Water',
        level: 16,
        hp: 102,
        color: '#2563eb',
        moves: ['surf', 'crunch', 'ice_beam'],
      },
    ],
  },
  {
    id: 'trainer_coral_sailor',
    name: 'Sailor Briggs',
    title: 'Coconut Cape Deckhand',
    x: 22,
    y: 23,
    facing: 'left',
    sightRange: 3,
    shirtColor: '#1e3a8a',
    hairColor: '#334155',
    capColor: '#ffffff',
    npcSpriteId: 'npc_char_28',
    introLine: 'Ahoy! Guards of the Coconut Cape Volleyball Court challenge all passersby! Aye-aye!',
    defeatLine: 'Blistering barnacles! You sank my whole deck crew!',
    rewardMoney: 560,
    rewardXp: 145,
    arenaTheme: 'water',
    team: [
      {
        name: 'Wingull',
        critterId: 'wingull',
        type: 'Water',
        level: 15,
        hp: 82,
        color: '#38bdf8',
        moves: ['surf', 'air_slash', 'quick_attack'],
      },
      {
        name: 'Staryu',
        critterId: 'staryu',
        type: 'Water',
        level: 16,
        hp: 86,
        color: '#d97706',
        moves: ['surf', 'thunderbolt', 'ice_beam'],
      },
      {
        name: 'Samurott',
        critterId: 'samurott',
        type: 'Water',
        level: 17,
        hp: 108,
        color: '#0284c7',
        moves: ['razor_shell', 'surf', 'x_scissor'],
      },
    ],
  },
];

export interface TownCitizen {
  id: string;
  name: string;
  title: string;
  x: number;
  y: number;
  facing: Dir;
  npcSpriteId: string;
  dialogue: string;
}

export const TOWN_CITIZENS: TownCitizen[] = [
  {
    id: 'citizen_kaien',
    name: 'Tamer Kaien',
    title: 'Cobalt Scout',
    x: 50,
    y: 47,
    facing: 'down',
    npcSpriteId: 'npc_char_1',
    dialogue: 'Looking for adventure? Every Legendary in Zulfan Town can now be battled and caught with Poké Balls!',
  },
  {
    id: 'citizen_toby',
    name: 'Toby',
    title: 'Meadow Camper',
    x: 35,
    y: 54,
    facing: 'right',
    npcSpriteId: 'npc_char_8',
    dialogue: 'The breeze near the Ranger trail is great for raising Friendship with your follower Pokémon!',
  },
  {
    id: 'citizen_amber',
    name: 'Amber',
    title: 'Sunset Tamer',
    x: 54,
    y: 45,
    facing: 'left',
    npcSpriteId: 'npc_char_10',
    dialogue: 'Try switching the sky to Sunset from the HUD and grabbing a Moomoo Latte at the Poké-Café!',
  },
  {
    id: 'citizen_marina',
    name: 'Marina',
    title: 'Coral Swimmer',
    x: 22,
    y: 68,
    facing: 'down',
    npcSpriteId: 'npc_char_14',
    dialogue: 'Mount Poké Ride (R) to surf across Turquoise Bay and spot Kyogre along the Primordial Coast!',
  },
  {
    id: 'citizen_nox',
    name: 'Nox',
    title: 'Twilight Student',
    x: 49,
    y: 33,
    facing: 'down',
    npcSpriteId: 'npc_char_18',
    dialogue: 'Legend says Lunala’s Anistar Sundial aligns straight with Arceus and Solgaleo beneath the stars!',
  },
  {
    id: 'citizen_kael',
    name: 'Kael',
    title: 'Shadow Rival',
    x: 49,
    y: 82,
    facing: 'up',
    npcSpriteId: 'npc_char_21',
    dialogue: 'Have you crossed the South Portal into Digi-Sanctuary or challenged Giratina at the Distortion Gate?',
  },
  {
    id: 'citizen_celine',
    name: 'Celine',
    title: 'Sapphire Guide',
    x: 39,
    y: 50,
    facing: 'right',
    npcSpriteId: 'npc_char_22',
    dialogue: 'Stop by Nurse Mira at the Poké Center anytime for a 100% Party heal and Bill’s PC Box access!',
  },
  {
    id: 'citizen_raiden',
    name: 'Raiden',
    title: 'Thunder Ace',
    x: 70,
    y: 47,
    facing: 'left',
    npcSpriteId: 'npc_char_23',
    dialogue: 'Mewtwo waits inside the Battle Arena! High-speed moves and type advantage win every duel.',
  },
  {
    id: 'citizen_aqua',
    name: 'Aqua',
    title: 'Harbour Navigator',
    x: 24,
    y: 70,
    facing: 'right',
    npcSpriteId: 'npc_char_27',
    dialogue: 'The southern winds from Harbour Town carry tales of ancient sea charts and Lugia’s silver wings!',
  },
  {
    id: 'citizen_riku',
    name: 'Riku',
    title: 'Coastal Runner',
    x: 62,
    y: 56,
    facing: 'left',
    npcSpriteId: 'npc_char_33',
    dialogue: 'Stock up on Ultra Balls and Hyper Potions with Clerk Kevin at Poké Mart before hunting Legendaries!',
  },
  {
    id: 'citizen_vance',
    name: 'Vance',
    title: 'Victory Road Ace',
    x: 52,
    y: 15,
    facing: 'down',
    npcSpriteId: 'npc_char_34',
    dialogue: 'Collect all 8 Sinnoh Gym Badges and test your team’s signature moves across every world!',
  },
  {
    id: 'citizen_coral_ranger',
    name: 'Beach Ranger Garrick',
    title: 'Coral Coast Warden',
    x: 22,
    y: 14,
    facing: 'down',
    npcSpriteId: 'npc_char_13',
    dialogue: 'Alola! Complete all 5 Coral Coast Beachcomber Stamps to earn the Wailmer Pail & coastal rewards!',
  },
];

export interface RoamingSpot {
  id: string;
  name: string;
  x: number;
  y: number;
}

export const ROAMING_LEGENDARY_SPOTS: RoamingSpot[] = [
  { id: 'ilex', name: 'Sacred Ilex Shrine', x: 67, y: 95 },
  { id: 'souldew', name: 'Mirror Lake Sakura Island', x: 83, y: 61 },
  { id: 'spear', name: 'Mt. Coronet Spear Pillar', x: 87, y: 12 },
  { id: 'ember-glade', name: 'Starlight Ember Glade', x: 12, y: 95 },
];

export interface RpgMartItem {
  key: 'pokeball' | 'greatball' | 'ultraball' | 'duskball' | 'potion' | 'super_potion' | 'repel' | 'super_rod';
  name: string;
  icon: string;
  price: number;
  isKeyItem?: boolean;
  desc: string;
}

export const MART_RPG_ITEMS: RpgMartItem[] = [
  { key: 'pokeball', name: 'Poké Ball', icon: '🔴', price: 150, desc: 'Standard capsule for catching wild Pokémon.' },
  { key: 'greatball', name: 'Great Ball', icon: '🔵', price: 400, desc: '1.5× catch rate over a regular Poké Ball.' },
  { key: 'ultraball', name: 'Ultra Ball', icon: '🟡', price: 800, desc: '2.0× catch rate — reliable for rare species.' },
  { key: 'duskball', name: 'Dusk Ball', icon: '🟢', price: 650, desc: 'Very effective (2.4×) at night or near volcanic caves.' },
  { key: 'potion', name: 'Potion', icon: '🧪', price: 200, desc: 'Restores +30 HP to a Party Pokémon or in battle.' },
  { key: 'super_potion', name: 'Super Potion', icon: '⚗️', price: 500, desc: 'Quickly restores +70 HP to a Pokémon.' },
  { key: 'repel', name: 'Max Repel', icon: '💨', price: 250, desc: 'Repels weak wild encounters in tall grass for 60 steps.' },
  {
    key: 'super_rod',
    name: 'Super Rod',
    icon: '🎣',
    price: 1200,
    isKeyItem: true,
    desc: 'Upgrades your fishing rod (F key) for rare Water Pokémon & Shinies!',
  },
];

export function detectRealWorldAtmosphere(): 'day' | 'sunset' | 'night' {
  const hour = new Date().getHours();
  if (hour >= 17 && hour <= 18) return 'sunset';
  if (hour >= 19 || hour <= 5) return 'night';
  return 'day';
}

export function getFollowerBiomeReaction(
  followerName: string,
  zone: TownZoneInfo,
  atmosphere: 'day' | 'sunset' | 'night',
  weather: string
): { emote: string; line: string } {
  if (weather === 'rain') {
    return {
      emote: '💧',
      line: `${followerName} splashes playfully in the raindrops and glances happily back at you!`,
    };
  }
  if (atmosphere === 'night') {
    return {
      emote: '✨',
      line: `${followerName} gazes up at the starry sky over ${zone.name} with sparkling eyes!`,
    };
  }
  if (zone.id === 'starlight-glade') {
    return {
      emote: '🔥',
      line: `${followerName} warms up beside Starlight Ember Glade’s embers and cheers you on!`,
    };
  }
  if (zone.id === 'mirror-lake') {
    return {
      emote: '🌸',
      line: `${followerName} admires the cherry blossom reflections dancing across Mirror Lake!`,
    };
  }
  if (zone.id === 'coral-coast') {
    return {
      emote: '🌊',
      line: `${followerName} enjoys the cool ocean breeze and rolling waves of Coral Coast!`,
    };
  }
  if (zone.id === 'mt-coronet' || zone.id === 'ember-ridge') {
    return {
      emote: '⚡',
      line: `${followerName} senses a powerful legendary aura resonating across ${zone.name}!`,
    };
  }
  return {
    emote: '❤️',
    line: `${followerName} gives a joyful little hop! Your friendship bond grew stronger.`,
  };
}

// ─── Department Store, Fossil Lab, Evolution & Dex Milestones ───

export interface MartDepartmentItem {
  key: string;
  category: 'balls' | 'medicine' | 'drinks' | 'tms' | 'gear';
  name: string;
  icon: string;
  price: number;
  isKeyItem?: boolean;
  tmMoveId?: string;
  minBadges?: number;
  desc: string;
}

export const MART_DAILY_DEAL_POOL = [
  'ultraball',
  'duskball',
  'luxuryball',
  'hyper_potion',
  'full_restore',
  'revive',
  'heart_scale',
  'lemonade',
] as const;

export function getDailyMartDealKey(dateStr = new Date().toISOString().slice(0, 10)): string {
  let hash = 0;
  for (let i = 0; i < dateStr.length; i++) {
    hash = (hash * 31 + dateStr.charCodeAt(i)) >>> 0;
  }
  return MART_DAILY_DEAL_POOL[hash % MART_DAILY_DEAL_POOL.length];
}

export const MART_DEPARTMENT_CATALOG: MartDepartmentItem[] = [
  // Poké Balls
  { key: 'pokeball', category: 'balls', name: 'Poké Ball', icon: '🔴', price: 150, desc: 'Standard capsule. Buy 10 at once to get 1 free Premier Ball!' },
  { key: 'greatball', category: 'balls', name: 'Great Ball', icon: '🔵', price: 400, desc: '1.5× higher catch rate than a standard Poké Ball.' },
  { key: 'ultraball', category: 'balls', name: 'Ultra Ball', icon: '🟡', price: 800, desc: '2.0× catch rate — trusted for rare & roaming encounters.' },
  { key: 'duskball', category: 'balls', name: 'Dusk Ball', icon: '🟢', price: 650, desc: 'High 2.4× catch rate at night or inside volcanic glades.' },
  { key: 'netball', category: 'balls', name: 'Net Ball', icon: '🕸️', price: 500, desc: '2.2× catch rate especially for Water & Bug-type Pokémon.' },
  { key: 'quickball', category: 'balls', name: 'Quick Ball', icon: '⚡', price: 700, desc: '2.1× fast-throw catch bonus early in battle.' },
  { key: 'luxuryball', category: 'balls', name: 'Luxury Ball', icon: '🖤', price: 1000, desc: '2.1× catch rate & caught Pokémon start at 120 Friendship!' },
  // Medicine & Utility
  { key: 'potion', category: 'medicine', name: 'Potion', icon: '🧪', price: 200, desc: 'Restores +30 HP to a Party Pokémon in Bag or battle.' },
  { key: 'super_potion', category: 'medicine', name: 'Super Potion', icon: '⚗️', price: 500, desc: 'Quickly restores +70 HP to an injured Pokémon.' },
  { key: 'hyper_potion', category: 'medicine', name: 'Hyper Potion', icon: '🧬', price: 1000, desc: 'Restores +150 HP — essential for Colosseum & Bosses!' },
  { key: 'full_restore', category: 'medicine', name: 'Full Restore', icon: '✨', price: 1800, desc: 'Fully restores 100% Max HP to any conscious Party Pokémon!' },
  { key: 'revive', category: 'medicine', name: 'Revive', icon: '💎', price: 750, desc: 'Revives a fainted Pokémon and restores 50% of its Max HP.' },
  { key: 'repel', category: 'medicine', name: 'Max Repel', icon: '💨', price: 250, desc: 'Keeps wild encounters away in tall grass for 60 steps.' },
  { key: 'heart_scale', category: 'medicine', name: 'Heart Scale', icon: '🩷', price: 450, desc: 'Used at the Poké Center Move Relearner to teach new moves.' },
  // Fresh Vending Drinks (Synced with 2D Cooler!)
  { key: 'fresh_water', category: 'drinks', name: 'Fresh Water', icon: '💧', price: 100, desc: 'High-value cold spring water — restores +50 HP in Bag or battle!' },
  { key: 'soda_pop', category: 'drinks', name: 'Soda Pop', icon: '🥤', price: 150, desc: 'Fizzy vending drink — restores +60 HP at a bargain price!' },
  { key: 'lemonade', category: 'drinks', name: 'Lemonade', icon: '🍋', price: 200, desc: 'Sweet department-store classic — restores +80 HP & +6 Bond!' },
  // TMs
  { key: 'tm_thunderbolt', category: 'tms', tmMoveId: 'thunderbolt', name: 'TM24 Thunderbolt', icon: '💿', price: 900, desc: 'Teach a 100,000-volt Electric blast to any Party Pokémon!' },
  { key: 'tm_flamethrower', category: 'tms', tmMoveId: 'flamethrower', name: 'TM35 Flamethrower', icon: '💿', price: 900, desc: 'Teach a scorching Fire stream to any Party Pokémon!' },
  { key: 'tm_surf', category: 'tms', tmMoveId: 'surf', name: 'HM03 Surf', icon: '💿', price: 900, desc: 'Teach a crashing ocean wave to any Party Pokémon!' },
  { key: 'tm_ice_beam', category: 'tms', tmMoveId: 'ice_beam', name: 'TM13 Ice Beam', icon: '💿', price: 1100, desc: 'Teach a precision sub-zero freezing beam!' },
  { key: 'tm_shadow_ball', category: 'tms', tmMoveId: 'shadow_ball', name: 'TM30 Shadow Ball', icon: '💿', price: 1000, desc: 'Teach an astral sphere of shadowy energy!' },
  { key: 'tm_dragon_pulse', category: 'tms', tmMoveId: 'dragon_pulse', name: 'TM59 Dragon Pulse', icon: '💿', price: 1200, desc: 'Teach a shock wave of pure draconic power!' },
  { key: 'tm_earthquake', category: 'tms', tmMoveId: 'earthquake', name: 'TM26 Earthquake', icon: '💿', price: 1300, desc: 'Teach a massive seismic ground-shattering move!' },
  { key: 'tm_psychic', category: 'tms', tmMoveId: 'psychic', name: 'TM29 Psychic', icon: '💿', price: 1200, desc: 'Teach a powerful telekinetic force attack!' },
  // Stones & Key Gear
  { key: 'fire_stone', category: 'gear', name: 'Fire Stone', icon: '🔥', price: 1000, desc: 'Fiery crimson Evolution Stone (use in Professor’s Lab).' },
  { key: 'water_stone', category: 'gear', name: 'Water Stone', icon: '💧', price: 1000, desc: 'Ocean sapphire Evolution Stone (use in Professor’s Lab).' },
  { key: 'thunder_stone', category: 'gear', name: 'Thunder Stone', icon: '⚡', price: 1000, desc: 'Golden lightning Evolution Stone (use in Professor’s Lab).' },
  { key: 'dawn_stone', category: 'gear', name: 'Dawn Stone', icon: '✨', price: 1100, desc: 'Sparkling dawn stone for Mega/Apex Evolution at the Lab!' },
  { key: 'super_rod', category: 'gear', name: 'Super Rod', icon: '🎣', price: 1200, isKeyItem: true, desc: 'Upgrades fishing (F key) for rare Water Pokémon & Shinies!' },
  { key: 'soothe_bell', category: 'gear', name: 'Soothe Bell', icon: '🔔', price: 950, isKeyItem: true, desc: 'Soothing chime — doubles Partner Friendship gains!' },
  { key: 'amulet_coin', category: 'gear', name: 'Amulet Coin', icon: '🪙', price: 1400, isKeyItem: true, desc: 'Lucky charm — boosts all ₽ battle & loot payouts by +50%!' },
];

export interface SellableLootItem {
  key: string;
  name: string;
  icon: string;
  sellPrice: number;
  desc: string;
}

export const SELLABLE_LOOT_CATALOG: SellableLootItem[] = [
  { key: 'nugget', name: 'Gold Nugget', icon: '🥇', sellPrice: 1000, desc: 'A lump of pure gold — fetches a huge price at the counter!' },
  { key: 'star_piece', name: 'Star Piece', icon: '🌟', sellPrice: 1200, desc: 'Shimmering shard of a meteorite prized by collectors.' },
  { key: 'pearl', name: 'Sea Pearl', icon: '🦪', sellPrice: 500, desc: 'Pretty ocean pearl fished up along Coral Coast.' },
  { key: 'heart_scale', name: 'Heart Scale', icon: '🩷', sellPrice: 200, desc: 'Lovely heart-shaped scale used by the Move Relearner.' },
  { key: 'oran_berry', name: 'Oran Berry', icon: '🫐', sellPrice: 60, desc: 'Fresh blue berry harvested in Berry Garden.' },
  { key: 'sitrus_berry', name: 'Sitrus Berry', icon: '🍋', sellPrice: 120, desc: 'High-grade golden berry from Berry Garden.' },
  { key: 'helix_fossil', name: 'Helix Fossil', icon: '🐚', sellPrice: 400, desc: 'Ancient spiral fossil (better revived at Professor’s Lab!).' },
  { key: 'dome_fossil', name: 'Dome Fossil', icon: '🪨', sellPrice: 400, desc: 'Ancient armored shell fossil (revivable at Professor’s Lab!).' },
  { key: 'old_amber', name: 'Old Amber', icon: '🟠', sellPrice: 550, desc: 'Golden resin containing prehistoric dragon DNA!' },
];

export interface FossilSpec {
  itemKey: 'helix_fossil' | 'dome_fossil' | 'old_amber';
  fossilName: string;
  fossilIcon: string;
  speciesId: string;
  pokemonName: string;
  pokemonIcon: string;
  type: PokeType;
  secondaryType?: PokeType;
  level: number;
  color: string;
  moves: string[];
  lore: string;
}

export const FOSSIL_REVIVE_SPECS: FossilSpec[] = [
  {
    itemKey: 'helix_fossil',
    fossilName: 'Helix Fossil',
    fossilIcon: '🐚',
    speciesId: 'omanyte',
    pokemonName: 'Omanyte',
    pokemonIcon: '🐚',
    type: 'Rock',
    secondaryType: 'Water',
    level: 15,
    color: '#0284c7',
    moves: ['surf', 'rock_slide', 'ice_beam', 'tackle'],
    lore: 'Ancient spiral-shelled sea dweller revived from the prehistoric reefs.',
  },
  {
    itemKey: 'dome_fossil',
    fossilName: 'Dome Fossil',
    fossilIcon: '🪨',
    speciesId: 'kabuto',
    pokemonName: 'Kabuto',
    pokemonIcon: '🦀',
    type: 'Rock',
    secondaryType: 'Water',
    level: 15,
    color: '#b45309',
    moves: ['rock_slide', 'surf', 'x_scissor', 'quick_attack'],
    lore: 'Seafloor predator protected by a fossilized shell as hard as steel.',
  },
  {
    itemKey: 'old_amber',
    fossilName: 'Old Amber',
    fossilIcon: '🟠',
    speciesId: 'aerodactyl',
    pokemonName: 'Aerodactyl',
    pokemonIcon: '🦅',
    type: 'Rock',
    secondaryType: 'Flying',
    level: 18,
    color: '#6366f1',
    moves: ['rock_slide', 'air_slash', 'earthquake', 'hyper_beam'],
    lore: 'Ferocious prehistoric ruler of the skies resurrected from golden amber!',
  },
];

export interface EvolutionRule {
  speciesId: string;
  branchId?: string;
  evolvedSpeciesId?: string;
  evolvedName: string;
  evolvedType: PokeType;
  evolvedSecondaryType?: PokeType;
  evolvedIcon: string;
  evolvedColor?: string;
  isIntermediate?: boolean;
  reqStone?: 'fire_stone' | 'water_stone' | 'thunder_stone' | 'dawn_stone';
  reqLevel?: number;
  reqFriendship?: number;
  bonusHp: number;
  newMoveId: string;
  desc: string;
}

export const EVOLUTION_RULES: EvolutionRule[] = [
  // Starter Mega / Regional Ascensions
  {
    speciesId: 'lucario',
    evolvedName: 'Mega Lucario',
    evolvedType: 'Fighting',
    evolvedSecondaryType: 'Steel',
    evolvedIcon: '🐺',
    evolvedColor: '#2563eb',
    reqStone: 'dawn_stone',
    reqFriendship: 150,
    bonusHp: 28,
    newMoveId: 'hyper_beam',
    desc: 'Unlocks peak Aura Mega form via Dawn Stone or Friendship ≥ 150.',
  },
  {
    speciesId: 'charizard',
    evolvedName: 'Mega Charizard X',
    evolvedType: 'Fire',
    evolvedSecondaryType: 'Dragon',
    evolvedIcon: '🐉',
    evolvedColor: '#0284c7',
    reqStone: 'fire_stone',
    reqLevel: 14,
    bonusHp: 30,
    newMoveId: 'dragon_pulse',
    desc: 'Awakens blue dragon flames (Fire/Dragon) via Fire Stone or Lv. 14.',
  },
  {
    speciesId: 'samurott',
    evolvedName: 'Hisuian Samurott',
    evolvedType: 'Water',
    evolvedSecondaryType: 'Dark',
    evolvedIcon: '🌊',
    evolvedColor: '#1d4ed8',
    reqStone: 'water_stone',
    reqLevel: 14,
    bonusHp: 28,
    newMoveId: 'crunch',
    desc: 'Unleashes the dark tidal samurai form (Water/Dark) via Water Stone or Lv. 14.',
  },
  // Prehistoric Fossil Evolutions
  {
    speciesId: 'omanyte',
    evolvedSpeciesId: 'omastar',
    evolvedName: 'Omastar',
    evolvedType: 'Rock',
    evolvedSecondaryType: 'Water',
    evolvedIcon: '🦑',
    evolvedColor: '#0284c7',
    reqStone: 'water_stone',
    reqLevel: 20,
    bonusHp: 24,
    newMoveId: 'ice_beam',
    desc: 'Evolves spiked ancient armor via Water Stone or Lv. 20.',
  },
  {
    speciesId: 'kabuto',
    evolvedSpeciesId: 'kabutops',
    evolvedName: 'Kabutops',
    evolvedType: 'Rock',
    evolvedSecondaryType: 'Water',
    evolvedIcon: '⚔️',
    evolvedColor: '#b45309',
    reqStone: 'dawn_stone',
    reqLevel: 20,
    bonusHp: 24,
    newMoveId: 'earthquake',
    desc: 'Evolves razor scythe blades via Dawn Stone or Lv. 20.',
  },
  {
    speciesId: 'aerodactyl',
    evolvedName: 'Mega Aerodactyl',
    evolvedType: 'Rock',
    evolvedSecondaryType: 'Flying',
    evolvedIcon: '🦅',
    evolvedColor: '#6366f1',
    reqStone: 'dawn_stone',
    reqLevel: 22,
    bonusHp: 28,
    newMoveId: 'earthquake',
    desc: 'Restores jagged prehistoric apex crest via Dawn Stone or Lv. 22.',
  },
  // Eevee 4-Way Branching Evolutions (Water / Thunder / Fire / Dawn-Bond)
  {
    speciesId: 'eevee',
    branchId: 'eevee_vaporeon',
    evolvedSpeciesId: 'vaporeon',
    evolvedName: 'Vaporeon',
    evolvedType: 'Water',
    evolvedIcon: '💧',
    evolvedColor: '#0284c7',
    reqStone: 'water_stone',
    bonusHp: 28,
    newMoveId: 'surf',
    desc: 'Aquatic Bubble Jet evolution — requires 1× Water Stone.',
  },
  {
    speciesId: 'eevee',
    branchId: 'eevee_jolteon',
    evolvedSpeciesId: 'jolteon',
    evolvedName: 'Jolteon',
    evolvedType: 'Electric',
    evolvedIcon: '⚡',
    evolvedColor: '#eab308',
    reqStone: 'thunder_stone',
    bonusHp: 26,
    newMoveId: 'thunderbolt',
    desc: '10,000-volt Lightning evolution — requires 1× Thunder Stone.',
  },
  {
    speciesId: 'eevee',
    branchId: 'eevee_flareon',
    evolvedSpeciesId: 'flareon',
    evolvedName: 'Flareon',
    evolvedType: 'Fire',
    evolvedIcon: '🔥',
    evolvedColor: '#ea580c',
    reqStone: 'fire_stone',
    bonusHp: 26,
    newMoveId: 'flamethrower',
    desc: 'Blazing Flame evolution — requires 1× Fire Stone.',
  },
  {
    speciesId: 'eevee',
    branchId: 'eevee_espeon',
    evolvedSpeciesId: 'espeon',
    evolvedName: 'Espeon',
    evolvedType: 'Psychic',
    evolvedIcon: '🔮',
    evolvedColor: '#a855f7',
    reqStone: 'dawn_stone',
    reqFriendship: 140,
    bonusHp: 26,
    newMoveId: 'psychic',
    desc: 'Solar Psychic evolution via Dawn Stone or Friendship ≥ 140.',
  },
  // Thunder Stone, Friendship, Egg & Rare Species Evolutions
  {
    speciesId: 'pichu',
    evolvedSpeciesId: 'pikachu',
    evolvedName: 'Pikachu',
    evolvedType: 'Electric',
    evolvedIcon: '⚡',
    evolvedColor: '#facc15',
    isIntermediate: true,
    reqFriendship: 100,
    reqLevel: 10,
    bonusHp: 14,
    newMoveId: 'thunderbolt',
    desc: 'Evolves into Pikachu at Lv. 10 or Friendship ≥ 100 (can evolve further into Raichu!).',
  },
  {
    speciesId: 'pikachu',
    evolvedSpeciesId: 'raichu',
    evolvedName: 'Raichu',
    evolvedType: 'Electric',
    evolvedIcon: '⚡',
    evolvedColor: '#f97316',
    reqStone: 'thunder_stone',
    reqLevel: 18,
    bonusHp: 26,
    newMoveId: 'thunderbolt',
    desc: 'High-voltage Thunder Stone evolution (or reach Lv. 18).',
  },
  {
    speciesId: 'magnemite',
    evolvedSpeciesId: 'magneton',
    evolvedName: 'Magneton',
    evolvedType: 'Electric',
    evolvedSecondaryType: 'Steel',
    evolvedIcon: '🧲',
    evolvedColor: '#64748b',
    isIntermediate: true,
    reqStone: 'thunder_stone',
    reqLevel: 12,
    bonusHp: 14,
    newMoveId: 'thunderbolt',
    desc: 'Links three magnetic units via Thunder Stone or Lv. 12 (can evolve into Magnezone!).',
  },
  {
    speciesId: 'magneton',
    evolvedSpeciesId: 'magnezone',
    evolvedName: 'Magnezone',
    evolvedType: 'Electric',
    evolvedSecondaryType: 'Steel',
    evolvedIcon: '🛸',
    evolvedColor: '#475569',
    reqStone: 'thunder_stone',
    reqLevel: 20,
    bonusHp: 28,
    newMoveId: 'iron_head',
    desc: 'Special magnetic field evolution via Thunder Stone or Lv. 20.',
  },
  {
    speciesId: 'riolu',
    evolvedSpeciesId: 'lucario',
    evolvedName: 'Lucario',
    evolvedType: 'Fighting',
    evolvedSecondaryType: 'Steel',
    evolvedIcon: '🐺',
    evolvedColor: '#2563eb',
    isIntermediate: true,
    reqStone: 'dawn_stone',
    reqFriendship: 120,
    bonusHp: 18,
    newMoveId: 'aura_sphere',
    desc: 'Awakens true Aura via Dawn Stone or Friendship ≥ 120 (can later Mega Evolve!).',
  },
  {
    speciesId: 'togepi',
    evolvedSpeciesId: 'togetic',
    evolvedName: 'Togetic',
    evolvedType: 'Fairy',
    evolvedSecondaryType: 'Flying',
    evolvedIcon: '🧚',
    evolvedColor: '#f472b6',
    reqStone: 'dawn_stone',
    reqFriendship: 120,
    bonusHp: 24,
    newMoveId: 'moonblast',
    desc: 'Joyful Fairy evolution via Dawn Stone or Friendship ≥ 120.',
  },
  {
    speciesId: 'dratini',
    evolvedSpeciesId: 'dragonite',
    evolvedName: 'Dragonite',
    evolvedType: 'Dragon',
    evolvedSecondaryType: 'Flying',
    evolvedIcon: '🐉',
    evolvedColor: '#f59e0b',
    reqStone: 'dawn_stone',
    reqLevel: 18,
    bonusHp: 30,
    newMoveId: 'dragon_pulse',
    desc: 'Ascends into the sky guardian Dragonite via Dawn Stone or Lv. 18.',
  },
  {
    speciesId: 'porygon',
    evolvedSpeciesId: 'porygon2',
    evolvedName: 'Porygon2',
    evolvedType: 'Normal',
    evolvedIcon: '🔷',
    evolvedColor: '#38bdf8',
    reqStone: 'dawn_stone',
    reqLevel: 16,
    bonusHp: 24,
    newMoveId: 'psychic',
    desc: 'Lab firmware upgrade into Porygon2 via Dawn Stone or Lv. 16.',
  },
  {
    speciesId: 'metang',
    evolvedSpeciesId: 'metagross',
    evolvedName: 'Metagross',
    evolvedType: 'Steel',
    evolvedSecondaryType: 'Psychic',
    evolvedIcon: '🛡️',
    evolvedColor: '#2563eb',
    reqStone: 'dawn_stone',
    reqLevel: 20,
    bonusHp: 30,
    newMoveId: 'iron_head',
    desc: 'Quad-brain supercomputer evolution via Dawn Stone or Lv. 20.',
  },
  {
    speciesId: 'charmeleon',
    evolvedSpeciesId: 'charizard',
    evolvedName: 'Charizard',
    evolvedType: 'Fire',
    evolvedSecondaryType: 'Flying',
    evolvedIcon: '🔥',
    evolvedColor: '#ea580c',
    isIntermediate: true,
    reqStone: 'fire_stone',
    reqLevel: 14,
    bonusHp: 16,
    newMoveId: 'flamethrower',
    desc: 'Spreads fiery wings into Charizard via Fire Stone or Lv. 14.',
  },
  {
    speciesId: 'gible',
    evolvedSpeciesId: 'garchomp',
    evolvedName: 'Garchomp',
    evolvedType: 'Dragon',
    evolvedSecondaryType: 'Ground',
    evolvedIcon: '🦈',
    evolvedColor: '#1d4ed8',
    isIntermediate: true,
    reqStone: 'dawn_stone',
    reqLevel: 18,
    bonusHp: 18,
    newMoveId: 'earthquake',
    desc: 'Evolves into supersonic Mach dragon Garchomp via Dawn Stone or Lv. 18.',
  },
  // Iconic Mega Ascensions for Captured/Partner PMD Pokémon
  {
    speciesId: 'gardevoir',
    evolvedName: 'Mega Gardevoir',
    evolvedType: 'Psychic',
    evolvedSecondaryType: 'Fairy',
    evolvedIcon: '✨',
    evolvedColor: '#ec4899',
    reqStone: 'dawn_stone',
    reqFriendship: 150,
    bonusHp: 28,
    newMoveId: 'moonblast',
    desc: 'Radiant Psychic/Fairy Mega form via Dawn Stone or Friendship ≥ 150.',
  },
  {
    speciesId: 'garchomp',
    evolvedName: 'Mega Garchomp',
    evolvedType: 'Dragon',
    evolvedSecondaryType: 'Ground',
    evolvedIcon: '🐉',
    evolvedColor: '#1d4ed8',
    reqStone: 'dawn_stone',
    reqLevel: 22,
    bonusHp: 30,
    newMoveId: 'earthquake',
    desc: 'Scythe-wing Mega Ascension via Dawn Stone or Lv. 22.',
  },
  {
    speciesId: 'tyranitar',
    evolvedName: 'Mega Tyranitar',
    evolvedType: 'Rock',
    evolvedSecondaryType: 'Dark',
    evolvedIcon: '🪨',
    evolvedColor: '#15803d',
    reqStone: 'dawn_stone',
    reqLevel: 22,
    bonusHp: 30,
    newMoveId: 'crunch',
    desc: 'Sandstorm Titan Mega form via Dawn Stone or Lv. 22.',
  },
  {
    speciesId: 'salamence',
    evolvedName: 'Mega Salamence',
    evolvedType: 'Dragon',
    evolvedSecondaryType: 'Flying',
    evolvedIcon: '🐉',
    evolvedColor: '#2563eb',
    reqStone: 'dawn_stone',
    reqLevel: 22,
    bonusHp: 28,
    newMoveId: 'dragon_pulse',
    desc: 'Crescent-wing Mega form via Dawn Stone or Lv. 22.',
  },
  {
    speciesId: 'gyarados',
    evolvedName: 'Mega Gyarados',
    evolvedType: 'Water',
    evolvedSecondaryType: 'Dark',
    evolvedIcon: '🌊',
    evolvedColor: '#0369a1',
    reqStone: 'water_stone',
    reqLevel: 20,
    bonusHp: 28,
    newMoveId: 'crunch',
    desc: 'Apex Leviathan Mega form (Water/Dark) via Water Stone or Lv. 20.',
  },
];

export interface DexMilestoneReward {
  threshold: number;
  title: string;
  rewardText: string;
  money?: number;
  bagGrants?: Array<{ key: string; qty: number }>;
  keyItem?: string;
}

export const DEX_MILESTONES: DexMilestoneReward[] = [
  {
    threshold: 2,
    title: 'Novice Field Researcher',
    rewardText: '3× Ultra Ball + 1× Helix Fossil + ₽400',
    money: 400,
    bagGrants: [
      { key: 'ultraball', qty: 3 },
      { key: 'helix_fossil', qty: 1 },
    ],
  },
  {
    threshold: 5,
    title: 'Regional Ecological Scout',
    rewardText: 'Exp. Share Key Item + 1× Water Stone + 1× Dome Fossil',
    keyItem: 'exp_share',
    bagGrants: [
      { key: 'water_stone', qty: 1 },
      { key: 'dome_fossil', qty: 1 },
    ],
  },
  {
    threshold: 8,
    title: 'Senior Pokédex Scholar',
    rewardText: '1× Old Amber + 1× Dawn Stone + ₽1,500',
    money: 1500,
    bagGrants: [
      { key: 'old_amber', qty: 1 },
      { key: 'dawn_stone', qty: 1 },
    ],
  },
  {
    threshold: 10,
    title: 'Grand Professor Laureate',
    rewardText: '1× MASTER BALL (100% Catch!) + 2× Hyper Potion',
    bagGrants: [
      { key: 'masterball', qty: 1 },
      { key: 'hyper_potion', qty: 2 },
    ],
  },
  {
    threshold: 12,
    title: 'Complete Critterdex Champion',
    rewardText: 'SHINY CHARM (2× Shiny Odds!) + Lab Diploma + 1× Master Ball + ₽3,000',
    money: 3000,
    keyItem: 'shiny_charm',
    bagGrants: [
      { key: 'masterball', qty: 1 },
      { key: 'dawn_stone', qty: 1 },
    ],
  },
];

export interface LabResearchQuest {
  id: string;
  title: string;
  desc: string;
  iconKey: string;
  rewardText: string;
  money?: number;
  bagGrants?: Array<{ key: string; qty: number }>;
  keyItem?: string;
}

export const LAB_RESEARCH_QUESTS: LabResearchQuest[] = [
  {
    id: 'lab_q_starter',
    title: 'Starter Partnership',
    desc: 'Register your first Starter Partner from Professor Zulfan’s Briefcase.',
    iconKey: 'pokeball',
    rewardText: '2× Great Ball + ₽350',
    money: 350,
    bagGrants: [{ key: 'greatball', qty: 2 }],
  },
  {
    id: 'lab_q_fossil_1',
    title: 'Paleo DNA Pioneer',
    desc: 'Revive at least 1 Ancient Fossil at the DNA Reconstructor.',
    iconKey: 'helix_fossil',
    rewardText: '1× Heart Scale + ₽450',
    money: 450,
    bagGrants: [{ key: 'heart_scale', qty: 1 }],
  },
  {
    id: 'lab_q_evo_1',
    title: 'Evolution Researcher',
    desc: 'Complete 1 Evolution or Mega Ascension inside the Evolution Chamber.',
    iconKey: 'thunder_stone',
    rewardText: '1× Thunder Stone + ₽500',
    money: 500,
    bagGrants: [{ key: 'thunder_stone', qty: 1 }],
  },
  {
    id: 'lab_q_dex_6',
    title: 'Halfway Field Survey',
    desc: 'Catch and register 6 or more unique species in the Critterdex.',
    iconKey: 'pokedex',
    rewardText: '1× Dome Fossil + 1× Fire Stone',
    bagGrants: [
      { key: 'dome_fossil', qty: 1 },
      { key: 'fire_stone', qty: 1 },
    ],
  },
  {
    id: 'lab_q_team_4',
    title: 'Balanced Type Squad',
    desc: 'Assemble an Active Party featuring 4 or more distinct Pokémon Types.',
    iconKey: 'dawn_stone',
    rewardText: '1× Dawn Stone + ₽800',
    money: 800,
    bagGrants: [{ key: 'dawn_stone', qty: 1 }],
  },
  {
    id: 'lab_q_master',
    title: 'Chief Lab Fellow',
    desc: 'Revive 3 Ancient Fossils & perform 2 Evolutions at Professor’s Lab.',
    iconKey: 'old_amber',
    rewardText: '1× Old Amber + 2× Ultra Ball + ₽1,200',
    money: 1200,
    bagGrants: [
      { key: 'old_amber', qty: 1 },
      { key: 'ultraball', qty: 2 },
    ],
  },
];

export const CRITTER_HABITAT_HINTS: Record<string, { zone: string; tip: string }> = {
  sparkbit: { zone: 'Route 201 & Arcade Plaza', tip: 'Common Electric critter in southern tall grass & Neon Plaza.' },
  pythorn: { zone: 'Route 201 & Ilex Hamlet', tip: 'Common Grass critter coiled in Twinleaf & Garden Lane grass.' },
  delphino: { zone: 'Coral Coast Pier', tip: 'Fish off Coral Coast pier (Key F) or stroll coastal tall grass.' },
  leafleat: { zone: 'Town Square & Ilex Grove', tip: 'Common Grass critter resting around central paths & hedges.' },
  kafkoi: { zone: 'Coral Coast & Mirror Lake', tip: 'Uncommon Water critter — try Good/Super Rod fishing (Key F).' },
  redisaur: { zone: 'Starlight Ember Glade', tip: 'Uncommon Fire critter near the southern volcanic forge.' },
  torchling: { zone: 'Ember Ridge Caldera', tip: 'Uncommon Fire critter glowing around volcanic grass patches.' },
  postgrub: { zone: 'Sacred Ilex & Berry Garden', tip: 'Uncommon Bug critter found in Ilex tall grass or ripe Berry trees.' },
  yolowl: { zone: 'Newmoon Lagoon & Mirror Lake', tip: 'Rare Psychic critter — Dusk Ball shines at dusk/night!' },
  firewyrm: { zone: 'Mt. Coronet Highlands', tip: 'Rare Steel critter guarding rocky northern slopes.' },
  angklung: { zone: 'Mirror Lake & Twinleaf', tip: 'Rare Normal bamboo critter — listen near Sakura Isle grass.' },
  garudrake: { zone: 'Mt. Coronet & Hall of Legends', tip: 'Legendary Dragon critter — save Ultra Balls or Master Ball!' },
};
