import { validateLevelData, type LevelData } from "./types";
import level01Raw from "./level-01.json";
import level02Raw from "./level-02.json";

export const DEFAULT_LEVEL_ID = "level-01";

const levels: Record<string, LevelData> = {
  "level-01": validateLevelData(level01Raw, "level-01"),
  "level-02": validateLevelData(level02Raw, "level-02"),
};

export function getLevel(levelId: string): LevelData {
  const level = levels[levelId];
  if (!level) {
    throw new Error(`Unknown level id "${levelId}"`);
  }
  return level;
}
