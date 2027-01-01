> Epic: #1 · Story: #12

# Data-driven level & chapter definitions

## Scope

Replace the current hardcoded single level (`GameScene.buildObstacles()` + fixed `FRUIT_COUNT`) with a
data-driven level format, so a level becomes a plain data object the scene loads generically instead of
bespoke code. This is foundational infrastructure — the fruit-roster, obstacle-variety, target-character,
and progression stories (#3, #14–#18) all need a level format to attach their own data to.

- A `LevelData` shape (TypeScript types) covering: obstacle placements (position + texture key),
  which obstacles count toward the win condition, and the fruit sequence available that level.
- `GameScene` loads a `LevelData` by id (passed via scene init data, defaulting to the first level) and
  builds obstacles / fruit queue from it generically — no per-level code branches.
- The existing single level re-expressed as `level-01` in the new format, with **zero gameplay
  regression**: same 3-crate pyramid layout, same 3-watermelon fruit count, same win condition.
- A second level (`level-02`), with a different obstacle layout, added as proof the format generalizes
  — demonstrated by loading it via scene data, with no `GameScene` code changes required.

## Out of scope

- **Materials/durability variety** (wood vs. stone vs. terracotta, different HP per material) — Story
  #15. `level-01`/`level-02` obstacles all use the existing single "crate" material/HP model.
- **Structural variety** (fences, pots, walls, wheelbarrows) — Story #16. Obstacles stay simple
  rectangular crates for this story.
- **Distinct target-character entities** (aphids/beetles/locusts/snails as their own sprites/behavior,
  the soft/armored two-tier model) — Story #17. This story's schema marks *which* obstacles count toward
  the win condition (`isTarget`), but doesn't give targets separate art or behavior from obstacles yet.
- **Chapter grouping / level-select UI** — Story #13. This story is about one level's data shape and
  loading it; sequencing levels into a chapter and letting the player pick one is separate.
- **Fruit-efficiency star rating** — Story #18. The fruit sequence is data-driven now (prerequisite for
  #18), but computing/displaying stars is not part of this story.
- **Physical fruit variety beyond watermelon** — Story #3. `FruitType` is typed to allow more values
  later; only `"watermelon"` is implemented/used today.

## Data shape

```ts
// src/levels/types.ts
export type FruitType = "watermelon";

export interface ObstacleSpec {
  x: number;
  y: number;
  textureKey: string; // "crate" today; Story #15/#16 will add material/shape variety
  isTarget: boolean;  // true if destroying it counts toward the win condition
}

export interface LevelData {
  id: string;
  obstacles: ObstacleSpec[];
  fruitSequence: FruitType[];
}
```

Each level is its own **JSON** data file (`src/levels/level-01.json`, `level-02.json`), not a TypeScript
module. Chosen over TS modules specifically to keep the door open for fetching level data from a server
at runtime later (shipping new levels/chapters without an app-store resubmission) without a format
migration — a real need for a game planning many chapters over time, and one TS modules can't support
since they're compiled into the build. The cost is a small runtime validator (`validateLevelData` in
`src/levels/types.ts`) instead of relying on the TypeScript compiler to catch malformed level data;
`src/levels/index.ts` is a small registry that imports each JSON file, validates it once at module load,
and exposes `getLevel(id)` for `GameScene` to look up by id.

`GameScene` takes an optional `levelId` in its Phaser scene init data (`this.scene.start("game", {
levelId: "level-02" })`), defaulting to `level-01` when not provided.

## Functional requirements

- FR-1: The system shall define a `LevelData` TypeScript type covering obstacle placement, obstacle
  texture, target-eligibility per obstacle, and the level's fruit sequence.
- FR-2: `GameScene` shall build its obstacles and fruit queue entirely from the `LevelData` looked up for
  the scene's `levelId` init param, with no level-specific code branches.
- FR-2a: Level data shall be validated at load time (`validateLevelData`); a malformed level shall throw
  a clear error rather than failing silently or crashing deeper in `GameScene`.
- FR-3: `level-01`'s data shall reproduce the current hardcoded layout exactly (3 crates in the existing
  pyramid positions, all targets, 3 watermelons).
- FR-4: A `level-02` data file with a different obstacle layout shall be loadable by passing its id in
  scene init data, requiring no `GameScene` code change.
- FR-5: Fruit spawn order shall follow the level's `fruitSequence` array (currently always
  `["watermelon", "watermelon", "watermelon"]` for both levels, since no other fruit type is implemented
  yet) instead of a flat `FRUIT_COUNT` constant.

## Non-functional requirements

- NFR-1: No behavior or physics-tuning regression versus the current single level — same obstacle
  positions, same fruit count/type, same destroy-speed threshold.

## Acceptance criteria

- [x] `level-01` played start-to-finish behaves identically to the current hardcoded level (same crate
      positions, same fruit count, same win/lose banners — verified via scripted Playwright shots: a hit
      destroyed 2 of 3 crates, fruit count ran 3→2→1→0, "Out of fruit" banner fired correctly with one
      crate still standing).
- [x] `level-02` (different crate layout) loads and plays correctly via scene init data, with no
      `GameScene` code changes beyond the generic loader added for FR-2 (verified: correct 4-crate/
      4-fruit initial state after loading via `scene.restart({ levelId: "level-02" })`).
- [x] `tsc --noEmit` and `npm run build` pass with no errors.
- [x] No console errors during a full play-through of either level (drag → launch → destroy → win/retry).

## Open questions

- None — this story's scope is narrow by design (data shape + generic loading only); the deferred
  concerns above (materials, structures, target characters, chapters, stars, more fruit) each have their
  own story already filed.
