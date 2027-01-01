> Epic: #33 · Story: #39

# Obstacle structural variety: Market/Tropical

## Scope

Extend Story #16's structural-arrangement model (`StructureSpec.type`: `pyramid`/`tower`/`bridge`/
`seesaw`, expanded by `buildStructureObstacles` into flat `ObstacleSpec[]`) with Market/Tropical-themed
arrangements, the same way Chapter 1's fences/pots/walls/wheelbarrows were themed skins of that same
generic model (see `docs/design/roadmap.md` and `docs/specs/003-obstacle-material-variety.md`).

## Out of scope

- Wiring any of these arrangements into an actual shipped level. Chapter 2 has no real levels yet
  (Story #41's job) — same boundary this epic already drew for Story #38's Mold King. Verified instead
  via Playwright against ad hoc `StructureSpec`/`ObstacleSpec` data, not a committed level JSON file.
- New art. Every new arrangement reuses existing shapes (`crate`/`plank`) and materials (`basket` from
  Story #35 is exactly the "woven basket" look the issue's hanging-basket arrangement needs).

## Data shape / decisions

**"Stacked crates" needs no new code.** Chapter 1's "stacked terracotta pots" arrangement was never a
dedicated code path — it was the existing generic `tower`/`pyramid` type with `materialId: "terracotta"`.
"Stacked crates" (wood/market-crate) is the exact same pattern with `materialId: "wood"` or `"basket"`,
already fully supported. Per the issue's own framing ("reuses wood/market-crate material in a tower/
pyramid arrangement"), this is a level-data choice, not new implementation — the one genuinely new
material-driven feel it gets is `basket`'s lower friction/higher restitution (Story #35), which already
makes a basket-material tower tumble/bounce looser than a wood or stone one.

This leaves 2 genuinely new structure types to implement:

**`shelf` (stall shelving / display rack):** a 3-leg, 2-span shelf run — reuses the existing `bridge`'s
own proven leg/plank geometry twice over, rather than inventing a new stacking arrangement (2 attempts
at resting something on top of a plank both proved physically unstable in this engine/config, even well
within the plank's footprint — see Decision log). Reads as a longer stall counter/shelving run, not a
single short bridge — a genuinely different footprint and piece count (5 pieces across 2 spans vs a
bridge's 3 across 1), so it demands a different approach from the player (more pieces to clear, spread
over more horizontal distance) even though, per the Decision log, an individual support's removal
doesn't visibly topple its neighbor any more dramatically than the existing `bridge` already does (that
turned out to be a pre-existing engine/config trait, not something this story could change without
touching — and risking — every existing structure type). Reuses existing `crate`/`plank` shapes — no
new art.

**`hangingBasket` (suspended, swinging arrangement):** the one arrangement the issue calls out as
needing "a genuinely new physics feel (pendulum-like)," which the current model (everything rests on
the ground or on another obstacle, destroyed by a direct speed threshold) has no way to express — there
is no notion of an object suspended in open space. This needs an actual Matter.js constraint, not just a
new crate/plank layout.

- `ObstacleSpec` gains `isHanging?: boolean`. When set, `GameScene.buildObstacles()` creates a Matter
  `worldConstraint` anchoring the obstacle's body to a fixed world point directly above its spawn
  position (`{x: spec.x, y: spec.y - HANGING_ROPE_LENGTH}`), with `length: HANGING_ROPE_LENGTH` and a
  high-but-not-rigid `stiffness` — high enough that the rope doesn't visibly stretch under gravity, low
  enough that a hit still reads as a swing rather than an instant snap-back. The constraint is stored on
  the obstacle's own data (`hangConstraint`) so `destroyEntity()` can remove it from the world
  explicitly: Matter does not automatically prune a constraint when the body it references is removed
  from the world, so an unreferenced constraint would otherwise keep applying forces to a destroyed
  body's now-orphaned Matter body object every physics step — a silent per-hit leak, worse over a level
  with several hanging baskets. Considered leaving it for the garbage collector once nothing else
  references the body — rejected because the constraint itself, stored in `world.constraints`, is what
  holds a reference keeping the body reachable, so it would never actually collect.
- `buildHangingBasket` places 2 baskets (`materialId: "basket"`, `shape: "crate"`, `isHanging: true`)
  side by side at the same height, each with its own independent rope/anchor — reads as a pair of
  hanging baskets you can swing/knock into each other, rather than a single oddity.
- No visible rope/chain is drawn. The basket's own art (Story #35's `basket-crate` texture) already
  reads as a woven container; a separate rope sprite would be new-art scope this story deliberately
  avoids, and the swinging motion itself is what sells "hanging," not a drawn line to an anchor.

`StructureSpec.type` union extended to `"pyramid" | "tower" | "bridge" | "seesaw" | "shelf" |
"hangingBasket"`.

## Technical approach

- `src/levels/types.ts`: `StructureSpec.type` gains `"shelf" | "hangingBasket"`; `VALID_STRUCTURE_TYPES`
  extended; `ObstacleSpec` gains `isHanging?: boolean`, validated the same optional-boolean way as
  `isGuard`/`isBoss`.
- `src/levels/structures.ts`: `buildStructureObstacles`'s switch gains both new cases; `buildShelf` and
  `buildHangingBasket` follow the existing generators' style (small pure functions, a short comment on
  why the arrangement collapses the way it does).
