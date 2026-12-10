import { profile, skills, missions } from './profile';
import { PLACES_LIST } from './placesRegistry';
import { COMPANIONS } from '../engine/pokemonCompanions';
import { GYM_BADGES } from '../game/store';
import {
  CRITTER_HABITAT_META,
  GYM_BADGE_ICON_KEYS,
  ROUTE_FLY_COORDS,
  getRouteFlyCoords,
} from '../game/passportDexHelpers';
import type { PokenavCategory } from '../game/pokenavHelpers';

export interface PaletteItem {
  id: string;
  title: string;
  category: PokenavCategory;
  categoryLabel: string;
  icon: string;
  iconKey: string;
  desc: string;
  keywords: string;
  actionType:
    | 'navigate'
    | 'download'
    | 'copy'
    | 'fly'
    | 'modal'
    | 'toggle-bike'
    | 'toggle-minimap'
    | 'set-atmosphere'
    | 'set-weather'
    | 'toggle-bgm'
    | 'toggle-editor'
    | 'start-tour'
    | 'toggle-pokesnap'
    | 'trigger-resonance'
    | 'set-follower'
    | 'open-guestbook'
    | 'open-jukebox'
    | 'open-battle-book';
  target?: string;
  flyCoords?: { x: number; y: number };
  hotkey?: string;
  modalTab?: string;
  metaBadge?: string;
}

const PLACE_ICON_KEYS: Record<string, string> = {
  town: 'home_crest',
  about: 'home_crest',
  dev: 'trainer_pc',
  lab: 'dna_helix',
  arcade: 'game_coin',
  twin: 'cmd_talk',
  reception: 'potion',
  mart: 'mart_stamp',
  tower: 'silph_crest',
  neighbour: 'egg_riolu',
  lighthouse: 'menu_lantern',
  boathouse: 'super_rod',
  forge: 'fire_stone',
  shrine: 'gs_ball',
  'spear-pillar': 'star_piece',
  'whirl-isles': 'pearl',
  'surf-shack': 'shell_bell',
  arena: 'arena_crest',
  garden: 'botanical_crest',
  contest: 'contest_mic',
  cafe: 'starlight_espresso',
  digimon: 'pokenav',
};

function iconKeyForElement(element: string): string {
  const e = element.toLowerCase();
  if (e.includes('fire') || e.includes('solar')) return 'fire_stone';
  if (e.includes('water') || e.includes('ice')) return 'water_stone';
  if (e.includes('electric') || e.includes('volt')) return 'thunder_stone';
  if (e.includes('psychic') || e.includes('fairy') || e.includes('cosmic') || e.includes('ghost')) return 'dawn_stone';
  if (e.includes('steel') || e.includes('dark') || e.includes('shadow')) return 'duskball';
  if (e.includes('grass') || e.includes('bug')) return 'sprout';
  if (e.includes('dragon')) return 'masterball';
  if (e.includes('fighting')) return 'dojo_belt';
  return 'pokeball';
}

