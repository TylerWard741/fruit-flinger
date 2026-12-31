> Epic: #1 · Story: #16

# Obstacle structural variety

## Scope

Beyond the single pyramid-of-crates layout used by `level-01`/`level-02`, add distinct structural
arrangement types that level data can reference by name, so each level's collapse looks and plays
differently.

- A `ShapeId` dimension (`crate` | `plank`) for obstacles, alongside the existing `materialId`, so an
  obstacle can be a short, heavy block or a long, thin beam.
- Four named arrangement generators in `src/levels/structures.ts`: **pyramid** (the existing level-01/02
  layout, now formalized as a reusable generator), **tower** (a narrow single-column stack), **bridge**
  (two pillars with a plank spanning their tops), and **seesaw** (a plank balanced off-center on a single
  fulcrum crate).
- A `structures` array in level JSON (alongside the existing `obstacles` array — both are optional, and
  at least one must be present) that references an arrangement by `type`, an anchor `x`/`groundY`, and a
  `materialId`; expanded into flat `ObstacleSpec`s at level-load time in `levels/index.ts`, so
  `GameScene` itself needs no changes beyond reading the resulting texture per shape.
- A new `level-03.json` using all 3 new arrangement types (tower/bridge/seesaw) to prove the mechanism
  works as real level content, not just as infrastructure.

## Out of scope

- Mixed materials within a single structure (each arrangement spec takes one `materialId` for all its
  pieces).
- A real physics hinge/joint for the seesaw — it's a plank resting unglued on a crate, not a constraint;
  see the Decision log for what that does and doesn't achieve.
