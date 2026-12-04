import type { APIRoute } from 'astro';
import { profile, skills, missions } from '../../lib/profile';
import { PLACES_LIST } from '../../lib/placesRegistry';
import { COMPANIONS } from '../../engine/pokemonCompanions';

export interface PaletteItem {
  id: string;
  title: string;
  category: 'action' | 'skill' | 'project' | 'place' | 'pokemon';
  categoryLabel: string;
  icon: string;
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
    | 'open-jukebox';
  target?: string;
  flyCoords?: { x: number; y: number };
}

const coreActions: PaletteItem[] = [
  {
    id: 'act-jukebox',
    title: '8-Bit Chiptune Jukebox (6 Tracks + Visualizer)',
    category: 'action',
    categoryLabel: 'Quick Action',
    icon: '🎹',
    desc: 'Choose from 6 Web Audio chiptune tracks & watch the 16-bar Pixel Spectrum Visualizer.',
    keywords: 'jukebox music 8-bit chiptune visualizer equalizer tracks bgm cafe',
    actionType: 'open-jukebox',
  },
  {
    id: 'act-guestbook',
    title: 'Trainer Guestbook (Town Message Board)',
    category: 'action',
    categoryLabel: 'Quick Action',
    icon: '📖',
    desc: 'Read visitor notes & leave your inscription on the Town Guestbook Board.',
    keywords: 'guestbook messages comments notes recruiter social board',
    actionType: 'open-guestbook',
  },
  {
    id: 'act-pokesnap',
    title: 'PokéSnap Studio (Photo Mode & Postcard PNG)',
    category: 'action',
    categoryLabel: 'Quick Action',
    icon: '📸',
    desc: 'Capture map screenshots with retro filters & a PNG postcard frame (Press O).',
    keywords: 'pokesnap photo camera screenshot postcard png filter gameboy crt retro',
    actionType: 'toggle-pokesnap',
  },
  {
    id: 'act-resonance',
    title: 'Legendary Resonance Burst (Partner Combo)',
    category: 'action',
    categoryLabel: 'Quick Action',
    icon: '🌟',
    desc: 'Trigger a combo move when your walking Pokémon approaches its lore pair (Press G).',
    keywords: 'resonance combo burst skill legendary tao trio paradox key g',
    actionType: 'trigger-resonance',
  },
  {
    id: 'act-jobfit',
    title: 'AI Recruiter Co-Pilot: Job-Fit Analyzer',
    category: 'action',
    categoryLabel: 'Quick Action',
    icon: '🎯',
    desc: "Match a Job Description or HR role preset against Zulfan's skills & projects instantly.",
    keywords: 'job fit hr recruiter match jd role skills brief markdown',
    actionType: 'modal',
    target: 'jobfit',
  },
  {
    id: 'act-autotour',
    title: 'Guided 2D Town Auto-Tour (60 Seconds)',
    category: 'action',
    categoryLabel: 'Quick Action',
    icon: '🎬',
    desc: 'Fly across 5 key town landmarks automatically on Poké Ride with portfolio highlights.',
    keywords: 'tour auto drone landmark preview showcase flyover',
    actionType: 'start-tour',
  },
  {
    id: 'act-town-editor',
    title: 'Town Editor 6.0 (Customize Town Layout)',
    category: 'action',
    categoryLabel: 'Quick Action',
    icon: '🛠️',
    desc: 'Open the visual studio palette to move buildings, props, NPCs & tiles (Press E).',
    keywords: 'editor builder town design map building customize layout tiles hotkey e',
    actionType: 'toggle-editor',
  },
  {
    id: 'act-cv',
    title: "Download Zulfan's CV / Résumé (PDF)",
    category: 'action',
    categoryLabel: 'Quick Action',
    icon: '📄',
    desc: 'Open and download the latest full Curriculum Vitae PDF document.',
    keywords: 'cv resume pdf download file profile application',
    actionType: 'download',
    target: profile.person.cv,
  },
  {
    id: 'act-email',
    title: `Copy Email (${profile.person.email})`,
    category: 'action',
    categoryLabel: 'Quick Action',
    icon: '📋',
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
    icon: '💬',
    desc: "Interactive Q&A with Zulfan's engineering-grounded AI persona.",
    keywords: 'twin ai bot chatbot ask chat clone digital',
    actionType: 'navigate',
    target: '/twin',
  },
  {
    id: 'act-map',
    title: 'Open Town Map & Quick Travel (HM02 Fly)',
    category: 'action',
    categoryLabel: 'Quick Action',
    icon: '🗺️',
    desc: 'View the complete town blueprint and fast-travel to any landmark.',
    keywords: 'map fly hm02 fast travel teleport location directory',
    actionType: 'modal',
    target: 'map',
  },
  {
    id: 'act-passport',
    title: 'Open Trainer Passport (Stamp Rally & VIP)',
    category: 'action',
    categoryLabel: 'Quick Action',
    icon: '🎫',
    desc: 'Track progress across 5 exploration missions & unlock VIP Recruiter status.',
    keywords: 'passport stamp rally mission quest achievement tour vip recruiter',
    actionType: 'modal',
    target: 'passport',
  },
  {
    id: 'act-dex',
    title: 'Open Critterdex & Trainer Card',
    category: 'action',
    categoryLabel: 'Quick Action',
    icon: '📖',
    desc: 'View your collection of 12 caught Pokémon & export a Trainer Card PNG.',
    keywords: 'dex critterdex pokemon monster catch trainer card png',
    actionType: 'modal',
    target: 'dex',
  },
  {
    id: 'act-bike',
    title: 'Toggle Mach Bike (2.2× Speed)',
    category: 'action',
    categoryLabel: 'Quick Action',
    icon: '🚲',
    desc: 'Mount or dismount the fast Mach Bike with chiptune bell ring (Key: B).',
    keywords: 'bike mach bike bell fast speed run',
    actionType: 'toggle-bike',
  },
  {
    id: 'act-radar',
    title: 'Toggle Town Mini-Map Radar',
    category: 'action',
    categoryLabel: 'Quick Action',
    icon: '🧭',
    desc: 'Open or close the live mini-map radar in the top-right corner (Key: M).',
    keywords: 'radar minimap map compass live position',
    actionType: 'toggle-minimap',
  },
  {
    id: 'act-bgm',
    title: 'Toggle 8-Bit Background Music (Lo-Fi BGM)',
    category: 'action',
    categoryLabel: 'Quick Action',
    icon: '🎵',
    desc: 'Play or mute the 0 KB Web Audio procedural chiptune soundtrack.',
    keywords: 'bgm music lofi tracks sound audio chiptune mute',
    actionType: 'toggle-bgm',
  },
  {
    id: 'act-time-day',
    title: 'Set Time: Daytime (Day Mode)',
    category: 'action',
    categoryLabel: 'Quick Action',
    icon: '☀️',
    desc: 'Switch town lighting to bright and warm daylight.',
    keywords: 'day daytime sunlight bright clear time mode',
    actionType: 'set-atmosphere',
    target: 'day',
  },
  {
    id: 'act-time-sunset',
    title: 'Set Time: Golden Hour (Sunset Mode)',
    category: 'action',
    categoryLabel: 'Quick Action',
    icon: '🌅',
    desc: 'Switch town ambiance to golden evening hues with glowing street lamps.',
    keywords: 'sunset dusk golden evening warm twilight time',
    actionType: 'set-atmosphere',
    target: 'sunset',
  },
  {
    id: 'act-time-night',
    title: 'Set Time: Midnight (Night Mode)',
    category: 'action',
    categoryLabel: 'Quick Action',
    icon: '🌙',
    desc: 'Switch town to Night mode with glowing lanterns, cozy windows & fireflies.',
    keywords: 'night dark stars fireflies lantern windows midnight time',
    actionType: 'set-atmosphere',
    target: 'night',
  },
  {
    id: 'act-weather-petals',
    title: 'Weather: Sakura Petals & Breeze',
    category: 'action',
    categoryLabel: 'Quick Action',
    icon: '🌸',
    desc: 'Enable drifting cherry blossom petals & floating spring leaves.',
    keywords: 'weather sakura flower petals breeze spring leaf',
    actionType: 'set-weather',
    target: 'petals',
  },
  {
    id: 'act-weather-rain',
    title: 'Weather: Lo-Fi Drizzle (Rain & Ripples)',
    category: 'action',
    categoryLabel: 'Quick Action',
    icon: '🌧️',
    desc: 'Enable diagonal rainfall and water ripple splashes on the canvas.',
    keywords: 'weather rain lofi drizzle storm water ripples',
    actionType: 'set-weather',
    target: 'rain',
  },
  {
    id: 'act-weather-stars',
    title: 'Weather: Meteor Shower & Starfall',
    category: 'action',
    categoryLabel: 'Quick Action',
    icon: '✨',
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
    category: 'action',
    categoryLabel: 'Walking Partner',
    icon: c.icon,
    desc: c.lore,
    keywords: `partner follower pokemon walk companion ${c.id} ${c.name} ${c.element} ${c.skillName}`,
    actionType: 'set-follower',
    target: c.id,
  })),
  {
    id: 'partner-dismiss',
    title: 'Rest Walking Partner',
    category: 'action',
    categoryLabel: 'Walking Partner',
    icon: '👟',
    desc: 'Return your Pokémon partner to rest and explore solo.',
    keywords: 'partner follower solo dismiss remove rest none',
    actionType: 'set-follower',
    target: 'dismiss',
  },
];