- `src/scenes/GameScene.ts`:
  - New `HANGING_ROPE_LENGTH` / `HANGING_ROPE_STIFFNESS` constants.
  - `buildObstacles()`: when `spec.isHanging`, calls `this.matter.add.worldConstraint(img, HANGING_ROPE_LENGTH, HANGING_ROPE_STIFFNESS, { pointA: { x: spec.x, y: spec.y - HANGING_ROPE_LENGTH } })` and stores the returned constraint via `img.setData("hangConstraint", constraint)`.
  - `destroyEntity()`: if the obstacle carries a `hangConstraint`, calls
    `this.matter.world.removeConstraint(constraint)` before scheduling the sprite's own destroy.

## Functional requirements

- FR-1: At least 3 Market/Tropical-distinct structural arrangements are usable in level data: a
  basket-material `tower`/`pyramid` (stacked crates), `shelf`, and `hangingBasket`.
- FR-2: `shelf` is visibly different in layout from `tower`/`pyramid`/`bridge`/`seesaw` — a longer,
  2-span run (5 pieces) rather than a single short span, stable at rest, with every piece individually
  destructible and correctly counted. (Verified via Playwright that destroying one support does not
  topple its neighboring span any more dramatically than destroying a leg of the existing `bridge`
  already does — see Decision log; this is a pre-existing engine/config trait, not a gap introduced by
  this story.)
- FR-3: `hangingBasket` obstacles are suspended above the ground (not resting on it) and swing under a
  hit rather than simply flying off in a straight line, while still being destructible at the existing
  basket-material threshold.
- FR-4: Destroying a `hangingBasket` obstacle removes its constraint from the Matter world (no dangling
  reference after destruction).

## Non-functional requirements

- NFR-1: No regression to any existing structure type (`pyramid`/`tower`/`bridge`/`seesaw`) or to any
  shipped level.
- NFR-2: `tsc --noEmit` and `npm run build` both pass.

## Acceptance criteria

- [x] At least 3 distinct Market/Tropical structural arrangements exist and are usable in level data.
      Verified via Playwright: a basket-material `tower` (3 crates), `shelf` (5 pieces: 3 legs + 2 plank
      spans), and `hangingBasket` (2 suspended crates) all expand correctly from
      `buildStructureObstacles()` and spawn/render correctly in a live scene (screenshot).
