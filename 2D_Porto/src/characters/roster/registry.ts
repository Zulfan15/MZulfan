import type { CustomDigimonSpriteLoader } from '../../engine/digiSpriteLoader';
import { adaptAmaterasumonForPortfolio, AMATERASUMON_PORTFOLIO_ENTRY } from './amaterasumon/adapters/portfolioDigimon';
import { AMATERASUMON_META } from './amaterasumon/amaterasumon.meta';
import { adaptBryweludramonForPortfolio, BRYWELUDRAMON_PORTFOLIO_ENTRY } from './bryweludramon/adapters/portfolioDigimon';
import { BRYWELUDRAMON_META } from './bryweludramon/bryweludramon.meta';
import { adaptCraniamonXForPortfolio, CRANIAMON_X_PORTFOLIO_ENTRY } from './craniamon_x/adapters/portfolioDigimon';
import { CRANIAMON_X_META } from './craniamon_x/craniamon_x.meta';
import { adaptExamonXForPortfolio, EXAMON_X_PORTFOLIO_ENTRY } from './examon_x/adapters/portfolioDigimon';
import { EXAMON_X_META } from './examon_x/examon_x.meta';
import { adaptFanglongmonRmForPortfolio, FANGLONGMON_RM_PORTFOLIO_ENTRY } from './fanglongmon_rm/adapters/portfolioDigimon';
import { FANGLONGMON_RM_META } from './fanglongmon_rm/fanglongmon_rm.meta';
import { adaptFenriloogamonTmForPortfolio, FENRILOOGAMON_TM_PORTFOLIO_ENTRY } from './fenriloogamon_tm/adapters/portfolioDigimon';
import { FENRILOOGAMON_TM_META } from './fenriloogamon_tm/fenriloogamon_tm.meta';
import { adaptFivedramonForPortfolio, FIVEDRAMON_PORTFOLIO_ENTRY } from './fivedramon/adapters/portfolioDigimon';
import { FIVEDRAMON_META } from './fivedramon/fivedramon.meta';
import { adaptGammamonForPortfolio, GAMMAMON_PORTFOLIO_ENTRY } from './gammamon/adapters/portfolioDigimon';
import { GAMMAMON_META } from './gammamon/gammamon.meta';
import { adaptGaspiritamonForPortfolio, GASPIRITAMON_PORTFOLIO_ENTRY } from './gaspiritamon/adapters/portfolioDigimon';
import { GASPIRITAMON_META } from './gaspiritamon/gaspiritamon.meta';
import { adaptGraceNovamonForPortfolio, GRACENOVAMON_PORTFOLIO_ENTRY } from './gracenovamon/adapters/portfolioDigimon';
import { GRACENOVAMON_META } from './gracenovamon/gracenovamon.meta';
import { adaptHolloknightmonForPortfolio, HOLLOKNIGHTMON_PORTFOLIO_ENTRY } from './holloknightmon/adapters/portfolioDigimon';
import { HOLLOKNIGHTMON_META } from './holloknightmon/holloknightmon.meta';
import { adaptJesmonXForPortfolio, JESMON_X_PORTFOLIO_ENTRY } from './jesmon_x/adapters/portfolioDigimon';
import { JESMON_X_META } from './jesmon_x/jesmon_x.meta';
import { adaptJesmonX3dForPortfolio, JESMON_X_3D_PORTFOLIO_ENTRY } from './jesmon_x_3d/adapters/portfolioDigimon';
import { JESMON_X_3D_META } from './jesmon_x_3d/jesmon_x_3d.meta';
import { adaptJupitermonWmForPortfolio, JUPITERMON_WM_PORTFOLIO_ENTRY } from './jupitermon_wm/adapters/portfolioDigimon';
import { JUPITERMON_WM_META } from './jupitermon_wm/jupitermon_wm.meta';
import { adaptKaratiamonForPortfolio, KARATIAMON_PORTFOLIO_ENTRY } from './karatiamon/adapters/portfolioDigimon';
import { KARATIAMON_META } from './karatiamon/karatiamon.meta';
import { adaptKentaurosmonXForPortfolio, KENTAUROSMON_X_PORTFOLIO_ENTRY } from './kentaurosmon_x/adapters/portfolioDigimon';
import { KENTAUROSMON_X_META } from './kentaurosmon_x/kentaurosmon_x.meta';
import { adaptMalgadramonForPortfolio, MALGADRAMON_PORTFOLIO_ENTRY } from './malgadramon/adapters/portfolioDigimon';
import { MALGADRAMON_META } from './malgadramon/malgadramon.meta';
import { adaptMastenamonForPortfolio, MASTENAMON_PORTFOLIO_ENTRY } from './mastenamon/adapters/portfolioDigimon';
import { MASTENAMON_META } from './mastenamon/mastenamon.meta';
import { adaptMazagamonForPortfolio, MAZAGAMON_PORTFOLIO_ENTRY } from './mazagamon/adapters/portfolioDigimon';
import { MAZAGAMON_META } from './mazagamon/mazagamon.meta';
import { adaptMegidramonXForPortfolio, MEGIDRAMON_X_PORTFOLIO_ENTRY } from './megidramon_x/adapters/portfolioDigimon';
import { MEGIDRAMON_X_META } from './megidramon_x/megidramon_x.meta';
import { adaptPlusiamonForPortfolio, PLUSIAMON_PORTFOLIO_ENTRY } from './plusiamon/adapters/portfolioDigimon';
import { PLUSIAMON_META } from './plusiamon/plusiamon.meta';
import { adaptPowernamonForPortfolio, POWERNAMON_PORTFOLIO_ENTRY } from './powernamon/adapters/portfolioDigimon';
import { POWERNAMON_META } from './powernamon/powernamon.meta';
import { adaptRagnaloardmonForPortfolio, RAGNALOARDMON_PORTFOLIO_ENTRY } from './ragnaloardmon/adapters/portfolioDigimon';
import { RAGNALOARDMON_META } from './ragnaloardmon/ragnaloardmon.meta';
import { adaptSakuyamonXForPortfolio, SAKUYAMON_X_PORTFOLIO_ENTRY } from './sakuyamon_x/adapters/portfolioDigimon';
import { SAKUYAMON_X_META } from './sakuyamon_x/sakuyamon_x.meta';
import { adaptShogunAlphamonForPortfolio, SHOGUN_ALPHAMON_PORTFOLIO_ENTRY } from './shogun_alphamon/adapters/portfolioDigimon';
import { SHOGUN_ALPHAMON_META } from './shogun_alphamon/shogun_alphamon.meta';
import { adaptTitamonSkullForPortfolio, TITAMON_SKULL_PORTFOLIO_ENTRY } from './titamon_skull/adapters/portfolioDigimon';
import { TITAMON_SKULL_META } from './titamon_skull/titamon_skull.meta';
import { adaptTitamonSkull3dForPortfolio, TITAMON_SKULL_3D_PORTFOLIO_ENTRY } from './titamon_skull_3d/adapters/portfolioDigimon';
import { TITAMON_SKULL_3D_META } from './titamon_skull_3d/titamon_skull_3d.meta';
import { adaptVamdramonForPortfolio, VAMDRAMON_PORTFOLIO_ENTRY } from './vamdramon/adapters/portfolioDigimon';
import { VAMDRAMON_META } from './vamdramon/vamdramon.meta';
import { adaptVexatiamonBerserkerForPortfolio, VEXATIAMON_BERSERKER_PORTFOLIO_ENTRY } from './vexatiamon_berserker/adapters/portfolioDigimon';
import { VEXATIAMON_BERSERKER_META } from './vexatiamon_berserker/vexatiamon_berserker.meta';
import { adaptVictoryGrowlmonForPortfolio, VICTORYGROWLMON_PORTFOLIO_ENTRY } from './victorygrowlmon/adapters/portfolioDigimon';
import { VICTORYGROWLMON_META } from './victorygrowlmon/victorygrowlmon.meta';
import { adaptVortexdramonForPortfolio, VORTEXDRAMON_PORTFOLIO_ENTRY } from './vortexdramon/adapters/portfolioDigimon';
import { VORTEXDRAMON_META } from './vortexdramon/vortexdramon.meta';
import { adaptVortexdramonXForPortfolio, VORTEXDRAMON_X_PORTFOLIO_ENTRY } from './vortexdramon_x/adapters/portfolioDigimon';
import { VORTEXDRAMON_X_META } from './vortexdramon_x/vortexdramon_x.meta';

