> Epic: #1 · Story: #15

# Obstacle material variety & durability

## Scope

Replace the single uniform "crate" obstacle with distinct materials, each with its own durability and
at least one fruit-specific effectiveness relationship, expressed as data the level format can
reference by id (per Story #12's `LevelData.obstacles[].materialId`).

- A `MaterialDef` registry: id, destroy-speed threshold (how hard a hit must be to break it), and a
  placeholder texture that's visually distinct from the other materials.
- Chapter 1's three candidate materials from the roadmap: **wood**, **stone**, **terracotta**.
- A fruit-vs-material effectiveness multiplier, keyed by fruit type then material id, defaulting to
  `1.0` when not overridden — so a fruit can be meaningfully less (or more) effective against a specific
  material without every fruit needing an entry for every material.
- `ObstacleSpec.materialId` replaces `ObstacleSpec.textureKey` in the level data format; `GameScene`
  looks up both texture and durability from the material registry instead of the level file carrying a
  raw texture key.
- Existing levels (`level-01`, `level-02`) updated to use `materialId: "wood"`, reproducing today's
  exact behavior (same destroy-speed threshold as the current single global constant).

## Out of scope

- **Multi-hit / HP damage states** — decided against for this story (see Decision below); a material's
  durability is a single destroy-speed threshold, not hit points. Revisit only if a later story (e.g.
  #17's Queen Aphid miniboss) needs partial-damage states, and scope that there instead.
- **Structural variety** (fences, pots, walls, wheelbarrows — multi-piece arrangements) — Story #16.
  This story's obstacles stay single rectangular blocks; only their material changes.
- **Target-character entities** (aphids/beetles/etc. as distinct sprites/behavior) — Story #17.
  `isTarget` obstacles still just look like a material block, not a bug.
- **Fruit roster beyond watermelon** — Story #3. The effectiveness map is designed to extend to more
  fruit types later, but only `watermelon` has real data today.
- **New level content designed to showcase materials** — this story proves the mechanism works
  (`level-01`/`level-02` updated minimally, plus one small addition to demonstrate stone); a dedicated
  "real" Chapter 1 level lineup is for whenever #13 (chapter/level-select structure) and content-design
  passes happen.

## Data shape

```ts
// src/levels/materials.ts
export type MaterialId = "wood" | "stone" | "terracotta";

export interface MaterialDef {
  id: MaterialId;
  textureKey: string;
  destroySpeedThreshold: number;
}

// Fruit-specific multiplier applied to a hit's speed before comparing to the material's
// threshold. 1.0 (the default when a fruit has no override for a material) means no change;
// below 1.0 means that fruit is less effective against that material (needs a harder hit).
export type MaterialEffectiveness = Partial<Record<MaterialId, number>>;
```

```ts
// src/levels/types.ts (ObstacleSpec change)
export interface ObstacleSpec {
  x: number;
  y: number;
  materialId: MaterialId; // was textureKey
  isTarget: boolean;
}
```

Material registry (`src/levels/materials.ts`):

| Material     | `destroySpeedThreshold` | Flavor                                              |
|--------------|--------------------------|------------------------------------------------------|
| `wood`       | 6                         | Baseline — same value as today's single global constant |
| `terracotta` | 4                         | Fragile — breaks from a softer hit than wood         |
| `stone`      | 9                         | Tough — needs a harder hit than wood                 |

Fruit effectiveness (`src/levels/fruitEffectiveness.ts` or co-located in `types.ts`):

```ts
export const FRUIT_MATERIAL_EFFECTIVENESS: Record<FruitType, MaterialEffectiveness> = {
  watermelon: { stone: 0.75 }, // effective vs wood/terracotta (default 1.0); less effective vs stone
};
```

A hit destroys an obstacle when `collisionSpeed * effectiveness(fruitType, materialId) >
material.destroySpeedThreshold`. This directly matches the issue's own example ("a fruit that's
effective against wood but not stone") without needing a second fruit type to exist yet — watermelon's
relationship to stone is already different from its relationship to wood/terracotta.

**Why this isn't gated by what fruit is currently in flight:** `onCollisionStart` doesn't currently
track which fruit object caused a given collision beyond "the other body has fruit-shaped physics" — it
only inspects the obstacle's own data. This story adds a `setData("fruitType", ...)` tag to the fruit
image at spawn time (mirroring the existing `isTarget` tag pattern) so the collision handler can look up
both sides' data and compute effectiveness. This is a small, low-risk addition to `spawnFruit()` and
`onCollisionStart()`, not a new subsystem.

## Functional requirements

- FR-1: The system shall define a `MaterialDef` registry with at least 3 materials (wood, stone,
  terracotta), each with its own `destroySpeedThreshold`.
- FR-2: `ObstacleSpec` shall reference a material by `materialId` instead of a raw `textureKey`;
  `GameScene` shall resolve the obstacle's texture and destroy-speed threshold from the material
  registry.
- FR-3: The system shall define a per-fruit-type material-effectiveness multiplier (default `1.0`),
  applied to a collision's speed before comparing against the material's threshold.
- FR-4: Watermelon's effectiveness against stone shall be set below `1.0`, making stone obstacles
  meaningfully harder (but not impossible) to destroy with watermelon than wood/terracotta.
- FR-5: Each material shall have a placeholder texture visually distinguishable from the others (color
  and/or pattern), generated the same way as the existing "crate" texture.
- FR-6: `level-01`/`level-02` shall be updated to use `materialId: "wood"` on their existing obstacles,
  reproducing current behavior exactly (same effective destroy threshold as today's single global
  constant).
- FR-7: Level data shall continue to validate at load time (`validateLevelData`); an obstacle with an
  unknown `materialId` shall throw a clear error.

## Non-functional requirements

- NFR-1: No behavior/physics regression for existing wood-material obstacles — same destroy-speed
  threshold as today's `OBSTACLE_DESTROY_SPEED` constant (which this story removes in favor of the
  material registry).
- NFR-2: No gameplay dead-end — watermelon must still be able to destroy a stone obstacle with a strong
  enough shot, so no level becomes unbeatable with only the current fruit roster.

## Acceptance criteria

- [x] At least 3 distinct materials exist (wood, stone, terracotta), each with its own
      durability/destroy-speed threshold (wood=6, terracotta=4, stone=9 — verified via logged
      per-collision speed/threshold comparisons during Playwright testing).
- [x] Watermelon vs. stone is measurably less effective than watermelon vs. wood/terracotta (requires a
      harder hit to destroy), demonstrating a real fruit-vs-material relationship (verified: the same
      23.7-speed hit computed effective speed 23.7 against wood's threshold 6 (destroyed) vs. an
      effectiveness-scaled 17.8 against stone's threshold 9 (also destroyed, but only because the hit was
      strong — a weaker hit in the same test left stone and the other materials all unbroken)).
