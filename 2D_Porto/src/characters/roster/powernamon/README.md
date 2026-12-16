# Powernamon Character Module

Modular, engine-agnostic 8-directional character built from all 3 source assets (`idle.webp`, `walk-cycle.webp`, `battle.webp`).

## Assets (`public/assets/characters/powernamon/`)
- `idle.webp` — 4x2 clockwise 8-direction turnaround (idle + DigiDex HD portrait & South bust icon).
- `walk-cycle.webp` — 4x4 native S / W / N / E 4-step walk cycles.
- `battle.webp` — 4x2 Polar Volt Cannon & Magnetic Overdrive combat poses.

## Portability

Only `adapters/portfolioDigimon.ts` knows about `2D_Porto`. To use Powernamon in another HTML5 Canvas / TypeScript app, copy:

1. `src/characters/_shared/`
2. `src/characters/powernamon/` (without `adapters/`)
3. `public/assets/characters/powernamon/`

Then import from `src/characters/powernamon`:

```ts
import {
  loadPowernamon,
  createPowernamonAnimator,
  directionFromVector,
} from './characters/powernamon';

const sprites = await loadPowernamon('/assets/characters/powernamon');
const animator = createPowernamonAnimator(sprites);

animator.setDirection(directionFromVector(vx, vy, animator.getDirection()));
animator.setMoving(vx !== 0 || vy !== 0);
animator.update(dt);
animator.draw(ctx, x, footY, { height: 48 });

animator.playAction('polarVoltCannon');
```
