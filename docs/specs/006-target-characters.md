> Epic: #1 · Story: #17

# Target characters

## Scope

A level's win condition today is just "destroy every obstacle flagged `isTarget: true`" — in practice,
every crate in `level-01`/`level-02`. This story adds a distinct entity type — a **target character**
(the Angry-Birds-pig equivalent; for Chapter 1, a garden pest per `docs/design/roadmap.md`'s World &
Story section) — so a level's real objective can be a specific thing to pop, separate from the
structural blocks defending it.

- A `CharacterId` roster for Chapter 1, per the roadmap's already-decided enemy list and two-tier
  defeat model: **aphid** and **locust** (`soft` tier — any real hit destroys them), **beetle** and
  **snail** (`armored` tier — needs a heavy fruit, mirroring how `stone` already works for obstacles).
- A `targets` array in level JSON (alongside the existing `obstacles`/`structures` arrays — any
  combination, at least one of the three required) of `{ x, y, characterId }` entries, spawned as their
  own circular Matter bodies, visually distinct from the square/rect crate-and-plank obstacles.
- The win-condition counter (`targetsRemaining`, renamed from `obstaclesRemaining`) now counts target
  characters as well as any legacy `isTarget: true` obstacle, so `level-01`/`level-02` keep working
  unchanged while new levels can set their structural obstacles' `isTarget` to `false` and let target
  characters carry the win condition instead.
- A new `level-04.json`: a target character sitting in the open (easy introduction) plus a second,
  armored one guarded behind a structural wall — proving a level can require popping specific characters
  rather than just clearing everything.

## Out of scope

- **Queen Aphid miniboss** (phase-gated: clear a guard structure first, then needs multiple hits once
  exposed). Flagged in this issue's own comment thread as new scope beyond a regular target character's
  single-hit-per-tier logic — belongs with the Chapter 1 finale level, not this story.
- Four-way differentiated behavior (locusts hopping/moving, snails retreating into their shell). The
  roadmap explicitly simplified this to a two-tier (`soft`/`armored`) model for MVP; per-character
  movement/behavior is a later-pass enhancement.
- Mixed character rosters beyond what `level-04` needs — new level *content* beyond proving the
  mechanism is a separate, ongoing concern (level design, not infrastructure).
- A fruit-vs-character effectiveness table distinct from the existing fruit-vs-material one. `armored`
  reuses the exact same multipliers already tuned for `stone` (see Decision log) rather than inventing a
  second table that would need its own balancing pass.

## Data shape

```ts
// src/levels/characters.ts
export type CharacterId = "aphid" | "locust" | "beetle" | "snail";
export type DefeatTier = "soft" | "armored";

export interface CharacterDef {
  id: CharacterId;
  tier: DefeatTier;
  textureKey: string;
  radius: number;
}

export const CHARACTERS: Record<CharacterId, CharacterDef> = {
  aphid:  { id: "aphid",  tier: "soft",    textureKey: "char-aphid",  radius: 20 },
  locust: { id: "locust", tier: "soft",    textureKey: "char-locust", radius: 22 },
  beetle: { id: "beetle", tier: "armored", textureKey: "char-beetle", radius: 26 },
  snail:  { id: "snail",  tier: "armored", textureKey: "char-snail",  radius: 24 },
};
```

```ts
// src/levels/types.ts
export interface TargetSpec {
  x: number;
  y: number;
  characterId: CharacterId;
}
```

A level JSON file may now have any combination of `obstacles`, `structures`, and `targets`, with at
least one present. `targets` entries need no `isTarget` field — a target character always counts toward
the win condition, unlike an `ObstacleSpec`, where `isTarget` stays an explicit per-entry choice (legacy
levels set it `true` on every crate; new levels can set it `false` once a `targets` array carries the
real objective).

## Functional requirements

- FR-1: A `CharacterId` roster of 4 Chapter-1 pests (aphid, locust, beetle, snail) exists, each with a
  `DefeatTier` (`soft` or `armored`) and its own circular texture, visually distinct from crate/plank
  obstacle textures and from fruit textures (no shared colors/silhouette with either).
- FR-2: Level JSON supports a `targets` array; `GameScene` spawns each as a circular Matter body that
  always counts toward the win condition, independent of any `isTarget` flag on structural obstacles.
- FR-3: `armored` characters require a hit at least as hard as `stone` currently requires (reusing its
  fruit-effectiveness multipliers); `soft` characters are destroyed by essentially any real hit.
- FR-4: `level-04` uses at least one target character as a level's actual objective, with at least one
  armored character positioned behind a structural obstacle that is itself *not* required for the win
  (`isTarget: false`).
- FR-5: `level-01`/`level-02` are unaffected — no `targets` array, win condition still driven by their
  existing `isTarget: true` crates, exactly as before.

## Non-functional requirements

- NFR-1: No behavior/visual regression to `level-01`/`level-02`.
- NFR-2: `level-04`'s obstacles/targets fit within `WORLD_WIDTH` (1280) without any piece starting
  outside the playfield.

## Acceptance criteria

- [x] A target character type exists, distinct in appearance and behavior from structural obstacles
      (own texture/silhouette with a simple face, own circular Matter body, own tier-based destroy
      threshold).
- [x] A level's win condition can require destroying the target character(s) specifically, separate from
      (or in addition to) clearing structural obstacles — demonstrated by `level-04`'s wall obstacle
      being destructible but not counted, while its 2 target characters are.
- [x] At least one level in the first chapter (`level-04`) uses a target character as its real
      objective.
- [x] `level-01`/`level-02` still load and play identically (verified: same win condition/obstacle
      count, `tsc`/build pass).
- [x] `tsc --noEmit` and `npm run build` both pass with no errors.

## Open questions

None.

## Decision log

**2026-12-31** — `armored`'s destroy threshold and fruit-effectiveness multipliers reuse `stone`'s
existing values verbatim (threshold 9; watermelon 0.75, others 0.2–0.45) rather than a new table,
because the roadmap's own framing ("beetles are armored, need a heavy fruit — like stone") describes
exactly the behavior `stone` already has, and a second hand-tuned table for the same behavior would be
duplicated balancing work with no gameplay difference. `soft` uses a low flat threshold (1) with no
per-fruit multiplier, matching "any hit destroys them" literally — every fruit's launch speed clears 1
easily, so no fruit is would-be too weak to pop a soft target.

**2026-12-31 (cont'd)** — Chose to generalize the existing `obstaclesRemaining` counter (renamed
`targetsRemaining`) to include target characters, rather than writing a second, parallel win-condition
code path. This keeps `level-01`/`level-02` working with zero changes to their JSON or to `GameScene`'s
win-check logic, instead of branching on "does this level use the new or old win-condition model."

**2026-12-31 (cont'd)** — Queen Aphid's phase-gated, multi-hit miniboss mechanic (flagged in this
issue's comments as needing scope beyond a regular target character) is deliberately deferred to
whatever task builds the Chapter 1 finale level, not built speculatively here — there's no finale level
yet to attach it to, and building the mechanic before there's content to exercise it risks guessing
wrong about what the finale level actually needs.