const townFlyCoords: Record<string, { x: number; y: number }> = {
  dev: { x: 16, y: 12 },
  lab: { x: 27, y: 9 },
  tower: { x: 38, y: 14 },
  arcade: { x: 28, y: 43 },
  mart: { x: 15, y: 42 },
  reception: { x: 15, y: 35 },
  arena: { x: 28, y: 24 },
};

const placeItems: PaletteItem[] = [
  ...PLACES_LIST.filter((p) => p.id !== 'privacy').map<PaletteItem>((p) => {
    const fly = townFlyCoords[p.id];
    return {
      id: `place-${p.id}`,
      title: p.name,
      category: 'place',
      categoryLabel: p.id.includes('-') ? 'Interior' : 'Location',
      icon: p.icon,
      desc: p.blurb,
      keywords: `location building map ${p.id} ${p.name} ${p.blurb}`,
      actionType: fly ? 'fly' : 'navigate',
      target: p.route,
      flyCoords: fly,
    };
  }),
  {
    id: 'place-fountain',
    title: 'Fountain Plaza (Central Square)',
    category: 'place',
    categoryLabel: 'Landmark',
    icon: '⛲',
    desc: 'Circular mountain-spring stone fountain at the heart of town.',
    keywords: 'fountain plaza central square water monument',
    actionType: 'fly',
    flyCoords: { x: 28, y: 33 },
  },
];

