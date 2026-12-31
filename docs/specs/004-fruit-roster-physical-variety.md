> Epic: #1 · Story: #3

# Fruit roster: physical variety

## Scope

Expand the fruit roster from the single `watermelon` to Chapter 1's full 5-fruit set — **Watermelon,
Lemon, Strawberry, Orange, Blueberry** — each with distinct physical traits (radius, density,
restitution, air drag) so they look different and cause visibly different impact/destruction behavior,
and each visually distinct before launch.

- A per-fruit physics/visual config table in `src/config.ts`, replacing the single `WATERMELON_RADIUS`
  constant.
- A distinct placeholder texture per fruit (color + simple pattern), generated the same way as the
  existing watermelon/material textures.
- `GameScene` generalized to spawn any fruit from the table instead of hardcoding watermelon's physics
  parameters inline.
- The drag-to-launch hit-test radius (currently a hardcoded `WATERMELON_RADIUS * 2.2`) generalized to
  the currently-loaded fruit's own radius — this was deliberately left global in Story #12 "since only
  one fruit type exists," which stops being true here.
- `levels/types.ts`'s `FruitType` expanded to all 5 ids; `level-01`/`level-02` continue to use
  `watermelon` only (unchanged behavior), proving the new fruits don't disturb existing levels.

## Out of scope

- **Special abilities** (Orange's Segment Split, Blueberry's multi-berry cluster) — Story #14, per the
  issue's own 2025-12-25 scope trim. Orange and Blueberry exist here as single plain projectiles with
  just physical traits; their roadmap "ability idea" column is not implemented.
- **Fruit unlock gating / which fruits are available per level** — Story #18 (progression & unlocks).
  All 5 fruits are simply available to every level's `fruitSequence` as data; nothing restricts which a
  level can reference yet.
- **Chapters beyond Chapter 1's 5 fruits** (Banana, Pineapple, Coconut, Kiwi, Avocado, Chili Pepper) —
  concept-only per the roadmap, not this story.
- **Fruit-select UI / vitamin flavor text display** — no screen exists yet to show it on; the roadmap's
  "every fruit gets a vitamin flavor note" decision has nowhere to render until a level-select or
  fruit-select UI exists (not yet scoped/filed).

## Data shape

```ts
// src/config.ts
export interface FruitConfig {
  textureKey: string;
  radius: number;
  density: number;
  restitution: number;
  friction: number;
  frictionAir: number;
}

export const FRUIT_CONFIG: Record<FruitType, FruitConfig> = {
  watermelon: { textureKey: "watermelon", radius: 30, density: 0.012, restitution: 0.15, friction: 0.5, frictionAir: 0.0015 },
  lemon:      { textureKey: "lemon",      radius: 16, density: 0.006, restitution: 0.45, friction: 0.4, frictionAir: 0.004 },
  strawberry: { textureKey: "strawberry", radius: 14, density: 0.007, restitution: 0.25, friction: 0.5, frictionAir: 0.0035 },
  orange:     { textureKey: "orange",     radius: 24, density: 0.009, restitution: 0.2,  friction: 0.45, frictionAir: 0.002 },
  blueberry:  { textureKey: "blueberry",  radius: 8,  density: 0.01,  restitution: 0.5,  friction: 0.4, frictionAir: 0.006 },
};
```

Watermelon's values are unchanged from today's hardcoded constants (`WATERMELON_RADIUS = 30`, and the
friction/frictionAir/restitution/density that were previously inlined in `spawnFruit()`) — preserving
exact current behavior (NFR-1).

The other 4 fruits still vary in radius/density/restitution/frictionAir for feel, trajectory shape, and
visual distinction, but **destroy capability is driven by the fruit-vs-material effectiveness
multiplier already built for Story #15** (`getEffectiveness`), not by air drag. Drag alone turned out to
be the wrong mechanism for this: verified empirically while implementing this story, air resistance over
a typical level's short sling-to-target distance barely changes a fruit's speed at impact (under 1%
difference between the lightest and heaviest fruit at the same pull strength) — nowhere near enough to
reliably produce "watermelon destroys more easily than lemon." Each fruit now has an explicit
material-effectiveness entry (watermelon is the 1.0 baseline; lemon/strawberry/orange/blueberry are
below 1.0 across all 3 materials, reflecting their lighter weight), which deterministically and
tunably controls destroy capability regardless of travel distance. See the Decision log below.

`levels/types.ts`:
```ts
export type FruitType = "watermelon" | "lemon" | "strawberry" | "orange" | "blueberry";
```

## Functional requirements

- FR-1: `FruitType` shall include all 5 Chapter 1 fruits.
- FR-2: `src/config.ts` shall define a `FRUIT_CONFIG` table (radius, density, restitution, friction,
  frictionAir, textureKey) per fruit, replacing the single `WATERMELON_RADIUS` constant.
