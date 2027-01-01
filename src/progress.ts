const STORAGE_KEY = "fruit-flinger.completedLevels";

function readCompletedLevels(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? new Set(parsed.filter((v): v is string => typeof v === "string")) : new Set();
  } catch {
    // localStorage unavailable (private browsing, quota) or corrupt JSON — degrade to "nothing
    // persisted yet" rather than crash.
    return new Set();
  }
}

export function isLevelCompleted(levelId: string): boolean {
  return readCompletedLevels().has(levelId);
}

export function markLevelCompleted(levelId: string): void {
  const completed = readCompletedLevels();
  completed.add(levelId);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));
  } catch {
    // Same as above: completion just won't survive a reload in this environment.
  }
}

// The first level in a chapter is always unlocked; every later one unlocks once its predecessor
// is completed (a plain sequential-gate model — no stars/partial-credit yet, see Story #18).
export function isLevelUnlocked(levelIds: readonly string[], levelId: string): boolean {
  const index = levelIds.indexOf(levelId);
  if (index <= 0) return true;
  return isLevelCompleted(levelIds[index - 1]);
}
