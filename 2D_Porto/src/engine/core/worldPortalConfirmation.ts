import { DIGI_GATE_PORTAL } from '../map';
import {
  DIGI_DARK_CASTLE_GATE,
  DIGI_KINGDOM_GATE,
  DIGI_RETURN_GATE,
  DIGI_SKY_CASTLE_GATE,
} from '../digiMap';
import { KINGDOM_HARBOUR_GATE, KINGDOM_RETURN_GATE } from '../kingdomMap';
import { HARBOUR_RETURN_GATE } from '../harbourMap';
import { DARK_CASTLE_RETURN_GATE } from '../darkCastleMap';
import { SKY_CASTLE_RETURN_GATE } from '../skyCastleMap';

export type WorldPortalId =
  | 'digi-gate'
  | 'digi-return'
  | 'kingdom-gate'
  | 'dark-castle-gate'
  | 'sky-castle-gate'
  | 'kingdom-return'
  | 'harbour-gate'
  | 'harbour-return'
  | 'dark-castle-return'
  | 'sky-castle-return';

export interface WorldPortalSpec {
  id: WorldPortalId;
  scene: 'town' | 'digimon' | 'kingdom' | 'harbour' | 'dark-castle' | 'sky-castle';
  route: string;
  title: string;
  description: string;
  confirmLabel: string;
  stayLabel: string;
  portalTile: { x: number; y: number };
  hitBounds: { xMin: number; xMax: number; yMin: number; yMax: number };
  respawn?: {
    key: 'town:respawn' | 'digimon:respawn' | 'kingdom:respawn';
    value: string;
  };
}