const coreActions: PaletteItem[] = [
  {
    id: 'act-jobfit',
    title: 'AI Recruiter Co-Pilot: Job-Fit Analyzer',
    category: 'action',
    categoryLabel: 'Recruiter Tool',
    icon: '*',
    iconKey: 'dowsing_radar',
    metaBadge: 'HR CO-PILOT',
    desc: "Match a Job Description or HR role preset against Zulfan's skills & projects instantly.",
    keywords: 'job fit hr recruiter match jd role skills brief markdown',
    actionType: 'modal',
    target: 'jobfit',
  },
  {
    id: 'act-cv',
    title: "Download Zulfan's CV / Resume (PDF)",
    category: 'action',
    categoryLabel: 'Recruiter Tool',
    icon: '*',
    iconKey: 'lab_diploma',
    metaBadge: 'PDF DOCUMENT',
    desc: 'Open and download the latest full Curriculum Vitae PDF document.',
    keywords: 'cv resume pdf download file profile application',
    actionType: 'download',
    target: profile.person.cv,
  },
  {
    id: 'act-email',
    title: `Copy Email (${profile.person.email})`,
    category: 'action',
    categoryLabel: 'Recruiter Tool',
    icon: '*',
    iconKey: 'name_tag',
    metaBadge: 'CLIPBOARD',
    desc: 'Copy email address directly to your clipboard.',
    keywords: 'email mail contact message send reach out',
    actionType: 'copy',
    target: profile.person.email,
  },
  {
    id: 'act-twin',
    title: 'Chat with Digital Twin AI',
    category: 'action',
    categoryLabel: 'Quick Action',
    icon: '*',
    iconKey: 'cmd_talk',
    metaBadge: 'AI PERSONA',
    desc: "Interactive Q&A with Zulfan's engineering-grounded AI persona.",
    keywords: 'twin ai bot chatbot ask chat clone digital',
    actionType: 'navigate',
    target: '/twin',
  },
  {
    id: 'act-battle-book',
    title: 'Pokédex Battle Guide Book (18-Type Matrix & Quiz)',
    category: 'action',
    categoryLabel: 'Battle System',
    icon: '*',
    iconKey: 'arena_crest',
    metaBadge: '18x18 MATRIX',
    desc: 'Inspect dual-type 4x weaknesses, 0x immunities, team scanner & Colosseum damage calculator.',
    keywords: 'battle book guide type chart matchup weakness immunity quiz damage',
    actionType: 'open-battle-book',
  },
  {
    id: 'act-map',
    title: 'Open Town Map & HM02 Fly Waypoints',
    category: 'action',
    categoryLabel: 'Navigation',
    icon: '*',
    iconKey: 'town_map',
    hotkey: 'M',
    metaBadge: 'QUICK TRAVEL',
    desc: 'View the complete 100x100 town blueprint and fast-travel to any landmark.',
    keywords: 'map fly hm02 fast travel teleport location directory',
    actionType: 'modal',
    target: 'map',
  },
  {
    id: 'act-passport',
    title: 'Open Trainer Case: Stamp Rally (5 Stations)',
    category: 'action',
    categoryLabel: 'Trainer Case',
    icon: '*',
    iconKey: 'pokenav',
    hotkey: 'U',
    metaBadge: 'STAMP RALLY',
    desc: 'Track 5 Town Stamp stations, claim Explorer rewards & unlock VIP Recruiter status.',
    keywords: 'passport stamp rally mission quest achievement tour vip recruiter',
    actionType: 'modal',
    target: 'passport',
    modalTab: 'passport',
  },
  {
    id: 'act-badge-case',
    title: 'Open Velvet Badge Case (8 Gym Badges)',
    category: 'action',
    categoryLabel: 'Trainer Case',
    icon: '*',
    iconKey: 'badge_case',
    metaBadge: 'POLISH & SHINE',
    desc: 'Inspect your 8 Gym Badges in the velvet case and polish each crest to Pristine Shine.',
    keywords: 'badges velvet case polish shine gym crests cascade tactical',
    actionType: 'modal',
    target: 'passport',
    modalTab: 'badges',
  },
  {
    id: 'act-dex',
    title: 'Open 12-Species Pokédex & Entry Inspector',
    category: 'action',
    categoryLabel: 'Trainer Case',
    icon: '*',
    iconKey: 'pokedex',
    metaBadge: '0-12 SPECIES',
    desc: 'Filter caught/shiny critters, view HP/ATK/SPD stats, Claim Rewards, or Fly to habitats.',
    keywords: 'dex critterdex pokedex pokemon monster catch shiny habitat',
    actionType: 'modal',
    target: 'dex',
    modalTab: 'dex',
  },
  {
    id: 'act-trainer-card',
    title: 'Open 5-Star Trainer Card & PNG Export',
    category: 'action',
    categoryLabel: 'Trainer Case',
    icon: '*',
    iconKey: 'frontier_crown',
    metaBadge: 'EXPORT PNG',
    desc: 'Flip your Front/Back Trainer Card, swap synced outfits & download a high-res PNG card.',
    keywords: 'trainer card star rank png export outfit portrait vip',
    actionType: 'modal',
    target: 'dex',
    modalTab: 'card',
  },
  {
    id: 'act-heal-center',
    title: 'Fly to Poké Center (Free Full Party Heal)',
    category: 'action',
    categoryLabel: 'Recovery',
    icon: '*',
    iconKey: 'potion',
    metaBadge: 'HM02 · (64, 17)',
    desc: 'Fly straight to Nurse Mira & Chansey to restore HP/PP and open Bill’s PC Box.',
    keywords: 'heal center nurse mira chansey restore hp pp pc box',
    actionType: 'fly',
    flyCoords: { x: 64, y: 17 },
  },
  {
    id: 'act-jukebox',
    title: '8-Bit Chiptune Jukebox (6 Tracks + Visualizer)',
    category: 'action',
    categoryLabel: 'Audio & Studio',
    icon: '*',
    iconKey: 'vinyl_disc',
    metaBadge: 'WEB AUDIO',
    desc: 'Choose from 6 Web Audio chiptune tracks & watch the 16-bar Pixel Spectrum Visualizer.',
    keywords: 'jukebox music 8-bit chiptune visualizer equalizer tracks bgm cafe',
    actionType: 'open-jukebox',
  },
  {
    id: 'act-guestbook',
    title: 'Trainer Guestbook (Town Message Board)',
    category: 'action',
    categoryLabel: 'Social',
    icon: '*',
    iconKey: 'radio_card',
    metaBadge: 'VISITOR LOG',
    desc: 'Read visitor notes & leave your inscription on the Town Guestbook Board.',
    keywords: 'guestbook messages comments notes recruiter social board',
    actionType: 'open-guestbook',
  },
  {
    id: 'act-pokesnap',
    title: 'PokéSnap Studio (Photo Mode & Postcard PNG)',
    category: 'action',
    categoryLabel: 'Camera',
    icon: '*',
    iconKey: 'menu_camera',
    hotkey: 'O',
    metaBadge: 'POSTCARD PNG',
    desc: 'Capture map screenshots with retro filters & a PNG postcard frame (Press O).',
    keywords: 'pokesnap photo camera screenshot postcard png filter gameboy crt retro',
    actionType: 'toggle-pokesnap',
  },
  {
    id: 'act-resonance',
    title: 'Legendary Resonance Burst (Partner Combo)',
    category: 'action',
    categoryLabel: 'Companion',
    icon: '*',
    iconKey: 'cmd_skill',
    hotkey: 'G',
    metaBadge: 'COMBO SKILL',
    desc: 'Trigger a combo move when your walking Pokémon approaches its lore pair (Press G).',
    keywords: 'resonance combo burst skill legendary tao trio paradox key g',
    actionType: 'trigger-resonance',
  },
  {
    id: 'act-autotour',
    title: 'Guided 2D Town Auto-Tour (60 Seconds)',
    category: 'action',
    categoryLabel: 'Showcase',
    icon: '*',
    iconKey: 'menu_tour',
    metaBadge: 'GUIDED FLIGHT',
    desc: 'Fly across 5 key town landmarks automatically on Poké Ride with portfolio highlights.',
    keywords: 'tour auto drone landmark preview showcase flyover',
    actionType: 'start-tour',
  },
  {
    id: 'act-town-editor',
    title: 'Town Editor 6.0 (Customize Town Layout)',
    category: 'action',
    categoryLabel: 'Sandbox',
    icon: '*',
    iconKey: 'menu_wrench',
    hotkey: 'E',
    metaBadge: 'LIVE BUILDER',
    desc: 'Open the visual studio palette to move buildings, props, NPCs & tiles (Press E).',
    keywords: 'editor builder town design map building customize layout tiles hotkey e',
    actionType: 'toggle-editor',
  },
  {
    id: 'act-bike',
    title: 'Toggle Mach Bike (2.2x Speed)',
    category: 'action',
    categoryLabel: 'Gear',
    icon: '*',
    iconKey: 'mach_bike',
    hotkey: 'B',
    metaBadge: '2.2X SPEED',
    desc: 'Mount or dismount the fast Mach Bike with chiptune bell ring (Key: B).',
    keywords: 'bike mach bike bell fast speed run',
    actionType: 'toggle-bike',
  },
  {
    id: 'act-radar',
    title: 'Toggle Town Mini-Map Radar',
    category: 'action',
    categoryLabel: 'Navigation',
    icon: '*',
    iconKey: 'dowsing_radar',
    hotkey: 'M',
    metaBadge: 'HUD RADAR',
    desc: 'Open or close the live mini-map radar in the top-right corner (Key: M).',
    keywords: 'radar minimap map compass live position',
    actionType: 'toggle-minimap',
  },
  {
    id: 'act-bgm',
    title: 'Toggle 8-Bit Background Music (Lo-Fi BGM)',
    category: 'action',
    categoryLabel: 'Audio & Studio',
    icon: '*',
    iconKey: 'vinyl_disc',
    metaBadge: '0 KB SYNTH',
    desc: 'Play or mute the 0 KB Web Audio procedural chiptune soundtrack.',
    keywords: 'bgm music lofi tracks sound audio chiptune mute',
    actionType: 'toggle-bgm',
  },
  {
    id: 'act-time-day',
    title: 'Set Time: Daytime (Day Mode)',
    category: 'action',
    categoryLabel: 'Atmosphere',
    icon: '*',
    iconKey: 'amulet_coin',
    metaBadge: 'SKY: DAY',
    desc: 'Switch town lighting to bright and warm daylight.',
    keywords: 'day daytime sunlight bright clear time mode atmosphere',
    actionType: 'set-atmosphere',
    target: 'day',
  },
  {
    id: 'act-time-sunset',
    title: 'Set Time: Golden Hour (Sunset Mode)',
    category: 'action',
    categoryLabel: 'Atmosphere',
    icon: '*',
    iconKey: 'menu_lantern',
    metaBadge: 'SKY: DUSK',
    desc: 'Switch town ambiance to golden evening hues with glowing street lamps.',
    keywords: 'sunset dusk golden evening warm twilight time atmosphere',
    actionType: 'set-atmosphere',
    target: 'sunset',
  },
  {
    id: 'act-time-night',
    title: 'Set Time: Midnight (Night Mode)',
    category: 'action',
    categoryLabel: 'Atmosphere',
    icon: '*',
    iconKey: 'shiny_charm',
    metaBadge: 'SKY: NIGHT',
    desc: 'Switch town to Night mode with glowing lanterns, cozy windows & fireflies.',
    keywords: 'night dark stars fireflies lantern windows midnight time atmosphere',
    actionType: 'set-atmosphere',
    target: 'night',
  },
  {
    id: 'act-weather-petals',
    title: 'Weather: Sakura Petals & Breeze',
    category: 'action',
    categoryLabel: 'Atmosphere',
    icon: '*',
    iconKey: 'sprout',
    metaBadge: 'WEATHER',
    desc: 'Enable drifting cherry blossom petals & floating spring leaves.',
    keywords: 'weather sakura flower petals breeze spring leaf',
    actionType: 'set-weather',
    target: 'petals',
  },
  {
    id: 'act-weather-rain',
    title: 'Weather: Lo-Fi Drizzle (Rain & Ripples)',
    category: 'action',
    categoryLabel: 'Atmosphere',
    icon: '*',
    iconKey: 'water_stone',
    metaBadge: 'WEATHER',
    desc: 'Enable diagonal rainfall and water ripple splashes on the canvas.',
    keywords: 'weather rain lofi drizzle storm water ripples',
    actionType: 'set-weather',
    target: 'rain',
  },
  {
    id: 'act-weather-stars',
    title: 'Weather: Meteor Shower & Starfall',
    category: 'action',
    categoryLabel: 'Atmosphere',
    icon: '*',
    iconKey: 'star_piece',
    metaBadge: 'WEATHER',
    desc: 'Enable twinkling stardust and shooting meteors across the sky.',
    keywords: 'weather stars meteor starfall shooting star sky sparkle',
    actionType: 'set-weather',
    target: 'stars',
  },
];

