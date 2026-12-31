import { validateLevelData, type LevelData } from "./types";
import { buildStructureObstacles } from "./structures";
import level01Raw from "./level-01.json";
import level02Raw from "./level-02.json";
import level03Raw from "./level-03.json";
import level04Raw from "./level-04.json";

export const DEFAULT_LEVEL_ID = "level-01";

function loadLevel(raw: unknown, sourceId: string): LevelData {
  const data = validateLevelData(raw, sourceId);
  const fromStructures = (data.structures ?? []).flatMap(buildStructureObstacles);
  return {
    id: data.id,
    obstacles: [...(data.obstacles ?? []), ...fromStructures],
    targets: data.targets ?? [],
    fruitSequence: data.fruitSequence,
  };
}

const levels: Record<string, LevelData> = {
  "level-01": loadLevel(level01Raw, "level-01"),
  "level-02": loadLevel(level02Raw, "level-02"),
  "level-03": loadLevel(level03Raw, "level-03"),
  "level-04": loadLevel(level04Raw, "level-04"),
};

export function getLevel(levelId: string): LevelData {
  const level = levels[levelId];
  if (!level) {
    throw new Error(`Unknown level id "${levelId}"`);
  }
  return level;
}
