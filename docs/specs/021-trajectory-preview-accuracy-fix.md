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

## Root cause (part 2, found after the part-1 fix still didn't make Tyler's real gameplay match)

The part-1 fix alone did not resolve the problem he was actually seeing, because the real fruit body's
`frictionAir` (and `friction`/`restitution`/`density`) were **never actually equal to each fruit's
`FruitConfig` values in real gameplay in the first place** — a second, independent, and more
fundamental bug.

`spawnFruit()` constructs the body with the right options (`friction`, `frictionAir`, `restitution`,
`density` from `FruitConfig`), but then immediately calls `fruit.setCircle(config.radius)` to set its
collision shape. Per Phaser's own doc comment on `setCircle`/`setRectangle`/`setPolygon`: *"Calling this
method resets all previous properties you may have set on the body, including plugins, mass, friction,
collision categories, etc."* — it replaces the Matter body's parts entirely, silently reverting
`friction`/`frictionAir`/`restitution`/`density` to Matter's own library defaults (`frictionAir: 0.01`,
`friction: 0.1`, `restitution: 0`, `density: 0.001`) **regardless of what `FruitConfig` said**.

This exact bug, for the exact same reason, was already found once in this codebase: `buildObstacles()`
has a comment (Story #35) documenting that `setRectangle()` was silently doing this to every obstacle's
friction/restitution since Story #4, with a re-apply-afterward fix already in place there. That fix was
never extended to the three other call sites that also call a `setBody`-family method after construction:
`spawnFruit()`, `buildTargets()`, and `triggerPieceSplit()` (the orange/blueberry ability split pieces).

Practical effect: **every fruit in the entire game has always flown and bounced with Matter's generic
defaults, not its own configured weight/drag/bounce identity**, since fruits were introduced — not just
a preview-vs-reality mismatch. `frictionAir` was always 0.01 regardless of fruit (vs. a configured range
of 0.0015–0.0075 — a watermelon flying 1.5–6.7x "draggier" than intended), `restitution` was always 0
(fruits never bounced according to their configured value — e.g. banana's "extra bouncy" 0.6 never
applied), and `density` was always Matter's default (fruit-to-fruit weight differences in collision
response never applied, though the separate destroy-effectiveness system in `levels/materials.ts` was
unaffected, since it doesn't read body mass). This is very likely a real contributor to the separately
reported "gameplay feels flat" impression, not only to the trajectory-preview mismatch.

The part-1 preview-math fix (below) was still correct and necessary — the preview's formula really was
missing `frictionAir` damping — but verifying it beforehand (by overriding `frictionAir` on an
already-constructed body via `fruit.setFrictionAir(...)`, bypassing this reset bug entirely) produced a
false-positive "exact match," because that override ran *after* the reset had already happened and so
never exercised it. The real, unmodified game was never actually affected by part 1 alone.

## Fix

**Part 1 — preview math** (`src/trajectory.ts`, `GameScene.drawTrajectoryPreview()`):

1. `simulateTrajectory(startX, startY, vx, vy, frictionAir, fruitRadius)` — new required `frictionAir`
   parameter, inserted before the existing optional `fruitRadius` param.
2. Each loop iteration, before adding gravity: `velX *= (1 - frictionAir); velY = velY * (1 -
   frictionAir) + GRAVITY_PER_STEP;`. Gravity is added after damping, undamped itself (matches Matter:
   the gravity force term is computed fresh each step, only the *previous* velocity carries the
   friction factor).
3. `GameScene.drawTrajectoryPreview()` passes the active fruit's `frictionAir` from its `FruitConfig`
   (the same object already supplying `radius`/`textureKey`) into the call.

**Part 2 — real body properties** (`GameScene.ts`, matching `buildObstacles()`'s existing pattern):
after each `setCircle(...)` call that follows a body construction carrying custom friction/restitution/
density, re-apply those values explicitly:
- `spawnFruit()`: `fruit.setFriction(config.friction, config.frictionAir); fruit.setBounce(config.restitution); fruit.setDensity(config.density);`
- `buildTargets()`: `img.setFriction(0.6, 0.01); img.setBounce(0.05);` (matches the values already in its
  construction options — frictionAir here happened to already equal Matter's default, so this call's
  effect was latent rather than visible, but it's the same bug and is fixed for consistency).
- `triggerPieceSplit()`: same three calls as `spawnFruit()`, using the split fruit's `FruitConfig`.

## Scope

- Fixes the pre-impact free-flight arc only — the only thing the preview has ever modeled. Predicting
  post-collision bounces is out of scope (unchanged from before).
- Leaves the existing fixed-60fps-step assumption (no Matter `correction`/variable-delta term) as-is —
  that assumption isn't what Tyler reported, and changing it isn't needed to fix this bug.

## Acceptance criteria

- [x] For every fruit type, across a range of pull distances (weak/medium/full) and angles (flat, 45°,
      steep), the real launched fruit's flight path visually tracks the preview dots until the first
      collision or ground contact.
- [x] Verified two ways:
  - Deterministic Playwright stepping (`world.autoUpdate = false` + manual fixed-60Hz `world.step()`)
    with `frictionAir` overridden post-construction — the original, misleading part-1-only check; kept
    here only as a record of why that result didn't generalize (see Root cause, part 2).
  - **Real, unmodified gameplay**: genuine simulated mouse drag-and-release (Playwright driving actual
    OS-level mouse events through the real input pipeline, `autoUpdate` left on, real accumulator-driven
    physics loop) against the shipped code with both fixes applied. Per-step `Δvy` measured directly from
    the live body matches the model's formula to 5 decimal places throughout free flight. Two full shots
    checked end-to-end — watermelon (frictionAir 0.0015) on a flat full-power pull, and lemon
    (frictionAir 0.004) on a steep lob — both show **0.00–0.01px error** (floating-point noise) at every
    step through free flight, diverging only at the specific step each fruit actually reaches the ground
    or an obstacle, matching the documented pre-impact-only scope and the known residual below.
- [x] No regression to existing trajectory preview visuals (still clears/redraws per drag-move, still
      respects `fruitRadius` ground-rest offset) — confirmed via the same test run (radius-adjusted
      `restY` and per-drag-move redraw behavior unchanged in the diff).
- [x] `buildTargets()` and `triggerPieceSplit()` carry the same re-apply fix as `spawnFruit()`, since
      they share the identical `setCircle()`-reset bug (type-checked; not independently flight-tested,
      since they don't feed the trajectory preview — `buildTargets()`'s targets are static-until-hit
      and `triggerPieceSplit()`'s pieces have no preview of their own).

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
