> Epic: #33 · Story: #34

# Chapter navigation & unlock gating

## Scope

Build the chapter-to-chapter navigation and unlock gating that Chapter 1 never actually exercised:
Chapter 1 was the only chapter, so "chapter N+1 unlocks once enough of chapter N is cleared" (already
described in `docs/design/roadmap.md`'s Progression & unlocks section since M1 planning) was never
built or tested — only within-chapter level gating (Story #18) was.

## Out of scope

- **Chapter 2's real level content.** That's Story #41's job entirely. This story registers a
  `chapter-2` entry in `CHAPTERS` with an **empty `levelIds` array** — a legitimate placeholder, not a
  shortcut — purely so there's a second chapter to navigate to and gate. `LevelSelectScene` already
  renders an empty grid gracefully for a chapter with no levels (verified below), so this doesn't
  require any throwaway placeholder level.
- Any visual/thematic Market/Tropical art for the chapter-select tile itself (it shows the chapter's
  plain title, same text-only treatment `LevelSelectScene` already uses for its own title).

## Data shape / decisions

**Chapter unlock condition (the issue flagged this as undecided): a chapter unlocks once its
*predecessor* chapter's last level has been completed (≥1 star).** This is the exact same rule
`isLevelUnlocked` already uses within a chapter (previous level needs ≥1 star) — extended one level
further, since a chapter's last level is already its narrative "close" (Chapter 1's is the Queen Aphid
finale). Reusing the identical rule, rather than inventing a separate "total stars earned" threshold,
keeps one mental model for "what does it take to unlock the next thing" across both levels and
chapters. See Decision log for the alternative considered and rejected.

## Technical approach

- **`src/levels/chapters.ts`**: add a `chapter-2` entry (`title: "Market / Tropical"`, `levelIds: []`).
  `DEFAULT_CHAPTER_ID` stays `CHAPTERS[0].id` (chapter-1) — unchanged.
- **`src/progress.ts`**: new `isChapterUnlocked(chapters: readonly ChapterDef[], chapterId: string):
  boolean` — the first chapter in the list is always unlocked; any other chapter is unlocked once the
  *previous* chapter's last level id has ≥1 star (via the existing `isLevelCompleted`). A previous
  chapter with no levels yet (shouldn't happen for a real, already-shipped chapter, but defensive)
  can't gate anything, so it's treated as unlocking the next one trivially rather than permanently
  soft-locking the game.
- **`src/scenes/ChapterSelectScene.ts` (new)**: the new first scene. Lists every `CHAPTERS` entry as a
  tile (same rectangle+stroke+text tile style `LevelSelectScene` already uses for levels): unlocked
  tiles show the chapter title and are clickable, starting `levelSelect` with that `chapterId`; locked
  tiles show "Locked" in gray and aren't interactive — directly mirroring `LevelSelectScene`'s existing
  locked-level treatment, just one level up.
- **`main.ts`**: scene array becomes `[ChapterSelectScene, LevelSelectScene, GameScene]` —
  `ChapterSelectScene` is now the entry scene.
- **`LevelSelectScene`**: gains a small "< Chapters" text button in the top-left that returns to
  `chapterSelect` — without it, once inside a chapter there'd be no way back to pick a different one,
  which would fail the spirit of "navigate *between* chapters," not just "enter the first time."

## Functional requirements

- FR-1: `ChapterSelectScene` renders one tile per `CHAPTERS` entry, reflecting each one's unlock state.
- FR-2: Tapping an unlocked chapter tile starts `levelSelect` with that chapter's id.
- FR-3: A locked chapter tile is not interactive and visibly reads as locked.
- FR-4: `isChapterUnlocked` returns `true` for the first chapter unconditionally, and for any later
  chapter only once its predecessor's last level has ≥1 star.
- FR-5: `LevelSelectScene`'s existing within-chapter level-unlock gating (Story #18) is unchanged.

## Non-functional requirements

- NFR-1: No regression to existing level-select/gameplay flow for Chapter 1 — only the entry point
  changes (from launching straight into `levelSelect` to launching into `chapterSelect` first).
- NFR-2: `tsc --noEmit` and `npm run build` both pass with no errors.

## Acceptance criteria

- [x] A way to navigate between unlocked chapters exists (not just within one chapter's level grid) —
      verified via Playwright: `chapterSelect` → `levelSelect` (chapter-1) → "< Chapters" back-link →
      `chapterSelect` → `levelSelect` (chapter-2), all scene transitions confirmed by reading
      `scene.getScenes(true)`.
- [x] Chapter 2 is locked until Chapter 1's unlock condition is met, and visibly shows as locked —
      verified: with fresh `localStorage`, chapter-2's tile renders "Locked" (gray) and is not
      interactive; after forcing `level-10` to 1 star and reloading, it renders "Market / Tropical"
      (yellow) and is clickable.
- [x] Existing within-chapter level-unlock gating (Story #18) is unaffected — `isLevelUnlocked` and its
      call site in `LevelSelectScene` are untouched; only a new `isChapterUnlocked` function was added.

## Open questions

None.

## Decision log

**2027-01-02** — Considered a "total stars earned across the chapter" threshold (e.g. "N stars out of a
possible 3×levelCount") instead of "last level completed." Rejected: it needs a magic number tuned per
chapter (what's "enough"?), whereas "beat the chapter's closing level" is self-evidently the chapter's
actual ending, needs no tuning, and reuses `isLevelUnlocked`'s exact existing rule instead of
introducing a second progression model to reason about.

**2027-01-02 (cont'd)** — Chapter 2 is registered with `levelIds: []` rather than deferring its
`CHAPTERS` entry entirely until Story #41. Without *some* second entry, there's nothing to navigate to
or gate, so this story's own acceptance criteria couldn't be demonstrated at all. An empty level list
is a real, intentional placeholder state (not a workaround) — `LevelSelectScene` was already checked to
render it without error (empty grid, no crash), and Story #41 fills in the real levels on top of this
same entry.
