import type { ChapterDef } from "./levels/chapters";

const STORAGE_KEY = "fruit-flinger.levelStars";

function readLevelStars(): Record<string, number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};
    const result: Record<string, number> = {};
    for (const [levelId, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 3) {
        result[levelId] = value;
      }
    }
    return result;
  } catch {
    // localStorage unavailable (private browsing, quota) or corrupt JSON — degrade to "nothing
    // persisted yet" rather than crash.
    return {};
  }
}

export function getLevelStars(levelId: string): number {
  return readLevelStars()[levelId] ?? 0;
}

export function isLevelCompleted(levelId: string): boolean {
  return getLevelStars(levelId) > 0;
}

// Keeps the best-ever result — replaying a level with fewer stars than a previous run must never
// take stars away, since progression (next-level/fruit unlocks) should only ever move forward.
export function recordLevelResult(levelId: string, stars: number): void {
  const all = readLevelStars();
  all[levelId] = Math.max(all[levelId] ?? 0, stars);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Same as above: the result just won't survive a reload in this environment.
  }
}

// The first level in a chapter is always unlocked; every later one unlocks once its predecessor
// has earned at least 1 star (i.e. been completed).
export function isLevelUnlocked(levelIds: readonly string[], levelId: string): boolean {
  const index = levelIds.indexOf(levelId);
  if (index <= 0) return true;
  return isLevelCompleted(levelIds[index - 1]);
}

// The first chapter is always unlocked; every later one unlocks once the *previous* chapter's last
// level has earned at least 1 star — the same "predecessor needs ≥1 star" rule isLevelUnlocked uses
// within a chapter, extended one level further (a chapter's last level is already its narrative
// close, e.g. Chapter 1's Queen Aphid finale). See docs/specs/013-chapter-navigation-unlock-gating.md.
export function isChapterUnlocked(chapters: readonly ChapterDef[], chapterId: string): boolean {
  const index = chapters.findIndex((c) => c.id === chapterId);
  if (index <= 0) return true;
  const previousLevelIds = chapters[index - 1].levelIds;
  const lastLevelId = previousLevelIds[previousLevelIds.length - 1];
  // A previous chapter with no levels yet can't gate anything — treat the next one as unlocked
  // rather than permanently soft-locking it behind a chapter that has nothing to complete.
  if (!lastLevelId) return true;
  return isLevelCompleted(lastLevelId);
}