export const WORLD_PORTAL_SPECS: readonly WorldPortalSpec[] = [
  {
    id: 'digi-gate',
    scene: 'town',
    route: DIGI_GATE_PORTAL.route,
    title: 'Digi-Sanctuary Portal (World Gate)',
    description:
      'Step through the South Digital Portal at (48, 96) to travel to File Island · Digi-Sanctuary?',
    confirmLabel: 'Enter Digi-Sanctuary',
    stayLabel: "Stay in Zulfan's Town",
    portalTile: { x: DIGI_GATE_PORTAL.xMin + 1, y: DIGI_GATE_PORTAL.triggerY },
    hitBounds: {
      xMin: DIGI_GATE_PORTAL.xMin,
      xMax: DIGI_GATE_PORTAL.xMax,
      yMin: DIGI_GATE_PORTAL.yMin,
      yMax: DIGI_GATE_PORTAL.yMax,
    },
  },
  {
    id: 'digi-return',
    scene: 'digimon',
    route: '/?from=digimon',
    title: "Zulfan's Town Portal (World Gate)",
    description:
      "Step through the North Digital Pier at (50, 4) to return to Zulfan's Town?",
    confirmLabel: "Return to Zulfan's Town",
    stayLabel: 'Stay in Digi-Sanctuary',
    portalTile: { x: DIGI_RETURN_GATE.centerX, y: DIGI_RETURN_GATE.centerY },
    hitBounds: {
      xMin: DIGI_RETURN_GATE.xMin,
      xMax: DIGI_RETURN_GATE.xMax,
      yMin: DIGI_RETURN_GATE.yMin,
      yMax: DIGI_RETURN_GATE.yMax,
    },
    respawn: {
      key: 'town:respawn',
      value: `${DIGI_GATE_PORTAL.returnSpawn.x},${DIGI_GATE_PORTAL.returnSpawn.y},up`,
    },
  },
  {
    id: 'kingdom-gate',
    scene: 'digimon',
    route: '/kingdom',
    title: 'Royal Kingdom Portal (World Gate)',
    description:
      'Cross the South Royal Stone Gate at (50, 94) to travel to the Royal Kingdom of Avalon?',
    confirmLabel: 'Enter Royal Kingdom',
    stayLabel: 'Stay in Digi-Sanctuary',
    portalTile: { x: DIGI_KINGDOM_GATE.centerX, y: DIGI_KINGDOM_GATE.centerY },
    hitBounds: {
      xMin: DIGI_KINGDOM_GATE.xMin,
      xMax: DIGI_KINGDOM_GATE.xMax,
      yMin: DIGI_KINGDOM_GATE.yMin,
      yMax: DIGI_KINGDOM_GATE.yMax,
    },
  },
  {
    id: 'dark-castle-gate',
    scene: 'digimon',
    route: '/dark-castle',
    title: 'Dark Castle Portal (World Gate)',
    description:
      'Step through the West Abyssal Portal at (5, 50) to travel to Dark Castle?',
    confirmLabel: 'Enter Dark Castle',
    stayLabel: 'Stay in Digi-Sanctuary',
    portalTile: { x: DIGI_DARK_CASTLE_GATE.centerX, y: DIGI_DARK_CASTLE_GATE.centerY },
    hitBounds: {
      xMin: DIGI_DARK_CASTLE_GATE.xMin,
      xMax: DIGI_DARK_CASTLE_GATE.xMax,
      yMin: DIGI_DARK_CASTLE_GATE.yMin,
      yMax: DIGI_DARK_CASTLE_GATE.yMax,
    },
  },
  {
    id: 'sky-castle-gate',
    scene: 'digimon',
    route: '/sky-castle',
    title: 'Sky Castle Portal (World Gate)',
    description:
      'Ascend through the East Winged Halo Portal at (94, 50) to travel to Sky Castle?',
    confirmLabel: 'Enter Sky Castle',
    stayLabel: 'Stay in Digi-Sanctuary',
    portalTile: { x: DIGI_SKY_CASTLE_GATE.centerX, y: DIGI_SKY_CASTLE_GATE.centerY },
    hitBounds: {
      xMin: DIGI_SKY_CASTLE_GATE.xMin,
      xMax: DIGI_SKY_CASTLE_GATE.xMax,
      yMin: DIGI_SKY_CASTLE_GATE.yMin,
      yMax: DIGI_SKY_CASTLE_GATE.yMax,
    },
  },
  {
    id: 'kingdom-return',
    scene: 'kingdom',
    route: '/digimon?from=kingdom',
    title: 'Digi-Sanctuary Portal (World Gate)',
    description:
      'Cross the North Drawbridge Portal to return to File Island · Digi-Sanctuary?',
    confirmLabel: 'Return to Digi-Sanctuary',
    stayLabel: 'Stay in Royal Kingdom',
    portalTile: { x: KINGDOM_RETURN_GATE.centerX, y: KINGDOM_RETURN_GATE.centerY },
    hitBounds: {
      xMin: KINGDOM_RETURN_GATE.xMin,
      xMax: KINGDOM_RETURN_GATE.xMax,
      yMin: KINGDOM_RETURN_GATE.yMin,
      yMax: KINGDOM_RETURN_GATE.yMax,
    },
    respawn: {
      key: 'digimon:respawn',
      value: `${DIGI_KINGDOM_GATE.returnSpawn.x},${DIGI_KINGDOM_GATE.returnSpawn.y},${DIGI_KINGDOM_GATE.returnSpawn.dir}`,
    },
  },
  {
    id: 'harbour-gate',
    scene: 'kingdom',
    route: '/harbour',
    title: 'Harbour Town Portal (World Gate)',
    description:
      'March beneath the Fortified South Gatehouse to travel to Avalon Azure Harbour?',
    confirmLabel: 'Enter Harbour Town',
    stayLabel: 'Stay in Royal Kingdom',
    portalTile: { x: KINGDOM_HARBOUR_GATE.centerX, y: KINGDOM_HARBOUR_GATE.centerY },
    hitBounds: {
      xMin: KINGDOM_HARBOUR_GATE.xMin,
      xMax: KINGDOM_HARBOUR_GATE.xMax,
      yMin: KINGDOM_HARBOUR_GATE.yMin,
      yMax: KINGDOM_HARBOUR_GATE.yMax,
    },
  },
  {
    id: 'harbour-return',
    scene: 'harbour',
    route: '/kingdom?from=harbour',
    title: 'Royal Kingdom Portal (World Gate)',
    description:
      'Take the North Kingdom Road at (22, 0) to return to the Royal Kingdom of Avalon?',
    confirmLabel: 'Return to Royal Kingdom',
    stayLabel: 'Stay in Harbour Town',
    portalTile: { x: 22, y: 0 },
    hitBounds: {
      xMin: HARBOUR_RETURN_GATE.xMin,
      xMax: HARBOUR_RETURN_GATE.xMax,
      yMin: HARBOUR_RETURN_GATE.yMin,
      yMax: HARBOUR_RETURN_GATE.yMax,
    },
    respawn: {
      key: 'kingdom:respawn',
      value: `${KINGDOM_HARBOUR_GATE.returnSpawn.x},${KINGDOM_HARBOUR_GATE.returnSpawn.y},${KINGDOM_HARBOUR_GATE.returnSpawn.dir}`,
    },
  },
  {
    id: 'dark-castle-return',
    scene: 'dark-castle',
    route: '/digimon?from=dark-castle',
    title: 'Digi-Sanctuary Portal (World Gate)',
    description:
      'Step into the North Abyssal Vortex at (24, 6) to return to File Island · Digi-Sanctuary?',
    confirmLabel: 'Return to Digi-Sanctuary',
    stayLabel: 'Stay in Dark Castle',
    portalTile: { x: 24, y: 6 },
    hitBounds: {
      xMin: DARK_CASTLE_RETURN_GATE.xMin,
      xMax: DARK_CASTLE_RETURN_GATE.xMax,
      yMin: DARK_CASTLE_RETURN_GATE.yMin,
      yMax: DARK_CASTLE_RETURN_GATE.yMax,
    },
    respawn: {
      key: 'digimon:respawn',
      value: `${DIGI_DARK_CASTLE_GATE.returnSpawn.x},${DIGI_DARK_CASTLE_GATE.returnSpawn.y},${DIGI_DARK_CASTLE_GATE.returnSpawn.dir}`,
    },
  },
  {
    id: 'sky-castle-return',
    scene: 'sky-castle',
    route: '/digimon?from=sky-castle',
    title: 'Digi-Sanctuary Portal (World Gate)',
    description:
      'Descend through the South Sky-Bridge Portal at (40, 74) to return to File Island · Digi-Sanctuary?',
    confirmLabel: 'Return to Digi-Sanctuary',
    stayLabel: 'Stay in Sky Castle',
    portalTile: { x: 40, y: 74 },
    hitBounds: {
      xMin: SKY_CASTLE_RETURN_GATE.xMin,
      xMax: SKY_CASTLE_RETURN_GATE.xMax,
      yMin: SKY_CASTLE_RETURN_GATE.yMin,
      yMax: SKY_CASTLE_RETURN_GATE.yMax,
    },
    respawn: {
      key: 'digimon:respawn',
      value: `${DIGI_SKY_CASTLE_GATE.returnSpawn.x},${DIGI_SKY_CASTLE_GATE.returnSpawn.y},${DIGI_SKY_CASTLE_GATE.returnSpawn.dir}`,
    },
  },
];