const partnerActions: PaletteItem[] = [
  ...COMPANIONS.map<PaletteItem>((c) => ({
    id: `partner-${c.id}`,
    title: `Partner: ${c.name} (${c.title})`,
    category: 'pokemon',
    categoryLabel: 'Walking Partner',
    icon: '*',
    iconKey: iconKeyForElement(c.element),
    metaBadge: c.element.toUpperCase(),
    desc: c.lore,
    keywords: `partner follower pokemon walk companion ${c.id} ${c.name} ${c.element} ${c.skillName}`,
    actionType: 'set-follower',
    target: c.id,
  })),
  {
    id: 'partner-dismiss',
    title: 'Rest Walking Partner',
    category: 'action',
    categoryLabel: 'Companion',
    icon: '*',
    iconKey: 'pokeball',
    metaBadge: 'SOLO WALK',
    desc: 'Return your Pokémon partner to rest and explore solo.',
    keywords: 'partner follower solo dismiss remove rest none',
    actionType: 'set-follower',
    target: 'dismiss',
  },
];

const placeItems: PaletteItem[] = [
  ...PLACES_LIST.filter((p) => p.id !== 'privacy').map<PaletteItem>((p) => {
    const fly = ROUTE_FLY_COORDS[p.route];
    const iconKey = PLACE_ICON_KEYS[p.id] || 'town_map';
    return {
      id: `place-${p.id}`,
      title: p.name,
      category: 'place',
      categoryLabel: p.id.includes('-') ? 'District' : 'Town Facility',
      icon: '*',
      iconKey,
      metaBadge: fly ? `FLY (${fly.x}, ${fly.y})` : p.route.toUpperCase(),
      desc: p.blurb,
      keywords: `location building map ${p.id} ${p.name} ${p.blurb} ${p.route}`,
      actionType: fly ? 'fly' : 'navigate',
      target: p.route,
      flyCoords: fly ? { x: fly.x, y: fly.y } : undefined,
    };
  }),
  {
    id: 'place-fountain',
    title: 'Fountain Plaza (Central Square)',
    category: 'place',
    categoryLabel: 'Landmark',
    icon: '*',
    iconKey: 'town_map',
    metaBadge: 'FLY (32, 56)',
    desc: 'Circular mountain-spring stone fountain at the heart of town.',
    keywords: 'fountain plaza central square water monument landmark',
    actionType: 'fly',
    flyCoords: { x: 32, y: 56 },
  },
  ...GYM_BADGES.map<PaletteItem>((b) => {
    const fly = getRouteFlyCoords(b.route);
    return {
      id: `badge-${b.id}`,
      title: `Gym Crest: ${b.name}`,
      category: 'place',
      categoryLabel: 'Gym Badge',
      icon: '*',
      iconKey: GYM_BADGE_ICON_KEYS[b.id] || 'badge_cascade',
      metaBadge: `${fly.name.toUpperCase()} (${b.route})`,
      desc: `${b.desc} Fly to earn this badge!`,
      keywords: `badge gym crest ${b.id} ${b.name} ${b.route} ${fly.name} ${b.desc}`,
      actionType: 'fly',
      target: b.route,
      flyCoords: { x: fly.x, y: fly.y },
    };
  }),
];

