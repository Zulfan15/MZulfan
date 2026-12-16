export type DigimonBodySizeClass =
  | 'humanoid'
  | 'winged_knight'
  | 'heavy_beast'
  | 'giant_colossus';

export interface DigimonBodyScaleSpec {
  sizeClass: DigimonBodySizeClass;
  targetHeight: number;
}

const tier = (
  sizeClass: DigimonBodySizeClass,
  entries: Readonly<Record<string, number>>
): Readonly<Record<string, DigimonBodyScaleSpec>> => {
  const out: Record<string, DigimonBodyScaleSpec> = {};
  for (const [id, targetHeight] of Object.entries(entries)) {
    out[id] = { sizeClass, targetHeight };
  }
  return out;
};

/**
 * Visually audited 4-tier overworld body height table (base px before
 * `DIGIMON_OVERWORLD_SCALE = 1.08`, where Hero Male is ~24 px tall), calibrated from
 * the actual pixel silhouette and anatomical mass of every single sprite asset:
 * - `giant_colossus` (55-58 base -> 59-63 px): kaiju dragons, fortress mechs, locomotives & titans
 * - `heavy_beast`    (48-52 base -> 52-56 px): winged dragons, quadruped beasts, steeds & ogres
 * - `winged_knight`  (43-46 base -> 46-50 px): grand multi-winged knights, seraphs & haloed paladins
 * - `humanoid`       (37-41 base -> 40-44 px): compact bipedal knights, warriors & mages
 */
export const DIGIMON_BODY_SCALE_MAP: Readonly<Record<string, DigimonBodyScaleSpec>> = {
  // ── 1. Giant Colossus (55–58 base px -> 59–63 px rendered) ──────────────────
  ...tier('giant_colossus', {
    examon_x: 58,
    fanglongmon_rm: 58,
    fivedramon: 58,
    machinedramon: 57,
    megagargomon: 57,
    blackmegagargomon: 57,
    azulongmon: 57,
    megidramon_x: 57,
    titamon_skull: 57,
    atlasmon: 57,
    imp_dragon: 56,
    black_imp: 56,
    venommyotismon: 56,
    belphemon: 56,
    belphemon_x: 56,
    chronomon_dm: 56,
    cannondramon: 56,
    granlocomon: 56,
    heavymetaldramon: 56,
    vortexdramon_x: 56,
    gammamon: 56,
    powernamon: 56,
    zhuqiaomon: 55,
  }),

  // ── 2. Heavy Beast & Winged Dragon (48–52 base px -> 52–56 px rendered) ─────
  ...tier('heavy_beast', {
    dragoonmon: 52,
    khonsumon: 52,
    baihumon: 51,
    plesiomon: 51,
    metalseadramon: 51,
    bryweludramon: 51,
    ignisdramon: 51,
    vortexdramon: 51,
    vamdramon: 51,
    hazardgrowlmon: 51,
    malgadramon: 51,
    vexatiamon_berserker: 51,
    aresmon: 51,
    aurelianmon: 51,
    equinoxmon: 51,
    varodurumon: 50,
    kentaurosmon: 50,
    dorugoramon: 50,
    craniamon_enbarrmon: 50,
    fenriloogamon_tm: 50,
    regulusmon: 50,
    andromedamon: 50,
    aphelionmon: 50,
    astrolabemon: 50,
    athenamon: 50,
    falchionmon: 50,
    heliosmon: 50,
    hypernovamon: 50,
    vikemon: 49,
    herculeskabuterimon: 49,
    phoenixmon: 49,
    crossmon: 49,
    malomyotismon: 49,
    sakuyamon_x: 49,
    titamon_berserker: 49,
    neotitamon: 49,
    hollowmon: 49,
    fiery_biker_warrior: 48,
  }),

  // ── 3. Winged Knight & Archangel (43–46 base px -> 46–50 px rendered) ──────
  ...tier('winged_knight', {
    gracenovamon: 46,
    jesmon_x: 45,
    ragnaloardmon: 45,
    holloknightmon: 45,
    hyperionmon: 45,
    incubusmon: 45,
    kairosmon: 45,
    keplermon: 45,
    lichmon: 45,
    amaterasumon: 44,
    mazagamon: 44,
    plusiamon: 44,
    mastenamon: 44,
    shoutmon_ex6: 44,
    aegismon: 44,
    asmodeusmon: 44,
    asteroidmon: 44,
    baldurmon: 44,
    baphometmon: 44,
    bastionmon: 44,
    cavaliermon: 44,
    celestiamon: 44,
    claymoremon: 44,
    cometmon: 44,
    conquistamon: 44,
    frejamon: 44,
    grimoiremon: 44,
    hecatemon: 44,
    javelinmon: 44,
    kenseimon: 44,
    kratosmon: 44,
    lancelomon: 44,
    seraphimon: 43,
    gallantmon_cm: 43,
    kazuchimon: 43,
    kentaurosmon_x: 43,
    abyssmon: 43,
    auroramon: 43,
    cabalmon: 43,
    legionmon: 43,
  }),

  // ── 4. Humanoid Knight & Fighter (37–41 base px -> 40–44 px rendered) ──────
  ...tier('humanoid', {
    jupitermon_wm: 41,
    omnimon: 40,
    imp_fighter: 40,
    imp_paladin: 40,
    darkdramon: 40,
    rizegreymon: 40,
    omnimon_zwart_d: 40,
    omnimon_alter_b: 40,
    craniamon_x: 40,
    gaiomon_itto: 40,
    victorygrowlmon: 40,
    gaspiritamon: 40,
    karatiamon: 40,
    shogun_alphamon: 40,
    dullahanmon: 40,
    hoplitemon: 40,
    ganeshamon: 40,
    kukulkanmon: 40,
    gallantmon: 39,
    chaosgallantmon: 39,
    valkyrimon: 39,
    guardiangemon: 39,
    neptunemon: 39,
    brahmon: 39,
    cosmosmon: 39,
    gauntletmon: 39,
    hadesmon: 39,
    halberdmon: 39,
    heimdallmon: 39,
    inquisitmon: 39,
    janusmon: 39,
    lokimon: 39,
    wargreymon: 38,
    blackwargreymon: 38,
    sakuyamon: 38,
    barbamon: 38,
    beelzemon: 37,
  }),
};

/** Returns the calibrated canonical overworld height (in world px) for a Digimon ID. */
export function resolveDigimonOverworldHeight(id: string, fallback = 40): number {
  return DIGIMON_BODY_SCALE_MAP[id]?.targetHeight ?? fallback;
}

/** Returns the canonical body-size tier (`humanoid`..`giant_colossus`) for a Digimon ID. */
export function getDigimonBodySizeClass(id: string): DigimonBodySizeClass {
  return DIGIMON_BODY_SCALE_MAP[id]?.sizeClass ?? 'humanoid';
}
