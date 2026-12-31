import { VALID_MATERIAL_IDS, type MaterialId } from "./materials";

export type FruitType = "watermelon" | "lemon" | "strawberry" | "orange" | "blueberry";

export interface ObstacleSpec {
  x: number;
  y: number;
  materialId: MaterialId;
  isTarget: boolean;
}

export interface LevelData {
  id: string;
  obstacles: ObstacleSpec[];
  fruitSequence: FruitType[];
}

const VALID_FRUIT_TYPES: readonly FruitType[] = ["watermelon", "lemon", "strawberry", "orange", "blueberry"];

function isObstacleSpec(value: unknown): value is ObstacleSpec {
  if (typeof value !== "object" || value === null) return false;
  const o = value as Record<string, unknown>;
  return (
    typeof o.x === "number" &&
    typeof o.y === "number" &&
    typeof o.materialId === "string" &&
    VALID_MATERIAL_IDS.includes(o.materialId as MaterialId) &&
    typeof o.isTarget === "boolean"
  );
}

/**
 * Validates data loaded from a level JSON file at runtime, since JSON (chosen over TypeScript
 * modules so levels can later be fetched from a server) has no compile-time type checking.
 */
export function validateLevelData(data: unknown, sourceId: string): LevelData {
  if (typeof data !== "object" || data === null) {
    throw new Error(`Level "${sourceId}" is not an object`);
  }
  const d = data as Record<string, unknown>;

  if (typeof d.id !== "string") {
    throw new Error(`Level "${sourceId}" is missing a string "id"`);
  }
  if (!Array.isArray(d.obstacles) || !d.obstacles.every(isObstacleSpec)) {
    throw new Error(`Level "${sourceId}" has an invalid "obstacles" array`);
  }
  if (
    !Array.isArray(d.fruitSequence) ||
    d.fruitSequence.length === 0 ||
    !d.fruitSequence.every((f) => VALID_FRUIT_TYPES.includes(f as FruitType))
  ) {
    throw new Error(`Level "${sourceId}" has an invalid or empty "fruitSequence" array`);
  }

  return d as unknown as LevelData;
}