export {
  AMATERASUMON_PORTFOLIO_ENTRY,
  BRYWELUDRAMON_PORTFOLIO_ENTRY,
  CRANIAMON_X_PORTFOLIO_ENTRY,
  EXAMON_X_PORTFOLIO_ENTRY,
  FANGLONGMON_RM_PORTFOLIO_ENTRY,
  FENRILOOGAMON_TM_PORTFOLIO_ENTRY,
  FIVEDRAMON_PORTFOLIO_ENTRY,
  GAMMAMON_PORTFOLIO_ENTRY,
  GASPIRITAMON_PORTFOLIO_ENTRY,
  GRACENOVAMON_PORTFOLIO_ENTRY,
  HOLLOKNIGHTMON_PORTFOLIO_ENTRY,
  JESMON_X_PORTFOLIO_ENTRY,
  JESMON_X_3D_PORTFOLIO_ENTRY,
  JUPITERMON_WM_PORTFOLIO_ENTRY,
  KARATIAMON_PORTFOLIO_ENTRY,
  KENTAUROSMON_X_PORTFOLIO_ENTRY,
  MALGADRAMON_PORTFOLIO_ENTRY,
  MASTENAMON_PORTFOLIO_ENTRY,
  MAZAGAMON_PORTFOLIO_ENTRY,
  MEGIDRAMON_X_PORTFOLIO_ENTRY,
  PLUSIAMON_PORTFOLIO_ENTRY,
  POWERNAMON_PORTFOLIO_ENTRY,
  RAGNALOARDMON_PORTFOLIO_ENTRY,
  SAKUYAMON_X_PORTFOLIO_ENTRY,
  SHOGUN_ALPHAMON_PORTFOLIO_ENTRY,
  TITAMON_SKULL_PORTFOLIO_ENTRY,
  TITAMON_SKULL_3D_PORTFOLIO_ENTRY,
  VAMDRAMON_PORTFOLIO_ENTRY,
  VEXATIAMON_BERSERKER_PORTFOLIO_ENTRY,
  VICTORYGROWLMON_PORTFOLIO_ENTRY,
  VORTEXDRAMON_PORTFOLIO_ENTRY,
  VORTEXDRAMON_X_PORTFOLIO_ENTRY,
};