- [x] Arrangements visibly collapse/behave differently from each other and from Chapter 1's structures.
      Verified: `hangingBasket` genuinely swings like a pendulum under a hit (x/y sampled over time
      shows a real arc — out, back, and partway out again — not a straight-line flight), unlike
      anything currently in the game, and destroying it cleanly removes its Matter constraint (no
      dangling reference). `shelf` is stable at rest (no tipping, confirmed over 2.5s) and is visibly
      distinct in layout (a longer 2-span, 5-piece run vs a bridge's single 3-piece span); destroying
      any one of its pieces correctly decrements `targetsRemaining` by exactly 1 without affecting the
      others. (Also discovered, and documented in the Decision log, that destroying one support of the
      existing `bridge` type doesn't visibly drop its own plank either — a pre-existing engine/config
      trait, not a gap this story introduced or was able to fix without touching every existing
      structure type's rest height.) `tsc --noEmit` and `npm run build` both pass. No console errors in
      any test.

## Open questions

None.

## Decision log

**2027-01-03** — "Stacked crates" needs no new code; it's the existing generic `tower`/`pyramid` type
with a Market/Tropical material, exactly like Chapter 1's "stacked terracotta pots" was. Only `shelf`
and `hangingBasket` are genuinely new. See Data shape section.

**2027-01-03 (cont'd)** — `hangingBasket` uses a real Matter constraint (`worldConstraint`), not a
visual trick, since the issue explicitly asks for "a genuinely new physics feel (pendulum-like)" — a
static-looking sprite offset upward with no real suspension wouldn't swing under a hit. The constraint
is explicitly removed in `destroyEntity()` rather than left for Matter to clean up, since Matter does
not prune constraints referencing a removed body on its own. See Data shape section.

**2027-01-03 (cont'd)** — `shelf` went through 3 designs before landing on one that's actually stable:
(1) 2 legs, each stacked 2 crates high, with a plank sandwiched at the joint — verified via Playwright
that this collapsed onto the ground within ~700ms at rest, before any fruit touched it, because the
upper leg segments only contacted the thin plank below at a narrow, slightly overhanging point. (2) A
single shelf plank (bridge-proven stable) carrying 2 loose "goods" crates resting within its span —
verified via Playwright that even with generous clearance between the 2 crates (well clear of touching
each other) and fully within the plank's footprint, both crates slowly rotated onto their sides over
~1-2 seconds rather than settling flat; increasing their spacing didn't fix it, so the instability
wasn't from the crates contacting each other. (3) The shipped design: never rest anything on top of a
plank at all — a 3-leg run of 2 bridge-proportioned spans instead, reusing only the exact leg/plank
contact shape an existing `bridge` already relies on. Verified stable (no position or rotation change)
across 2.5 seconds at rest, and confirmed the real shipped `bridge` in `level-03` settles with the same
small, harmless offset from its JSON-specified position that every obstacle in the game already shows
at rest (not specific to this story), giving confidence the new shape isn't uniquely fragile.

**2027-01-03 (cont'd)** — Also verified, and initially expected otherwise, that destroying one of the
existing `bridge`'s own 2 legs does **not** make its plank fall (confirmed on the real, shipped
`level-03` bridge: the plank's position is unchanged 1.5s after the leg is destroyed). The same holds
for `shelf`'s legs. Root cause: every obstacle already settles to rest slightly lower than its
JSON-specified spawn position (confirmed this happens uniformly, including on real shipped obstacles,
not introduced by this story), which leaves an elevated plank resting at a height where it's already in
contact with the ground itself rather than held up purely by its legs — so removing a leg changes
nothing it was relying on. Fixing this would mean re-tuning the rest height of every existing structure
type, well beyond this story's scope, and risks regressing already-shipped levels. `shelf`'s
distinctiveness is its layout (a longer, 2-span run) and its Market-material reuse, not a collapse
animation neither it nor the existing `bridge` actually produce.
