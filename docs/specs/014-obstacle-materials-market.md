> Epic: #33 · Story: #35

# Obstacle materials: glass, market-metal, woven baskets

## Scope

Add the 3 obstacle materials `docs/design/roadmap.md` reserves for the Market/Tropical chapter,
extending Story #15's existing material/durability/effectiveness system
(`src/levels/materials.ts`, `getEffectiveness`) rather than replacing it.

## Out of scope

- The new fruit (Banana/Pineapple/Coconut/Kiwi) these materials will eventually be tuned against in
  real Chapter 2 levels — that's Story #36/#41. This story tunes the 3 new materials' effectiveness
  against the existing 5 Chapter 1 fruits only; Story #36/#41 can extend the table further once the
  new fruit exist.
- Any new structural arrangement using these materials (stacked crates, stall shelving, hanging
  baskets) — that's Story #39.
- Chapter 2 level content itself — Story #41.

## Data shape / decisions

**Durability tiers** (`destroySpeedThreshold`, same unit as Story #15's existing wood=6/terracotta=4/
stone=9):
- **Glass — 2.** Explicitly the weakest material yet ("fragile, shatters" — roadmap). Deliberately
  below terracotta (4), Chapter 1's previous weakest, since the roadmap singles it out as fragile even
  relative to clay pots.
- **Market-metal — 13.** Explicitly a new top-tier, tougher than Chapter 1's stone (9).
- **Basket — 6, same as wood.** The roadmap frames baskets as reusing wood's general durability niche
  ("softer tumble-collapse, less 'crack' than wood") — the distinguishing trait isn't a different
  *threshold*, it's a different *physics feel* (see below), so it keeps wood's number rather than
  inventing an arbitrary new one.