export const ROSTER_PORTFOLIO_LOADERS: ReadonlyArray<readonly [string, CustomDigimonSpriteLoader]> = [
  [AMATERASUMON_META.id, adaptAmaterasumonForPortfolio],
  [BRYWELUDRAMON_META.id, adaptBryweludramonForPortfolio],
  [CRANIAMON_X_META.id, adaptCraniamonXForPortfolio],
  [EXAMON_X_META.id, adaptExamonXForPortfolio],
  [FANGLONGMON_RM_META.id, adaptFanglongmonRmForPortfolio],
  [FENRILOOGAMON_TM_META.id, adaptFenriloogamonTmForPortfolio],
  [FIVEDRAMON_META.id, adaptFivedramonForPortfolio],
  [GAMMAMON_META.id, adaptGammamonForPortfolio],
  [GASPIRITAMON_META.id, adaptGaspiritamonForPortfolio],
  [GRACENOVAMON_META.id, adaptGraceNovamonForPortfolio],
  [HOLLOKNIGHTMON_META.id, adaptHolloknightmonForPortfolio],
  [JESMON_X_META.id, adaptJesmonXForPortfolio],
  [JESMON_X_3D_META.id, adaptJesmonX3dForPortfolio],
  [JUPITERMON_WM_META.id, adaptJupitermonWmForPortfolio],
  [KARATIAMON_META.id, adaptKaratiamonForPortfolio],
  [KENTAUROSMON_X_META.id, adaptKentaurosmonXForPortfolio],
  [MALGADRAMON_META.id, adaptMalgadramonForPortfolio],
  [MASTENAMON_META.id, adaptMastenamonForPortfolio],
  [MAZAGAMON_META.id, adaptMazagamonForPortfolio],
  [MEGIDRAMON_X_META.id, adaptMegidramonXForPortfolio],
  [PLUSIAMON_META.id, adaptPlusiamonForPortfolio],
  [POWERNAMON_META.id, adaptPowernamonForPortfolio],
  [RAGNALOARDMON_META.id, adaptRagnaloardmonForPortfolio],
  [SAKUYAMON_X_META.id, adaptSakuyamonXForPortfolio],
  [SHOGUN_ALPHAMON_META.id, adaptShogunAlphamonForPortfolio],
  [TITAMON_SKULL_META.id, adaptTitamonSkullForPortfolio],
  [TITAMON_SKULL_3D_META.id, adaptTitamonSkull3dForPortfolio],
  [VAMDRAMON_META.id, adaptVamdramonForPortfolio],
  [VEXATIAMON_BERSERKER_META.id, adaptVexatiamonBerserkerForPortfolio],
  [VICTORYGROWLMON_META.id, adaptVictoryGrowlmonForPortfolio],
  [VORTEXDRAMON_META.id, adaptVortexdramonForPortfolio],
  [VORTEXDRAMON_X_META.id, adaptVortexdramonXForPortfolio],
];
