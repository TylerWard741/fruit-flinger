> Epic: #33 · Story: #41

# Chapter 2 level content (Market / Tropical)

## Scope

Pure content authoring — every system this needs already exists (chapter nav/gating #34, obstacle
materials #35, fruit roster #36, target characters #37, the Mold King miniboss mechanic #38, structural
variety #39, Spike Pierce/Bounce Boost #40). This story just writes the level JSON files and registers
them.

6 levels (`level-11` through `level-16`), continuing the existing id scheme, registered under
`chapter-2` in `chapters.ts`. 6 chosen (the low end of the issue's 6-10 range): Chapter 1 took 10 levels
to introduce 4 characters, 3 materials, and a boss across a simpler axis set (no hanging/shelf
structures, no 2-phase abilities); Chapter 2 reuses Chapter 1's materials/structures wholesale and adds
a smaller delta (2 new characters, 2 new structure types, 2 new fruit with genuinely new ability
*shapes* to showcase) — 6 levels is enough to introduce each new element once with room to recombine it,
without padding the chapter with levels that repeat an already-demonstrated combination just to hit a
round number.

## Out of scope

- Any change to Chapter 1's levels or to any system's mechanics — this story only authors and registers
  new level data.
- A 7th+ level — can always be added later without restructuring anything (`chapters.ts`'s `levelIds`
  is just an ordered array).

## Data shape / decisions

**Roster gate cleanup rides along with this story, since it was explicitly called out as deferred until
real Chapter 2 levels exist.** `roster.ts`'s `FRUIT_UNLOCK_GATE` currently bunches banana/pineapple/
coconut/kiwi all on `"level-10"` (Chapter 1's finale), a documented stand-in "to revisit once Story #41
lands real Chapter 2 level ids." Re-gated to unlock progressively across the new levels, spread the same
way Chapter 1 spread watermelon/orange/blueberry: banana at `level-11` (first real Chapter 2 level),
pineapple at `level-12`, coconut at `level-14`, kiwi at `level-15` — each gated on the level that first
*uses* it in its own `fruitSequence`, so a fruit reads as unlocked right when the player first needed it,
not arbitrarily later.

**Level-by-level design**, varying across the issue's 4 named axes (target placement/protection,
material mix, structural arrangement, enemy composition):

- **`level-11`** — introduces Chapter 2: `fruitfly` (soft tier, Chapter 2's aphid/locust equivalent) and
  `basket` material (the "market stall" reskin of wood's durability, Story #39's niche) in a simple
  `pyramid` + loose obstacles layout. First level to use Banana (Bounce Boost) — an easy, low-pressure
  level to try the new ability without other pressure.
- **`level-12`** — introduces `hangingBasket` (the one arrangement with genuinely different physics, a
  pendulum swing) and a `glass`/`terracotta` mix (the chapter's fragile end). First level to use
  Pineapple (Spike Pierce) — hanging baskets are a natural fit to showcase sticking into something that
  swings rather than sitting still.
- **`level-13`** — introduces `mold` (armored tier, Chapter 2's beetle/snail equivalent) behind a
  `shelf` run (Story #39's 3-leg/2-span arrangement) and `stone`, raising the material/enemy toughness
  together for the first time this chapter.
- **`level-14`** — combines everything introduced so far (fruitfly + mold, basket + glass + stone,
  `bridge` + `seesaw`) with a denser, multi-structure layout — the chapter's "midpoint gauntlet," mirroring
  Chapter 1's own pacing (a mid-chapter density spike before the late-chapter introductions). First level
  to use Coconut.
- **`level-15`** — the chapter's hardest non-finale level: every structure type and both characters in
  one layout, `metal` introduced for the first time this chapter (the toughest material, reserved for
  here rather than earlier, mirroring how Chapter 1 saved its toughest combinations for its own
  penultimate level). First level to use Kiwi.
- **`level-16`** — **the Mold King finale**, mirroring `level-10`'s own finale shape exactly (guard
  crates gating an exposed, `isBoss`/`hitsToDefeat:3` target) but using `moldKing` (armored tier) behind
  `metal` guards instead of `queenAphid` (soft tier) behind `stone` guards — genuinely tougher, since
  both the guards and the boss itself demand harder hits, not just a reskin of the same fight.

## Technical approach

- 6 new `src/levels/level-11.json` .. `level-16.json` files, each validated structurally against
  `validateLevelData` (already runtime-enforced by `levels/index.ts` on load — an invalid file throws
  immediately).
- `src/levels/index.ts`: import and register the 6 new raw JSON files, same pattern as `level-01`..
  `level-10`.
- `src/levels/chapters.ts`: `chapter-2`'s `levelIds` populated with `["level-11", ..., "level-16"]`.
- `src/roster.ts`: `FRUIT_UNLOCK_GATE` updated per the Data shape section above.

## Functional requirements

- FR-1: Chapter 2 has 6 levels registered in `chapters.ts`, each loadable via the existing level format
  (passes `validateLevelData`, no runtime errors on load).
- FR-2: Levels vary meaningfully across target placement/protection, material mix, structural
  arrangement, and enemy composition — not just raw difficulty (see level-by-level design above).
- FR-3: The chapter's last level (`level-16`) is the Mold King's finale fight (`isBoss`, `hitsToDefeat:3`,
  guarded by `isGuard` obstacles, matching `level-10`'s proven pattern).
- FR-4: Fruit unlock gating reflects real Chapter 2 levels instead of bunching all 4 new fruit on
  `level-10`.

## Non-functional requirements

- NFR-1: `tsc --noEmit` and `npm run build` both pass.
- NFR-2: Every new level loads without throwing (validated in-browser, not just by reading the JSON).
- NFR-3: No regression to Chapter 1's levels or to chapter/level unlock-gating behavior.

## Acceptance criteria

- [x] Chapter 2 has 6 levels registered in `chapters.ts`, each loadable via the existing level format.
      Verified via Playwright: all 6 (`level-11`..`level-16`) load without throwing, each reporting a
      sane `targetsRemaining`/`fruitSequence` count; `chapters.ts`'s `chapter-2` entry carries the exact
      6 ids in order.
- [x] Levels vary meaningfully across the 4 differentiation axes, not just raw difficulty — see the
      level-by-level design above (each level introduces or recombines a distinct character, material,
      structure, or ability in a different configuration). Screenshots of `level-14`/`level-15`/`level-16`
      confirm the structures render distinctly and without overlap.
- [x] The chapter's last level is The Mold King's finale fight. Verified `level-16` has exactly 2
      `isGuard` obstacles (`guardRemaining: 2`) gating an `isBoss` `moldKing` target, mirroring
      `level-10`'s already-verified Queen Aphid pattern. Screenshot confirms the crowned Mold King
      sprite renders correctly behind its guard stack.
      `tsc --noEmit` and `npm run build` both pass. No console errors in any test.

## Open questions

None.

## Decision log

**2027-01-04** — 6 levels, not 10: Chapter 2 reuses Chapter 1's entire materials/structures system and
adds a smaller delta (2 characters, 2 structures, 2 fruit-with-new-ability-shapes) than Chapter 1 had to
introduce from scratch — 6 is enough to showcase every new element at least once with room to recombine,
without padding to a round number.

**2027-01-04 (cont'd)** — Re-gated banana/pineapple/coconut/kiwi off the `level-10` stand-in onto the
real Chapter 2 levels that first use each, exactly as the roster.ts comment flagged this story should do.
Chose "first level that uses it in fruitSequence" as the gating rule, mirroring Chapter 1's own pattern
(watermelon/orange/blueberry each gate on the level that introduces them), rather than spreading them out
arbitrarily.