- [x] Each material has a visually distinct placeholder texture (wood/terracotta/stone each generated
      with a different base color and surface pattern in `textures.ts`).
- [x] Obstacle material is expressed as level data (`materialId`) rather than hardcoded in `GameScene`.
- [x] `level-01`/`level-02` behave identically to before this story (same effective destroy threshold;
      `level-01`'s three wood obstacles reproduce the prior single-material behavior exactly).
- [x] A stone obstacle is destructible by watermelon with a strong enough shot, verified via scripted
      Playwright test (not just assumed from the threshold math) — a near-max-power shot destroyed the
      stone obstacle alongside two wood obstacles in the same test level.
- [x] `tsc --noEmit` and `npm run build` pass with no errors.

## Open questions

None — durability model was confirmed with Tyler as single-hit/per-material-threshold (not multi-hit
HP) before writing this spec; see Decision log entry below.

## Decision log

**2026-12-31** — Asked Tyler to confirm the durability model before implementing: single-hit
per-material speed threshold (simpler, matches the issue's own "destroy-speed threshold" wording) vs. a
multi-hit HP system (richer, but new complexity not required by this story's acceptance criteria).
Tyler chose the single-hit threshold model. Multi-hit/partial-damage states are deferred to whichever
later story actually needs them (e.g. Queen Aphid's miniboss finale, Story #17), scoped there instead of
baked into material durability generically.
