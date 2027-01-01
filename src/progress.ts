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
