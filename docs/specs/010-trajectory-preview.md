> Epic: #1 · Story: #10

# Trajectory arc preview while aiming

## Scope

While the player drags the fruit back (between pointer-down and release), show a dashed arc
previewing the flight path the fruit will take if released right now — classic Angry-Birds-style aim
assist. Updates live as the player drags; disappears on launch or snap-back (drag released with too
small a pull to count as a shot).

Per the issue's own suggested approach: a plain kinematic simulation (not real Matter.js bodies), run
forward from the exact same initial velocity the real launch would use.

## Out of scope

- Modeling air friction (`frictionAir`) in the preview simulation — see Decision log.
- Any change to real launch physics or `onPointerUp`'s actual behavior, beyond factoring its velocity
  calc into a shared helper so the preview uses the identical formula.

## Data shape

```ts
// src/trajectory.ts (new)
export interface TrajectoryPoint { x: number; y: number; }
export function simulateTrajectory(startX: number, startY: number, vx: number, vy: number): TrajectoryPoint[];
```

```ts
// GameScene gains a shared helper, used by both the real launch and the preview
private computeLaunchVelocity(fruit: MatterImage): { vx: number; vy: number; pullDist: number };
```

## Functional requirements

- FR-1: `onPointerMove`, while dragging, computes the launch velocity the fruit would get if released
  at the current pull (via the shared `computeLaunchVelocity` helper — the exact same formula
  `onPointerUp` already uses), runs `simulateTrajectory` from the fruit's current sling position, and
  redraws the preview as a row of small dots along the simulated path — on every drag move, so the arc
  tracks the live pull distance/angle.
- FR-2: The preview is cleared (not drawn) when the pull distance is below the same `10`-world-unit
  "too small to count as a real pull" threshold `onPointerUp` already uses for snap-back, so there's
  never a zero-length or nonsensical arc right as a drag begins.
- FR-3: The preview is cleared on launch (real `pointerup` with a real pull) and on snap-back
  (`pointerup` with too small a pull) — both existing `onPointerUp` branches.
- FR-4: `simulateTrajectory` stops after a fixed step cap or once the simulated point would cross the
  ground level or leave the world horizontally, so the arc never draws past where the fruit would
  plausibly land.

## Non-functional requirements

- NFR-1: The preview simulation is a handful of float additions per step (~90 steps max) — no new
  Matter bodies, no physics-engine involvement — so recomputing it every drag-move event has no
  meaningful performance cost.
- NFR-2: No change to real launch behavior — `computeLaunchVelocity` is a refactor of `onPointerUp`'s
  existing inline calc into a shared method, not a behavior change; verified by comparing a real launch's
  settled landing position before and after this story.

## Acceptance criteria

- [x] Arc line appears as soon as a drag starts and updates every frame the fruit is being pulled —
      verified via Playwright: `trajectoryGraphics`'s draw-command count is non-zero and changes with
      pull distance/angle during a real mouse drag.
- [x] Arc shown matches where the fruit actually lands when released at that same pull (reasonable
      visual tolerance) — verified via Playwright: for one real drag, the simulation predicted a
      landing x of ≈558; sampling the real in-flight fruit's actual x/y showed it first reaching ground
      level (y≈620, its resting height) at x≈515–613 — a close match. (The fruit then rolls/slides much
      further right under friction before fully settling — confirmed this is separate, later behavior
      the preview isn't meant to predict, not a mismatch in the preview's own accuracy.)
- [x] Arc line is cleared when the fruit launches, and when a drag ends without launching (snap-back) —
      verified: `trajectoryGraphics`'s draw-command count is 0 immediately after release in both cases,
      and stays 0 throughout a too-small (<10 unit) drag.
- [x] No noticeable frame-rate impact from recomputing the preview each frame — the simulation is ~90
      steps of plain float arithmetic with no Matter bodies involved (see NFR-1); no dedicated perf
      benchmark was run beyond this structural argument.
- [x] Verified with Playwright: screenshot mid-drag at a few different pull angles (straight back,
      up-left, down-left) shows a visible dashed arc line in each case, correctly curving (e.g. a
      downward pull correctly arcs the fruit up and back down to the right).

## Open questions

None.

## Decision log

**2026-12-31** — Measured Matter's actual gravity behavior empirically (launching a fruit with a known
velocity via the existing `window.__game` Playwright debug hook and sampling `body.velocity.y` over
time/steps) rather than deriving it from Matter.js's internal integrator formulas. Matter.js's actual
per-step velocity update involves gravity scale, a squared-delta term, and proportional `frictionAir`
damping that's non-trivial to reproduce exactly from first principles, and the issue's own acceptance
criteria explicitly only asks for "reasonable visual tolerance," not an exact match. Starting a probe
fruit from `vy = 0` and reading its velocity after exactly one physics step gave a clean, friction-free
reading of the per-step gravity addition (`≈0.2778` world-units/step — Matter's `velocity` is already
expressed as "distance per physics step," not per real second, which is why the preview simulation below
steps in those same per-step units rather than converting to milliseconds). This value is hardcoded as
`GRAVITY_PER_STEP` in `src/trajectory.ts`; if a future story changes the physics config (gravity, step
rate), this constant would need remeasuring.

**2026-12-31 (cont'd)** — The preview simulation ignores `frictionAir` (horizontal velocity is treated as
constant rather than slowly decaying) even though real fruit bodies do decay slightly. All 5 fruits have
small `frictionAir` values (0.0015–0.006), and flights in this game are short (existing
`GameScene.update()` logic already treats a flight as settled/timed-out well under ~1–3 seconds) — the
resulting horizontal drift error over a typical preview window is small relative to a preview's stated
tolerance, and modeling it would require also replicating `frictionAir`'s proportional-damping
interaction with gravity (observed during the gravity measurement above to meaningfully skew apparent
acceleration depending on current velocity sign/magnitude), which is real added complexity for a
visual-only preview the issue explicitly says doesn't need physics-engine fidelity.
