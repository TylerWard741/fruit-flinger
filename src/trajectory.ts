import { WORLD_WIDTH, WORLD_HEIGHT, GROUND_HEIGHT } from "./config";

export interface TrajectoryPoint {
  x: number;
  y: number;
}

// Matter.js (as Phaser configures it here) advances a body's position by exactly its velocity once
// per physics step and applies gravity as a small constant addition to vertical velocity each step
// — i.e. `velocity` is "world-units per physics step," not per real second. This constant was
// measured empirically, not derived from Matter's integrator (see docs/specs/010-trajectory-preview.md
// Decision log): a probe fruit started at vy=0 gained ≈0.2778 after exactly one physics step.
const GRAVITY_PER_STEP = 0.2778;
const MAX_STEPS = 90;
const GROUND_Y = WORLD_HEIGHT - GROUND_HEIGHT;

// Matter's real per-step update multiplies the *previous* step's velocity by (1 - frictionAir) for
// both axes, then adds the (undamped, freshly-computed) gravity term to vy -- see
// docs/specs/021-trajectory-preview-accuracy-fix.md. Each fruit's frictionAir (src/config.ts) varies
// 7.5x across the roster, and the missing damping used to compound every step the fruit was airborne,
// so long/hard shots visibly diverged from this preview while short/weak ones didn't.
export function simulateTrajectory(
  startX: number,
  startY: number,
  vx: number,
  vy: number,
  frictionAir: number,
  fruitRadius = 0,
): TrajectoryPoint[] {
  const points: TrajectoryPoint[] = [];
  let x = startX;
  let y = startY;
  let velX = vx;
  let velY = vy;
  const frictionFactor = 1 - frictionAir;
  // A circular body's center rests one radius above the ground surface, not on it — without this
  // the arc would visibly overshoot past where the fruit actually comes to rest (by a whole
  // radius' worth of pixels, ~8-30px depending on the fruit).
  const restY = GROUND_Y - fruitRadius;

  for (let i = 0; i < MAX_STEPS; i++) {
    points.push({ x, y });
    if (x > WORLD_WIDTH || y > restY) break;
    velX *= frictionFactor;
    velY = velY * frictionFactor + GRAVITY_PER_STEP;
    x += velX;
    y += velY;
  }

  return points;
}
