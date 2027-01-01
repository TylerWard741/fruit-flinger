> Epic: #1 · Story: #18

# Progression & unlocks (stars, chapter/fruit gating)

## Scope

One system ("stars earned" per level), three visible effects, per the roadmap's Progression & unlocks
section and this issue's framing (kept as a single story since all three share the same data):

- A level awards **1-3 stars** on completion, based on **fruit efficiency** — fewer fruit used to clear
  all targets, more stars — per the roadmap's Level design & pacing section.
- The level-select screen shows stars earned per level (replacing the current plain "Done" label).
- Level unlocking is explicitly reframed as a **star/completion threshold** (≥1 star unlocks the next
  level) rather than a bare "completed" flag, so the unlock chain and the star data are visibly the same
  system, not two parallel trackers.
- A **fruit roster display** on the level-select screen, with at least one fruit (in practice: Watermelon,
  Orange, Blueberry) starting locked and unlocking via progression through the chapter, per the roadmap's
  stated Chapter 1 unlock order.

## Out of scope

- **Chapter-to-chapter gating.** The issue's AC says "a chapter's later levels **or** the next chapter"
  — only one chapter exists, so this story satisfies it via within-chapter level gating (already the
  case since Story #13) rather than inventing a second chapter to gate into. See Decision log.
- **Gating what fruit a level's own `fruitSequence` may use.** The roadmap is explicit that fruit
  allotment is a *fixed, designer-controlled sequence per level*, never a player-chosen loadout — so
  "locked" fruit is never something a level could accidentally ask the player to throw. The roster
  display is a collection/progress indicator, not a gameplay-blocking mechanic inside any single level.
  See Decision log for why this matters given `level-01`/`level-02`'s existing content.
- **Hand-tuned star thresholds for the 10 existing levels.** A level may define its own
  `starThresholds`; none of the current 10 do, so all fall back to a documented default formula. See
  Decision log.
- **Retroactively changing `level-01`/`level-02`'s `fruitSequence`** to match the roadmap's literal
  starter-fruit-only pacing. Not this story's job — see Decision log.

## Data shape

```ts
// src/levels/types.ts — LevelData/RawLevelData gain an optional field
starThresholds?: [threeStarMaxFruit: number, twoStarMaxFruit: number];
```

```ts
// src/levels/stars.ts (new)
export function computeStars(level: LevelData, fruitsUsed: number): number; // 1-3
export function formatStars(stars: number): string; // e.g. "★★☆"
```

```ts
// src/progress.ts — storage reshaped from a completed-level Set to a per-level star record
export function getLevelStars(levelId: string): number; // 0 if never completed
export function isLevelCompleted(levelId: string): boolean; // getLevelStars(id) > 0
export function recordLevelResult(levelId: string, stars: number): void; // keeps the best-ever result
export function isLevelUnlocked(levelIds: readonly string[], levelId: string): boolean; // unchanged signature
```

```ts
// src/roster.ts (new)
export function isFruitUnlocked(fruit: FruitType): boolean;
export function getRosterOrder(): FruitType[];
```

## Functional requirements

- FR-1: On clearing all of a level's targets, `GameScene` computes stars from `fruitIndex` (the count of
  fruit spawned so far, which equals fruit actually used/committed — including the one currently in
  flight that just landed the winning hit) against that level's thresholds, records the **best-ever**
  result for that level (a replay with fewer stars must never erase a better earlier run), and shows the
  star count in the win banner (e.g. "Level complete! ★★☆").
- FR-2: Star thresholds come from the level's own `starThresholds` when present, else a default formula:
  3★ if `fruitsUsed <= allotment - 2`, 2★ if `<= allotment - 1`, 1★ for any clear (allotment = the
  level's `fruitSequence.length`), floored at 1 fruit so a very short allotment never asks for a
  negative/zero count.
- FR-3: Each level-select tile shows `★★☆`-style stars for a completed level instead of the current
  plain "Done" text (stars already imply completion, so "Done" becomes redundant).
- FR-4: A fruit-roster row renders below the level grid: one icon per fruit in roster order, the real
  fruit texture if `isFruitUnlocked` is true, a flat gray circle (matching the grid's existing "locked"
  tile color) otherwise.
- FR-5: `isFruitUnlocked(fruit)` checks a fixed per-fruit unlock gate (`null` = unlocked from the start,
  or a `levelId` that must be completed) — Lemon and Strawberry are `null`; Watermelon gates on
  `level-02`, Orange on `level-05`, Blueberry on `level-07`, matching the roadmap's stated Chapter 1
  pacing (starters from level 1, Watermelon at level 2, Orange at the chapter's midpoint, Blueberry a
  level or two after).
- FR-6: `isLevelUnlocked` keeps its existing behavior (level *N* unlocked once level *N-1* has ≥1 star)
  — unchanged from Story #13, just now phrased in terms of the same star data instead of a separate
  completed-levels set.

## Non-functional requirements

- NFR-1: `localStorage` being unavailable still degrades to "nothing persists this session," not a
  crash — same wrapping discipline as Story #13's `progress.ts`.
- NFR-2: No regression to in-level gameplay, existing level content, or the level-select lock/unlock
  chain's actual behavior for players who already have stored completions (old `fruit-flinger.completedLevels`
  data is simply superseded by the new `fruit-flinger.levelStars` key — see Decision log on why no
  migration is written).