**Per-material physics feel (new capability, not previously needed):** `buildObstacles()` in
`GameScene.ts` currently hardcodes `friction: 0.6, restitution: 0.05` identically for every material —
there was never a reason to vary it with only 3 materials that all read as "solid block." Basket's
"softer tumble-collapse" description needs a real physics difference (lower friction so pieces slide/
tumble rather than sticking, slightly higher restitution so a knocked basket bounces/settles instead of
just stopping dead), so `MaterialDef` gains optional `friction`/`restitution` fields (undefined =
today's existing hardcoded default, so wood/terracotta/stone are unaffected). Glass and market-metal
keep the default feel — the roadmap describes them as differing in *durability*, not bounce physics.

**Fruit-type effectiveness** (extends `FRUIT_MATERIAL_EFFECTIVENESS`, same multiplier model as Story
#15 — below 1.0 means that fruit needs a harder hit):
- Glass: no entries added (defaults to 1.0 for every fruit) — at a threshold of 2, every existing
  fruit's typical launch speed clears it regardless of weight, matching "shatters easily" for
  everything, not just heavy fruit.
- Market-metal: mirrors stone's relative pattern, scaled down slightly further since it's tougher:
  watermelon 0.65, lemon 0.15, strawberry 0.18, orange 0.35, blueberry 0.12.
- Basket: identical to wood's row verbatim (same niche, same numbers) — lemon 0.35, strawberry 0.4,
  orange 0.65, blueberry 0.3, watermelon unlisted (defaults to 1.0, same as wood).

## Technical approach

- `src/levels/materials.ts`: `MaterialId` becomes `"wood" | "stone" | "terracotta" | "glass" | "metal"
  | "basket"`; `MaterialDef` gains optional `friction?: number` and `restitution?: number`; `MATERIALS`
  and `FRUIT_MATERIAL_EFFECTIVENESS` extended per the Data shape section; `VALID_MATERIAL_IDS` extended
  (this is what `levels/types.ts`'s runtime JSON validation already keys off, so no change needed
  there).
- `src/scenes/GameScene.ts`'s `buildObstacles()`: reads `friction`/`restitution` from the material's
  own `MaterialDef` (falling back to the existing 0.6/0.05 defaults) instead of the hardcoded literals.
- `src/art.ts`: `ART_KEYS`/`loadArt`/`materialShapeArtKey` extended for the 3 new materials' crate/
  plank textures (6 new keys); `MATERIAL_SHARD_COLOR` extended with a tint per new material (for
  Story #4's destroy shard burst).
- `scripts/generate-art.py`: `MATERIAL_STYLES` extended with `glass`/`metal`/`basket` entries —
  **glass**: pale translucent blue-white gradient (real alpha transparency, not just a light color) +
  a diagonal glossy highlight streak, evoking a jar; **metal**: gunmetal-gray gradient + rivet dots +
  a sheen streak; **basket**: tan/wheat gradient + an actual over-under weave line pattern (distinct
  motif shape from wood's grain lines, terracotta's grout lines, or stone's cracks).

## Functional requirements

- FR-1: Glass, market-metal, and basket obstacle types exist, each loadable in level data via the
  existing `ObstacleSpec`/`StructureSpec` format with no schema change.
- FR-2: Each has its own crate and plank texture, distinct from the other 5 materials.
- FR-3: Glass breaks at a lower hit speed than every existing material; market-metal requires a higher
  hit speed than every existing material, including stone.
- FR-4: A basket obstacle's Matter body uses different friction/restitution than wood/terracotta/
  stone/glass/metal (all of which keep today's shared default).
- FR-5: Fruit-type effectiveness against all 3 new materials follows the Data shape section's table.

## Non-functional requirements

- NFR-1: No change to wood/terracotta/stone's existing behavior (threshold, effectiveness, or physics
  feel) — purely additive.
- NFR-2: `tsc --noEmit` and `npm run build` both pass with no errors.

## Acceptance criteria

- [x] Glass, market-metal, and woven-basket obstacle types exist with distinct durability thresholds —
      verified in-browser: glass=2 (below terracotta's 4), metal=13 (above stone's 9), basket=6 (equal
      to wood, by design).
- [x] Each has real illustrated art (per Story #4's established SVG pipeline), not a placeholder shape —
      verified visually via screenshot: translucent glass jar look, gunmetal sheen+rivets, basket weave
      pattern, all visually distinct from each other and from the 3 Chapter 1 materials.
- [x] Fruit-type effectiveness is tuned per material, consistent with the existing wood/terracotta/
      stone model — verified in-browser via `getEffectiveness()` for representative fruits (watermelon/
      metal=0.65, blueberry/metal=0.12, orange/basket=0.65 matching wood's row, glass defaulting to 1.0
      for all fruits).

## Open questions

None.

## Decision log

**2027-01-02** — Gave `MaterialDef` optional `friction`/`restitution` fields rather than leaving every
material on the identical hardcoded physics the codebase used when there were only 3, visually-similar-
feeling materials. The issue explicitly flagged basket's "softer tumble-collapse, less 'crack' than
wood" as "likely a distinct restitution/friction feel... decision for this story" — without a real
physics difference, basket would only differ from wood in name and destroy-shard tint, which wouldn't
actually deliver what the roadmap describes.

**2027-01-02 (cont'd)** — Glass gets no fruit-specific effectiveness entries (defaults to 1.0
everywhere) rather than a tuned-down table like market-metal's. At a destroy threshold of 2 — already
far below every other material — every existing fruit's typical launch speed clears it regardless of
weight; adding per-fruit multipliers here would be tuning a distinction that doesn't exist in practice
(nothing struggles to break glass), not a real design choice.

**2027-01-02 (cont'd) — pre-existing bug found and fixed:** While verifying basket's new friction/
restitution fields actually reached the live Matter body, discovered that `buildObstacles()`'s
`img.setRectangle(shape.width, shape.height)` call (added in Story #4 to fix the oversampled-texture
hitbox-size bug) replaces the Matter body entirely, which silently resets `friction`/`restitution` to
Matter's own library defaults (0.1 / 0) rather than preserving the values passed to
`matter.add.image(...)`'s constructor options. This has affected every obstacle material — wood,
terracotta, and stone included — since Story #4 merged, undetected because that story's own
verification checked hitbox size and visuals, not the exact friction/restitution numbers. Fixed by
calling `img.setFriction(...)`/`img.setBounce(...)` (Phaser's Matter-body setters, which apply to
whatever body currently exists) immediately after `setRectangle`, rather than relying on the
constructor options to survive it. Re-verified in-browser that an existing level-01 wood obstacle now
reads back the intended 0.6/0.05 instead of Matter's 0.1/0 defaults, alongside the 3 new materials.