const PORTAL_BY_ID = new Map<string, WorldPortalSpec>(
  WORLD_PORTAL_SPECS.map((spec) => [spec.id, spec])
);

export function getWorldPortalById(id: string): WorldPortalSpec | undefined {
  return PORTAL_BY_ID.get(id);
}

export function resolveWorldPortalByRoute(
  scene: string,
  route: string
): WorldPortalSpec | undefined {
  return WORLD_PORTAL_SPECS.find((spec) => spec.scene === scene && spec.route === route);
}

export function findWorldPortalAtTile(
  scene: string,
  tileX: number,
  tileY: number
): WorldPortalSpec | undefined {
  return WORLD_PORTAL_SPECS.find(
    (spec) =>
      spec.scene === scene &&
      tileX >= spec.hitBounds.xMin &&
      tileX <= spec.hitBounds.xMax &&
      tileY >= spec.hitBounds.yMin &&
      tileY <= spec.hitBounds.yMax
  );
}

export function isInsidePortalBounds(
  spec: WorldPortalSpec,
  tileX: number,
  tileY: number
): boolean {
  return (
    tileX >= spec.hitBounds.xMin &&
    tileX <= spec.hitBounds.xMax &&
    tileY >= spec.hitBounds.yMin &&
    tileY <= spec.hitBounds.yMax
  );
}