## Acceptance criteria

- [x] Completing a level awards 1-3 stars based on fruit efficiency (fruits used vs. that level's
      thresholds) — verified via Playwright: forcing a win on `level-01` (3-fruit allotment) with
      `fruitIndex` set to 1/2/3 produced 3★/2★/1★ respectively, shown in the win banner.
- [x] Level-select screen displays stars earned per level — verified via screenshot (`★★★`/`★★☆` tiles).
- [x] Level unlocking is gated on a star/completion threshold (≥1 star on the previous level) —
      unchanged mechanism from Story #13, now phrased in terms of `isLevelCompleted` derived from stars
      rather than a separate boolean set; level-02's tile unlocked correctly once level-01 earned stars.
- [x] At least one fruit in the roster starts locked and unlocks via progression; the level-select
      screen shows a roster row reflecting locked/unlocked state — verified via screenshot: Watermelon
      starts as a locked gray circle, switches to its real texture once `level-02` is marked completed.
- [x] `tsc --noEmit` and `npm run build` both pass with no errors.

## Open questions

None.

## Decision log

**2026-12-31** — Chapter-to-chapter gating is out of scope because there is only one chapter. The
issue's AC is written as "a chapter's later levels **or** the next chapter," and within-chapter level
gating (level *N* needs level *N-1* completed) already existed since Story #13 — this story keeps that
mechanism but re-derives it from the same star data the other two effects use, rather than inventing a
second chapter purely to have something to gate into.

**2026-12-31 (cont'd)** — Fruit-roster gating is implemented as a **collection/progress display only**,
never a constraint on what a level's `fruitSequence` contains. The roadmap is explicit that fruit
allotment is a fixed, designer-controlled sequence per level, not something the player picks from their
unlocked roster — so there is no mechanism by which a "locked" fruit could ever be forced into the
player's hands mid-level, and nothing to reconcile there. This matters concretely because `level-01` and
`level-02` (built in Story #3/#16, before the roster-pacing decision existed) use Watermelon exclusively,
which would contradict a gameplay-blocking roster gate — but doesn't contradict a *display-only* one,
since the display just reflects "you've now unlocked Watermelon for your collection," independent of
what any specific level's data happens to hand the player. Retuning `level-01`/`level-02`'s fruit
sequences to match the roadmap's literal starter-only pacing remains a separate, lower-risk follow-up if
wanted — not bundled into this story, same reasoning as Story #13's decision not to touch already-shipped
levels.

**2026-12-31 (cont'd)** — Star thresholds use a documented default formula rather than hand-tuned
per-level values, for all 10 existing levels. Hand-tuning a meaningful 3-star/2-star cutoff per level
really needs actual playtesting data (how many fruit a level realistically takes to clear well) that
doesn't exist yet for this project — inventing precise-looking numbers without that basis would be less
honest than a simple, stated formula. The `starThresholds` field exists on level data specifically so a
future level (or a revisit of an existing one, once real play data exists) can override the default with
a deliberately tuned curve.

**2026-12-31 (cont'd)** — No migration from the old `fruit-flinger.completedLevels` `localStorage` key to
the new `fruit-flinger.levelStars` key. This project has no live users yet (personal project, pre-release)
so there is no real save data to preserve — the old key is simply abandoned; a player who had completed
levels under the old scheme just sees them as not-yet-completed again, which only affects dev/test state,
not a real player's progress.

**2026-12-31 (cont'd)** — `fruitIndex` (incremented the instant a fruit is spawned/committed to the sling)
is used as "fruits used" rather than tracking actual throws. These are the same number in every real
sequence: a fruit is only spawned once the previous one has fully resolved (see `GameScene.update()`'s
spawn-gating), so by the time the level is won, every spawned fruit has already been thrown (or is the
one currently in flight delivering the winning hit) — there's no way to spawn a fruit without eventually
throwing it.
