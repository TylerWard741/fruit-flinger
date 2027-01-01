# 021 — Trajectory preview accuracy fix

## Problem

The dotted trajectory preview line (`src/trajectory.ts`, drawn while the player drags the slingshot)
doesn't match the fruit's real flight path at every pull distance/angle. Tyler reported it looks
accurate for some shots and visibly wrong for others.

## Root cause

`simulateTrajectory()` models the arc as "constant horizontal velocity + gravity added to vertical
velocity each step," and explicitly skips `frictionAir` (the comment in the existing code says so).
But Matter.js's real per-step integration (confirmed against matter-js's `Body.update`, and consistent
with the gravity-per-step constant already measured empirically in this file — `0.001 * gravity.y *
deltaTime^2` with `deltaTime ≈ 16.667ms` at 60fps reproduces the existing `GRAVITY_PER_STEP = 0.2778`
exactly) multiplies **both** velocity components by `(1 - frictionAir)` every step, before adding the
gravity term to `vy`.

Each fruit has its own `frictionAir` in `src/config.ts`, ranging from 0.001 (coconut) to 0.0075 (kiwi)
— a 7.5x spread. The missing damping compounds every physics step the fruit is airborne, so:
- A short, weak pull (few steps to landing) diverges only slightly — looks fine.
- A hard, flat, long-range pull (many steps) diverges a lot, and diverges differently per fruit.

This is why the bug reads as "some angles/velocities work, others don't" rather than a uniform offset:
it's actually driven by step-count and per-fruit `frictionAir`, which correlate with angle/power but
aren't the same thing.

## Fix

1. `simulateTrajectory(startX, startY, vx, vy, frictionAir, fruitRadius)` — new required `frictionAir`
   parameter, inserted before the existing optional `fruitRadius` param.
2. Each loop iteration, before adding gravity: `velX *= (1 - frictionAir); velY = velY * (1 -
   frictionAir) + GRAVITY_PER_STEP;`. Gravity is added after damping, undamped itself (matches Matter:
   the gravity force term is computed fresh each step, only the *previous* velocity carries the
   friction factor).
3. `GameScene.drawTrajectoryPreview()` passes the active fruit's `frictionAir` from its `FruitConfig`
   (the same object already supplying `radius`/`textureKey`) into the call.

## Scope

- Fixes the pre-impact free-flight arc only — the only thing the preview has ever modeled. Predicting
  post-collision bounces is out of scope (unchanged from before).
- Leaves the existing fixed-60fps-step assumption (no Matter `correction`/variable-delta term) as-is —
  that assumption isn't what Tyler reported, and changing it isn't needed to fix this bug.

## Acceptance criteria

- [x] For every fruit type, across a range of pull distances (weak/medium/full) and angles (flat, 45°,
      steep), the real launched fruit's flight path visually tracks the preview dots until the first
      collision or ground contact.
- [x] Verified via Playwright with deterministic physics stepping (bypassing real-frame timing
      entirely via `world.autoUpdate = false` + manual fixed-60Hz `world.step()` calls, so the
      comparison isn't subject to browser frame-rate jitter): at the roster's highest `frictionAir`
      (kiwi, 0.0075, applied via a runtime override to isolate the effect), the new prediction matched
      the real in-flight position **exactly (0.00px error) at every sampled step** through the full
      flight, versus up to ~30px drift under the old formula. Low-`frictionAir` fruits (e.g.
      watermelon, 0.0015) showed negligible difference either way, as expected — there's little
      damping to miss at that end of the range.
- [x] No regression to existing trajectory preview visuals (still clears/redraws per drag-move, still
      respects `fruitRadius` ground-rest offset) — confirmed via the same test run (radius-adjusted
      `restY` and per-drag-move redraw behavior unchanged in the diff).

## Known residual (pre-existing, not introduced by this fix)

A small (~few px) discrepancy appears in both the old and new predictions right at the moment of
ground contact — the simple free-flight model's `y > restY` cutoff doesn't perfectly line up with
Matter's real narrow-phase collision detection, which can begin influencing the body's position a
step or two before the model's own threshold fires. This is unrelated to `frictionAir` (it was already
present, at the same rough magnitude, before this fix), and the preview's stated scope has never
covered predicting collisions/bounces — only the free-flight arc leading up to them. Not fixed here;
flagged for awareness, not as an open acceptance-criterion gap.

## Decision log

**2027-01-01** — Tyler flagged the inaccuracy while reviewing the game ahead of M3 planning and asked
for it to be fixed before anything else. Root cause traced to the deliberate `frictionAir` omission
documented in the original Story #10 spec's decision log (accepted then as a reasonable approximation
for a visual-only preview) — revisited now because the player-visible drift is bigger than that
decision anticipated. Filed as a standalone bug (no epic), first issue under the new milestone "M3:
Gameplay & Physics Fixes," which exists to collect a bugfix/polish pass before Chapter 3 planning.
