import { validateLevelData, type LevelData } from "./types";
import { buildStructureObstacles } from "./structures";
import level01Raw from "./level-01.json";
import level02Raw from "./level-02.json";
import level03Raw from "./level-03.json";
import level04Raw from "./level-04.json";
import level05Raw from "./level-05.json";
import level06Raw from "./level-06.json";
import level07Raw from "./level-07.json";
import level08Raw from "./level-08.json";
import level09Raw from "./level-09.json";
import level10Raw from "./level-10.json";
import level11Raw from "./level-11.json";
import level12Raw from "./level-12.json";
import level13Raw from "./level-13.json";
import level14Raw from "./level-14.json";
import level15Raw from "./level-15.json";
import level16Raw from "./level-16.json";

export const DEFAULT_LEVEL_ID = "level-01";

function loadLevel(raw: unknown, sourceId: string): LevelData {
  const data = validateLevelData(raw, sourceId);
  const fromStructures = (data.structures ?? []).flatMap(buildStructureObstacles);
  return {
    id: data.id,
    obstacles: [...(data.obstacles ?? []), ...fromStructures],
    targets: data.targets ?? [],
    fruitSequence: data.fruitSequence,
    starThresholds: data.starThresholds,
  };
}

const levels: Record<string, LevelData> = {
  "level-01": loadLevel(level01Raw, "level-01"),
  "level-02": loadLevel(level02Raw, "level-02"),
  "level-03": loadLevel(level03Raw, "level-03"),
  "level-04": loadLevel(level04Raw, "level-04"),
  "level-05": loadLevel(level05Raw, "level-05"),
  "level-06": loadLevel(level06Raw, "level-06"),
  "level-07": loadLevel(level07Raw, "level-07"),
  "level-08": loadLevel(level08Raw, "level-08"),
  "level-09": loadLevel(level09Raw, "level-09"),
  "level-10": loadLevel(level10Raw, "level-10"),
  "level-11": loadLevel(level11Raw, "level-11"),
  "level-12": loadLevel(level12Raw, "level-12"),
  "level-13": loadLevel(level13Raw, "level-13"),
  "level-14": loadLevel(level14Raw, "level-14"),
  "level-15": loadLevel(level15Raw, "level-15"),
  "level-16": loadLevel(level16Raw, "level-16"),
};

export function getLevel(levelId: string): LevelData {
  const level = levels[levelId];
  if (!level) {
    throw new Error(`Unknown level id "${levelId}"`);
  }
  return level;
}