const skillItems: PaletteItem[] = skills.slice(0, 20).map((s) => ({
  id: `skill-${s.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`,
  title: `Skill: ${s.name}`,
  category: 'skill',
  categoryLabel: s.category || 'Skill',
  icon: '⚡',
  desc: `Applied across ${s.count} portfolio projects/missions (${s.ring.toUpperCase()}).`,
  keywords: `skill tech expertise ${s.name} ${s.category || ''} stack coding`,
  actionType: 'navigate',
  target: '/dev#skills',
}));

const projectItems: PaletteItem[] = missions.map((m) => ({
  id: `proj-${m.id}`,
  title: m.title,
  category: 'project',
  categoryLabel: m.type === 'launch' ? 'Featured Project' : 'Team Experience',
  icon: m.type === 'launch' ? '🚀' : '👥',
  desc: m.summary,
  keywords: `project mission ${m.title} ${m.payload?.join(' ') || ''} ${m.org} ${m.summary}`,
  actionType: 'navigate',
  target: m.research ? '/lab' : '/dev',
}));

const pokemonItems: PaletteItem[] = [
  {
    id: 'pkmn-charizard',
    title: 'Charizard (Flame Dragon & Problem Solver)',
    category: 'pokemon',
    categoryLabel: 'Pokémon',
    icon: '🔥',
    desc: 'Represents relentless full-stack engineering problem solving.',
    keywords: 'charizard dragon fire flying pokemon',
    actionType: 'fly',
    flyCoords: { x: 26, y: 33 },
  },
  {
    id: 'pkmn-tyranitar',
    title: 'Tyranitar (Rock Armor & Backend Resilience)',
    category: 'pokemon',
    categoryLabel: 'Pokémon',
    icon: '🪨',
    desc: 'Bulletproof backend resilience built to withstand heavy traffic spikes.',
    keywords: 'tyranitar rock dark sandstorm blastoise armor',
    actionType: 'fly',
    flyCoords: { x: 37, y: 43 },
  },
  {
    id: 'pkmn-mewtwo',
    title: 'Mewtwo (Guardian of Battle Arena)',
    category: 'pokemon',
    categoryLabel: 'Pokémon',
    icon: '🔮',
    desc: 'Master of the Sinnoh Battle Arena challenging your engineering intellect.',
    keywords: 'mewtwo psychic arena quiz master',
    actionType: 'fly',
    flyCoords: { x: 28, y: 22 },
  },
  {
    id: 'pkmn-arceus',
    title: 'Arceus (The Alpha System Architect)',
    category: 'pokemon',
    categoryLabel: 'Pokémon',
    icon: '✨',
    desc: "Symbol of Zulfan's holistic end-to-end system architecture.",
    keywords: 'arceus alpha guardian architect system',
    actionType: 'fly',
    flyCoords: { x: 16, y: 17 },
  },
];

export const GET: APIRoute = () => {
  const items: PaletteItem[] = [
    ...coreActions,
    ...partnerActions,
    ...placeItems,
    ...skillItems,
    ...projectItems,
    ...pokemonItems,
  ];
  return new Response(JSON.stringify(items), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
};