const skillItems: PaletteItem[] = skills.slice(0, 20).map((s) => ({
  id: `skill-${s.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
  title: `Skill: ${s.name}`,
  category: 'skill',
  categoryLabel: s.category || 'Skill',
  icon: '*',
  iconKey: 'dojo_belt',
  metaBadge: `${s.ring.toUpperCase()} · ${s.count}x`,
  desc: `Applied across ${s.count} portfolio projects/missions (${s.ring.toUpperCase()}).`,
  keywords: `skill tech expertise ${s.name} ${s.category || ''} stack coding`,
  actionType: 'navigate',
  target: '/dev#skills',
}));

const projectItems: PaletteItem[] = missions.map((m) => ({
  id: `proj-${m.id}`,
  title: m.title,
  category: 'project',
  categoryLabel: m.type === 'launch' ? 'Featured Project' : 'Experience',
  icon: '*',
  iconKey: m.research ? 'dna_helix' : m.type === 'launch' ? 'silph_crest' : 'trainer_pc',
  metaBadge: m.org,
  desc: m.summary,
  keywords: `project mission ${m.title} ${m.payload?.join(' ') || ''} ${m.org} ${m.summary}`,
  actionType: 'navigate',
  target: m.research ? '/lab' : '/dev',
}));

const critterItems: PaletteItem[] = profile.critters.map((c) => {
  const meta = CRITTER_HABITAT_META[c.id];
  const coords = meta?.flyCoords || { x: 39, y: 80, name: 'South Route Tall Grass' };
  return {
    id: `critter-${c.id}`,
    title: `${c.name} (#${meta?.dexNumber || '000'} · ${c.type})`,
    category: 'pokemon',
    categoryLabel: 'Critterdex',
    icon: '*',
    iconKey: c.rarity === 'legendary' ? 'masterball' : 'pokedex',
    metaBadge: `${c.rarity.toUpperCase()} · ${meta?.activeTime || 'ALL DAY'}`,
    desc: `${c.blurb} Habitat: ${meta?.habitat || coords.name}. Fly straight to spawn zone.`,
    keywords: `critter dex pokedex ${c.id} ${c.name} ${c.type} ${c.rarity} ${meta?.dexNumber || ''} ${meta?.habitat || ''} ${coords.name}`,
    actionType: 'fly',
    flyCoords: { x: coords.x, y: coords.y },
  };
});

const legendaryOverworldItems: PaletteItem[] = [
  {
    id: 'pkmn-charizard',
    title: 'Charizard (Plaza Guardian)',
    category: 'pokemon',
    categoryLabel: 'Overworld Boss',
    icon: '*',
    iconKey: 'fire_stone',
    metaBadge: 'FIRE / FLYING',
    desc: 'Wait beside Charizard in the main plaza — offers starter Poké Balls and field mentorship.',
    keywords: 'charizard dragon fire flying pokemon guardian',
    actionType: 'fly',
    flyCoords: { x: 48, y: 25 },
  },
  {
    id: 'pkmn-tyranitar',
    title: 'Tyranitar (Coronet Rock Sentinel)',
    category: 'pokemon',
    categoryLabel: 'Overworld Boss',
    icon: '*',
    iconKey: 'dojo_belt',
    metaBadge: 'ROCK / DARK',
    desc: 'Guards the eastern rocky slopes of Mt. Coronet.',
    keywords: 'tyranitar rock dark sandstorm coronet armor',
    actionType: 'fly',
    flyCoords: { x: 74, y: 23 },
  },
  {
    id: 'pkmn-mewtwo',
    title: 'Mewtwo (Battle Arena Champion)',
    category: 'pokemon',
    categoryLabel: 'Overworld Boss',
    icon: '*',
    iconKey: 'arena_crest',
    metaBadge: 'PSYCHIC BOSS',
    desc: 'Master of the Battle Arena challenging your engineering intellect for the Heuristic Crest.',
    keywords: 'mewtwo psychic arena quiz champion boss',
    actionType: 'fly',
    flyCoords: { x: 63, y: 44 },
  },
  {
    id: 'pkmn-arceus',
    title: 'Arceus (The Alpha Architect)',
    category: 'pokemon',
    categoryLabel: 'Overworld Boss',
    icon: '*',
    iconKey: 'frontier_crown',
    metaBadge: 'ALPHA CREATOR',
    desc: "Symbol of Zulfan's holistic end-to-end system architecture atop the Dev Center plaza.",
    keywords: 'arceus alpha guardian architect system dev center',
    actionType: 'fly',
    flyCoords: { x: 41, y: 13 },
  },
  {
    id: 'pkmn-dialga',
    title: 'Dialga (Temporal Altar Keeper)',
    category: 'pokemon',
    categoryLabel: 'Overworld Boss',
    icon: '*',
    iconKey: 'star_piece',
    metaBadge: 'STEEL / DRAGON',
    desc: 'Governs the pulse of time atop the Spear Pillar east summit shrine.',
    keywords: 'dialga temporal time steel dragon spear pillar',
    actionType: 'fly',
    flyCoords: { x: 84, y: 13 },
  },
  {
    id: 'pkmn-palkia',
    title: 'Palkia (Spatial Altar Keeper)',
    category: 'pokemon',
    categoryLabel: 'Overworld Boss',
    icon: '*',
    iconKey: 'pearl',
    metaBadge: 'WATER / DRAGON',
    desc: 'Radiates spatial energy alongside Dialga at the eastern summit shrine.',
    keywords: 'palkia spatial space water dragon spear pillar',
    actionType: 'fly',
    flyCoords: { x: 89, y: 13 },
  },
];

export function buildPaletteItems(): PaletteItem[] {
  return [
    ...coreActions,
    ...placeItems,
    ...critterItems,
    ...legendaryOverworldItems,
    ...partnerActions,
    ...skillItems,
    ...projectItems,
  ];
}