- FR-3: `GameScene.spawnFruit()` shall read all physics parameters from `FRUIT_CONFIG` for the current
  `fruitSequence` entry, with no fruit-specific code branches.
- FR-4: Each fruit shall have its own placeholder texture, generated in `textures.ts`, visually distinct
  by color and pattern.
- FR-5: The sling drag-and-release hit-test (`onPointerDown`'s distance check) shall use the
  currently-loaded fruit's own radius from `FRUIT_CONFIG`, not a hardcoded watermelon-sized constant.
- FR-6: At least one pair of fruits (watermelon vs. lemon) shall demonstrably differ in destroy
  capability against the same material at the same pull strength, verified via scripted Playwright
  testing of actual collision speeds.
- FR-7: Each non-watermelon fruit shall have an explicit material-effectiveness entry (Story #15's
  `getEffectiveness` mechanism) rather than defaulting to watermelon's 1.0 baseline, so destroy
  capability is a deliberate, tunable property of the fruit rather than an incidental side effect of
  travel distance.

## Non-functional requirements

- NFR-1: No behavior/physics regression for watermelon or for `level-01`/`level-02` (both still only
  use `watermelon`) — same radius/density/restitution/friction/frictionAir as today.
- NFR-2: No fruit becomes physically un-grabbable (hit-test radius must comfortably cover each fruit's
  visual size, including the smallest, blueberry).

## Acceptance criteria

- [x] All 5 fruits exist with distinct `FRUIT_CONFIG` entries; watermelon's hit a wood obstacle easily
      while lemon's clearly does not at the same pull strength (verified via scripted Playwright test
      logging actual collision speeds: at a medium pull, watermelon's effective speed 15.8 destroyed a
      wood obstacle (threshold 6) while lemon's effective speed 5.2 and blueberry's 4.6 did not;
      strawberry's 6.1 barely did and orange's 10.3 did easily — a real, designed spread, not just a
      two-tier split).
- [x] Each fruit has a visually distinct placeholder texture (verified via screenshot: watermelon green/
      large, lemon yellow/medium-small, strawberry red-with-seeds/small, orange orange/medium-large,
      blueberry deep-blue/tiny).
- [x] `src/config.ts` has no single-fruit constant (`WATERMELON_RADIUS` removed) — only the per-fruit
      table.
- [x] `fruitSequence` in level data can reference any of the 5 fruit ids by id (not just watermelon);
      verified by temporary test levels loading each non-watermelon fruit and spawning it correctly
      (removed before commit, per project practice of not leaving stray verification files around).
- [x] `level-01`/`level-02` behave identically to before this story (verified: same initial counts, same
      destroy pattern on a strong shot as Story #15's own verification).
- [x] Dragging to launch works correctly for every fruit size, including the smallest (blueberry) —
      verified via the hit-test-radius generalization (FR-5) and confirmed in the same Playwright test.
- [x] `tsc --noEmit` and `npm run build` pass with no errors.

## Open questions

None. Roster scope (5 fruits matching the Chapter 1 roadmap, not the issue's stale "6-8") was confirmed
with Tyler before writing this spec — see Decision log below and the corresponding issue #3 edit.

## Decision log

**2026-12-31** — Asked Tyler to resolve a stale acceptance-criteria conflict: issue #3's original text
said "at least 6 fruit types," written before the roadmap decision (2026-12-26) to split the roster
across chapters, leaving Chapter 1 with only 5 confirmed fruits. Tyler chose to scope this story to the
5-fruit Chapter 1 roster rather than inventing a 6th fruit to satisfy the stale number; issue #3's body
was updated accordingly.

**2026-12-31 (cont'd)** — Implementation pivot found during testing: the spec originally planned to
differentiate destroy capability purely through radius/density/frictionAir (air drag), explicitly
avoiding a per-fruit multiplier. Scripted testing showed this doesn't work in practice — over a typical
level's short sling-to-target distance, drag barely changes a fruit's impact speed regardless of its
frictionAir value. Switched to extending Story #15's existing `getEffectiveness(fruitType, materialId)`
mechanism with real per-fruit values instead, which reliably and tunably produces the required
difference. Radius/density/restitution/frictionAir are kept varied for feel and visual distinction, just
not relied on as the destroy-capability differentiator.

Also fixed a pre-existing bug surfaced by this story's testing (not introduced by it, and present since
Story #15, possibly earlier): `destroyObstacle()` only guarded against double-destruction via
`obstacle.active`, which Phaser doesn't flip to `false` until the destroy tween completes ~220ms later —
a single hard hit generating more than one collision event in the same physics step could decrement
`obstaclesRemaining` twice. Fixed by calling `obstacle.setActive(false)` synchronously inside
`destroyObstacle()` instead of relying on the eventual `obstacle.destroy()`.
