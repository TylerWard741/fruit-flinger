> Epic: #1 · Story: #13

# Chapter structure & level-select flow

## Scope

Groups levels into a chapter and gives the player a level-select screen to choose among the levels
unlocked within it, instead of the game always loading a single fixed level.

- A `ChapterDef` data structure: an ordered list of level ids plus a title, per the roadmap's Chapter 1
  ("The Garden / Orchard").
- A new `LevelSelectScene`, the game's actual entry point (replacing `GameScene` as the first scene in
  `main.ts`'s scene list), showing the current chapter's levels as tiles distinguishing **locked**
  (previous level not yet completed), **unlocked** (playable, not yet completed), and **completed**.
- A minimal, dedicated completion-tracking module (`src/progress.ts`) backed by `localStorage`, since
  "unlocked"/"completed" need to mean something that survives a reload, not just an in-memory flag.
  Sequential unlock rule: level 1 is always unlocked; level *N* unlocks once level *N-1* is completed.
- `GameScene` gains a `chapterId` (so it knows where to return to) and distinguishes a **win** banner
  ("Tap to continue" → back to level select, marking the level completed) from a **loss** banner
  ("Tap to retry" → restarts the same level), where previously every banner dismissal just restarted the
  current level unconditionally.

## Out of scope

- **Filling the chapter out to the full planned 6–10 levels.** The issue's own acceptance criteria asks
  for this, but the roadmap's own Level design & pacing section is explicit that level count "stays
  flexible within 6–10... build the data-driven level format first, then add levels until Chapter 1
  feels complete" — i.e. level *authoring* is ongoing content work, not a one-shot infrastructure
  deliverable. This story ships the chapter/select *mechanism*, proven with the 4 levels that already
  exist (`level-01`–`level-04`). Growing the chapter to 6–10 levels is follow-up content work, not
  blocked on anything built here — see Decision log.
- **Star ratings.** Tracked as completed/not-completed only (a boolean), not 1–3 stars — that's Story
  #18's job, which needs this story's chapter/level-select plumbing to exist first. This story's
  `progress.ts` is written so #18 can extend it (e.g. store a star count per level) rather than replace
  it.
- **Fruit-roster unlock gating** (mentioned in this issue's own comments) — also Story #18's scope. This
  story's level-select only gates *levels*, not which fruits are available within a level.
- **Chapter-select** (choosing between multiple chapters) — only one chapter exists right now; the data
  structure supports more (`CHAPTERS` is an array), but there's nothing to select between yet.
- **Mid-level pause/back-to-select.** Returning to level select happens only after winning a level; there's
  no in-level "quit early" control. Not asked for by the acceptance criteria.

## Data shape

```ts
// src/levels/chapters.ts
export interface ChapterDef {
  id: string;
  title: string;
  levelIds: string[];
}
export const CHAPTERS: ChapterDef[] = [
  { id: "chapter-1", title: "The Garden / Orchard", levelIds: ["level-01", "level-02", "level-03", "level-04"] },
];
```

```ts
// src/progress.ts
export function isLevelCompleted(levelId: string): boolean;
export function markLevelCompleted(levelId: string): void;
export function isLevelUnlocked(levelIds: readonly string[], levelId: string): boolean;
```

`GameScene.init()` now accepts `{ levelId?: string; chapterId?: string }` (both optional, defaulting to
the first level of the default chapter — preserves the old "just load a level directly" behavior for
quick debugging/testing).

## Functional requirements

- FR-1: `LevelSelectScene` is the first scene Phaser starts; it reads `CHAPTERS[0]` (or whatever
  `chapterId` it's given) and renders one tile per level id.
- FR-2: A tile's state is **locked** (gray, not interactive, labeled "Locked") if the previous level in
  the chapter isn't completed; **unlocked** (yellow, interactive, labeled "Level N") if it is (or this is
  the first level); **completed** (green, interactive — replayable, labeled "Done") if this level itself
  has been completed. The first level is always at least unlocked.
- FR-3: Clicking an unlocked/completed tile starts `GameScene` with that level's id and the current
  chapter's id.
- FR-4: Completing a level (`targetsRemaining` reaches 0) marks it completed via `markLevelCompleted`
  and shows a "Tap to continue" banner; tapping it returns to `LevelSelectScene` for the same chapter —
  not a restart of the just-won level.
- FR-5: Running out of fruit still shows a "Tap to retry" banner; tapping it still restarts the current
  level, exactly as before this story.
- FR-6: Completion state persists across a page reload (backed by `localStorage`), so returning to the
  select screen later still shows previously-completed levels as completed/unlocked.

## Non-functional requirements

- NFR-1: `localStorage` being unavailable (private browsing, quota) degrades to "nothing persists across
  reloads," not a crash — reads/writes are wrapped and fail safe.
- NFR-2: No regression to in-level gameplay (obstacles/targets/abilities/win-loss detection) — this
  story only changes what happens *around* a level (entry point, post-win routing), not within one.

## Acceptance criteria

- [x] A chapter is a data structure grouping an ordered list of levels.
- [x] A level-select screen/scene shows the levels in the current chapter, distinguishing
      locked/unlocked/completed.
- [x] Selecting an unlocked level loads it via the data-driven level system.
- [ ] First chapter contains the full planned 6-10 levels — **deliberately deferred**, see Out of scope
      and Decision log. Chapter 1 currently has its existing 4 levels; the mechanism is built to grow
      that list by adding ids to `CHAPTERS[0].levelIds` with no further code changes needed.
- [x] `tsc --noEmit` and `npm run build` both pass with no errors.

## Open questions

None.

## Decision log

**2026-12-31** — Did not write 2–6 additional levels to hit the literal "6–10 levels" acceptance
criterion in this story. The roadmap's own Level design & pacing section frames level count as something
to grow iteratively once the format exists, not a fixed target to hit in the same story that builds the
format — and each additional level needs its own hand-tuned fruit sequence/structure mix per that same
section ("every level needs its fruit sequence hand-tuned... accepted as part of the cost of the
data-driven format"). Treating that as this story's scope would roughly double its size and mixes
infrastructure work with content-design work that has its own pace. Flagging this explicitly since it's
the one literal acceptance criterion left unchecked — the mechanism itself (chapter grouping, lock state,
persistence, win-routes-to-select) is fully built and proven against the 4 levels that exist today.

**2026-12-31 (cont'd)** — Chose a plain boolean completed/not-completed model in `progress.ts` rather
than stubbing out a star field now. A half-built star system with no scoring rule behind it (Story #18
owns that rule) would be more likely to need reshaping than to be reused as-is — easier for #18 to add
a `stars: Record<string, number>` alongside the existing completed-set than to have guessed its shape
wrong here and rework it.

**2026-12-31 (cont'd)** — `GameScene` needed a genuine behavior split it didn't have before: every
banner dismissal used to restart the same level unconditionally, which was fine when there was nowhere
else to go. A won level must now route to `LevelSelectScene` instead, so `showBanner` gained a `won`
argument read back in `onPointerUp` — the minimum change that lets win/loss diverge without touching the
trigger conditions (`targetsRemaining <= 0` / `fruitsLeft <= 0`) that decide which banner fires.
