> Epic: #1 · Story: #14

# Fruit special abilities

## Scope

A subset of the fruit roster gets a tap-to-activate special ability, usable once while that fruit is
mid-flight — similar in spirit to Angry Birds' bird powers. Builds on the physical-variety roster from
Story #3.

- An `AbilityId` for each of the 2 Chapter-1 fruits the roadmap has already earmarked for a special
  move: **Orange — Segment Split** (splits into 3 wedges, fanning narrowly forward) and
  **Blueberry — Cluster Burst** (splits into 5 tiny berries, scattering outward in a full radial burst).
  The two patterns are deliberately different shapes (narrow forward fan vs. omnidirectional burst), not
  the same split mechanic reskinned twice.
- A tap/click anywhere on screen while exactly one in-flight fruit exists (i.e. before any split has
  happened) and that fruit's type has an ability triggers it once; tapping a fruit with no ability, or
  tapping again after an ability has already fired this flight, does nothing.
- `GameScene` generalizes its single `inFlightFruit: MatterImage | null` to `inFlightFruits:
  MatterImage[]`, since a split produces several simultaneously-flying bodies that each need independent
  off-bounds/settled/timeout tracking before the next fruit can spawn.

## Out of scope

- **Pineapple's Spike Pierce and Chili's Heat Burst** — reserved for the Market/Tropical and
  Pantry/Spice chapters respectively, per the roadmap's own chapter-by-chapter fruit split. Building
  them now, for fruit that aren't even in Chapter 1's roster, would blur a boundary the roadmap was
  deliberately careful about (see World & Story: "these four exotic/imported fruits... never fit
  'grew in your backyard' anyway").
- Abilities for Watermelon, Lemon, or Strawberry — the roadmap explicitly marks these three as having
  no special ability ("— (already built)" / "— (already built, starter)" / "Second starter fruit").
  Not revisited here.
- Chained/repeated activation (tapping a second time after pieces are already in flight to split them
  further). One activation per flight, matching Angry Birds' own one-shot power model.
- Any UI affordance beyond the existing tap gesture (no on-screen "ability ready" button/icon) — tap
  anywhere is the entire interaction, consistent with the rest of this game's minimal-HUD style.

## Data shape

```ts
// src/abilities.ts
export type AbilityId = "segmentSplit" | "clusterBurst";

export interface SplitPiece {
  angleOffset: number;  // radians, relative to the original body's direction of travel
  speedFactor: number;  // multiplier on the original body's speed
}
```

```ts
// src/config.ts (FruitConfig gains one new optional field)
export interface FruitConfig {
  // ...existing fields unchanged...
  ability?: AbilityId;
}
```

`orange` and `blueberry` are the only two `FRUIT_CONFIG` entries that set `ability`. Each `AbilityId`
maps to a fixed array of `SplitPiece`s (3 for segmentSplit, 5 for clusterBurst) and a fixed piece
radius, both defined alongside the type in `abilities.ts`.

## Functional requirements

- FR-1: Exactly 2 fruits (Orange, Blueberry) have an `ability`; the other 3 (Watermelon, Lemon,
  Strawberry) do not.
- FR-2: Tapping anywhere on screen while a single ability-bearing fruit is in flight (no sling-drag in
  progress, no split yet this flight) destroys that fruit and spawns its ability's pieces at its current
  position, inheriting a fraction of its current velocity per `SplitPiece`.
- FR-3: Segment Split's 3 pieces fan out within a narrow forward arc (±~17° of the original heading,
  ~90–95% of its speed); Cluster Burst's 5 pieces scatter across the full 360° circle at ~50% of the
  original speed — visibly different patterns, not the same spread at two sizes.
- FR-4: Tapping while a non-ability fruit (watermelon/lemon/strawberry) is in flight does nothing; the
  fruit continues on its existing trajectory unaffected.
- FR-5: Tapping again after an ability has already fired this flight (i.e. once pieces exist) does
  nothing — one activation per flight.
- FR-6: Split pieces behave as normal in-flight fruit for collision/destroy purposes (same `fruitType`
  tag, so existing fruit-vs-material and fruit-vs-character effectiveness lookups apply unchanged); the
  level doesn't spawn a replacement fruit until every piece from a flight has left play (off-bounds,
  settled, or timed out).

## Non-functional requirements

- NFR-1: No behavior/visual regression for the 3 non-ability fruits or for `level-01`/`02`/`03`/`04`.
- NFR-2: No new texture assets — split pieces reuse the parent fruit's existing texture at a smaller
  physics radius and matching smaller display size (Phaser's vector-drawn textures scale down cleanly;
  no upscaling/blur concerns since we're always shrinking).

## Acceptance criteria

- [x] At least 2 distinct special abilities are implemented and assigned to specific fruits in the
      roster (Orange: Segment Split, Blueberry: Cluster Burst).
- [x] Player can trigger the active fruit's ability via tap/click while it's in flight.
- [x] Each ability has a clear, distinct visible effect on the fruit's trajectory/behavior (narrow
      forward fan vs. full radial burst — verified via Playwright velocity-vector checks on the
      spawned pieces).
- [x] Fruits without a special ability are unaffected by a tap (verified: tapping during a lemon's
      flight leaves its single body and velocity unchanged).
- [x] `tsc --noEmit` and `npm run build` both pass with no errors.

## Open questions

None.

## Decision log

**2026-12-31** — Blueberry's roadmap entry describes it as "thrown as a multi-berry cluster," phrased
as a passive launch-time trait rather than Orange's explicit "mid-flight" tap framing, and the most
recent roadmap comment names only Orange as "Chapter 1's ability fruit." Chose to build Blueberry's
cluster as a tap-activated **Cluster Burst** ability anyway (reusing the exact already-drafted concept,
just reframed as triggered rather than automatic), rather than reach into a future chapter's reserved
fruit (Pineapple/Chili) to hit the acceptance criteria's 2-ability minimum. This keeps the whole story
self-contained within the already-built Chapter 1 roster and doesn't blur the chapter/fruit-reservation
boundary the roadmap was careful to set up. Flagging this explicitly in case Tyler intended Blueberry to
stay a passive trait — easy to revert to passive-only if so.

**2026-12-31 (cont'd)** — `inFlightFruit` (singular) generalizes to `inFlightFruits` (array) rather than
adding a parallel "split pieces" list, so `update()`'s off-bounds/settled/timeout logic and the
"advance to next fruit once everything from this flight is gone" logic needs only one code path whether
a flight produced 1 body or several.