- New level content beyond `level-03` (chapter/level design is a separate concern).
- Target characters (Story #17) — every piece in every arrangement here is still a plain, interchangeable
  "obstacle" per the existing `isTarget` flag, not a distinct target type.

## Data shape

```ts
// src/levels/shapes.ts
export type ShapeId = "crate" | "plank";
export const SHAPES: Record<ShapeId, { id: ShapeId; width: number; height: number }> = {
  crate: { id: "crate", width: 64, height: 64 },
  plank: { id: "plank", width: 150, height: 26 },
};
```

```ts
// src/levels/types.ts
export interface ObstacleSpec {
  x: number;
  y: number;
  materialId: MaterialId;
  shape: ShapeId;       // new
  isTarget: boolean;
}

export interface StructureSpec {
  type: "pyramid" | "tower" | "bridge" | "seesaw";
  x: number;        // arrangement's horizontal anchor (meaning is per-type)
  groundY: number;  // the y a crate's center sits at when flush on the ground (618 for this game's world)
  materialId: MaterialId;
}
```

A level JSON file may now have `obstacles` (a manual flat list, as before — `shape` is now required on
each entry), `structures` (a list of named arrangements), or both; at least one must be present. Each
`StructureSpec` expands to several `ObstacleSpec`s via `buildStructureObstacles()` in
`levels/structures.ts`, concatenated with any manual `obstacles` into the final flat list `GameScene`
consumes — `GameScene.buildObstacles()` itself is unchanged except for looking up each obstacle's
texture via `textureKeyFor(materialId, shape)` instead of a bare `materialId`.

Every material now has one texture per shape (`"wood"` for a wood crate, `"wood-plank"` for a wood
plank, etc.), generated in `textures.ts` from the same per-material pattern-drawing code at both the
crate and plank dimensions.

## Functional requirements

- FR-1: `ObstacleSpec` shall include a `shape: ShapeId` field; `GameScene` shall size and texture each
  obstacle according to its shape, not just its material.
- FR-2: At least 3 distinct structural arrangement generators (beyond the pre-existing pyramid shape)
  shall exist in `levels/structures.ts` and be referenceable from level JSON via a `structures` array.
- FR-3: Level JSON shall support defining a level via `structures`, via a manual `obstacles` list, or a
  mix of both, with the final obstacle set being their concatenation.
- FR-4: At least one arrangement (the bridge) shall demonstrate destroying one of its supporting pieces
  producing a visibly different reaction (the remaining piece rotating/falling) than destroying a
  pyramid/tower crate does (which simply disappears, dropping whatever was resting above it straight
  down).
- FR-5: A real, playable level (`level-03`) shall use the tower, bridge, and seesaw arrangements.

## Non-functional requirements

- NFR-1: No behavior/visual regression to `level-01`/`level-02` — their obstacles keep their existing
  positions/materials, gaining only the new required `shape: "crate"` field.
- NFR-2: New structures must fit within the world bounds (`WORLD_WIDTH` = 1280) without any piece
  starting outside the playfield.

## Acceptance criteria

- [x] `ObstacleSpec.shape` exists and is validated; `level-01`/`level-02` still load and render
      identically (verified: same obstacle count/positions, same materials, `tsc`/build pass).
- [x] 4 arrangement generators exist (pyramid, tower, bridge, seesaw) and `level-03.json` uses 3 of
      them (tower/bridge/seesaw) via the `structures` field, loading correctly (verified via Playwright:
      initial `obstaclesRemaining` = 8, matching all 8 generated pieces, with no obstacle destroyed or
      displaced before any hit).
- [x] Each of the 3 new arrangements produces a visibly distinct collapse, verified via Playwright with
      real-momentum projectile impacts (not just removing a piece) and screenshots:
      - **Tower**: a fast direct hit on the base crate leaves a surviving crate rotated ~74° (lying on
        its side) and others displaced sideways — a dramatic topple, unlike a pyramid's simple
        base-up removal.
      - **Bridge**: destroying one pillar crate leaves the plank rotated ~-40° as it falls, pivoting on
        the remaining pillar — a visibly different failure mode from a tower's straight-down restack.
      - **Seesaw**: resting off-center from the moment the level loads (the only arrangement that isn't
        flush/symmetric at rest) and its single support means a hit on the overhang or the fulcrum drops
        or destroys it outright, rather than the gradual pillar-by-pillar collapse a bridge shows.
- [x] `tsc --noEmit` and `npm run build` both pass with no errors.
- [x] All temporary debug/test artifacts (the `window.__game` exposure in `main.ts`) fully reverted —
      confirmed via empty `git diff --stat -- src/main.ts` before commit.

## Open questions

None.

## Decision log

**2026-12-31** — Picked this story (#16) over #17 (Target characters) as the next one to build; both
were ready and independent, Tyler chose #16 first via AskUserQuestion.

**2026-12-31 (cont'd)** — First implementation of `buildBridge`/`buildSeesaw` placed the plank at
`groundY - crateH - plankH/2`, which is the y of a *second stacked crate's center*, not a crate's *top
edge* — the plank started floating a full crate-height above where it should rest flush. Caught via
Playwright: `level-03`'s initial `obstaclesRemaining` came back as 7 instead of the expected 8, because
the plank free-fell onto its supports hard enough to self-destroy on impact before any fruit was even
launched. Fixed to `groundY - crateH/2 - plankH/2` (the crate's top edge, minus half the plank's own
height) and re-verified: initial count is 8, matching all generated pieces with nothing disturbed.

**2026-12-31 (cont'd)** — The seesaw was originally meant to already be visibly tipping under gravity
alone, the moment the level loads (an "already unstable" visual cue). Testing showed this doesn't
happen: with the plank's center of mass only slightly past the fulcrum's edge, the box-on-box contact
patch (not a true point pivot) redistributes the normal force and the plank just settles into a new,
slightly-shifted but still stable rest position — it does not continuously tip or fall over on its own.
Widening the offset to clear the fulcrum's full half-width (32px) confirmed the actual mechanism: the
offset needs to exceed that distance for the plank's center of mass to sit outside its support's
footprint at all, otherwise it is simply stable. Even past that point, the structure settles into a
new resting angle rather than continuing to rotate indefinitely — real rigid-body contact resolution,
not a simplified "always tips" model. The seesaw's genuinely distinguishing trait ended up being
visual/structural (the only arrangement not flush/symmetric at rest, and the only one with just one
support holding its top piece) rather than an animated self-tipping motion; the spec and code comments
were corrected to claim only what was actually observed, not the original assumption.

**2026-12-31 (cont'd)** — Verifying "does the tower topple sideways" by directly calling
`destroyObstacle()` on its base crate (bypassing the sling) showed no toppling at all — the remaining
crates just fell straight down and re-stacked, because removing a piece transfers no momentum. Toppling
only shows up under a **real** collision (a projectile with actual linear velocity hitting the stack),
which is exactly what happens in normal play when a fruit hits it — confirmed by spawning a real
high-speed Matter body at the tower's base height and observing a crate end up rotated ~74° (on its
side) afterward. Verification was redone this way for all 3 new arrangements rather than trusting the
cheaper piece-removal shortcut, since that shortcut silently omits the momentum transfer that's the
actual point of the mechanic.
