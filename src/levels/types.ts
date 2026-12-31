import { VALID_MATERIAL_IDS, type MaterialId } from "./materials";
import { VALID_SHAPE_IDS, type ShapeId } from "./shapes";

export type FruitType = "watermelon" | "lemon" | "strawberry" | "orange" | "blueberry";

export interface ObstacleSpec {
  x: number;
  y: number;
  materialId: MaterialId;
  shape: ShapeId;
  isTarget: boolean;
}

/**
 * A named structural arrangement (pyramid, tower, bridge, see-saw — see levels/structures.ts) that
 * expands into several ObstacleSpecs at level-load time, so level data can reference a whole
 * arrangement by type instead of listing every block by hand.
 */
export interface StructureSpec {
  type: "pyramid" | "tower" | "bridge" | "seesaw";
  x: number;
  groundY: number;
  materialId: MaterialId;
}

export interface LevelData {
  id: string;
  obstacles: ObstacleSpec[];
  fruitSequence: FruitType[];
}

/** Raw shape of a level JSON file, before structures are expanded into flat obstacles. */
export interface RawLevelData {
  id: string;
  obstacles?: ObstacleSpec[];
  structures?: StructureSpec[];
  fruitSequence: FruitType[];
}

const VALID_FRUIT_TYPES: readonly FruitType[] = ["watermelon", "lemon", "strawberry", "orange", "blueberry"];
const VALID_STRUCTURE_TYPES: readonly StructureSpec["type"][] = ["pyramid", "tower", "bridge", "seesaw"];

function isObstacleSpec(value: unknown): value is ObstacleSpec {
  if (typeof value !== "object" || value === null) return false;
  const o = value as Record<string, unknown>;
  return (
    typeof o.x === "number" &&
    typeof o.y === "number" &&
    typeof o.materialId === "string" &&
    VALID_MATERIAL_IDS.includes(o.materialId as MaterialId) &&
    typeof o.shape === "string" &&
    VALID_SHAPE_IDS.includes(o.shape as ShapeId) &&
    typeof o.isTarget === "boolean"
  );
}

function isStructureSpec(value: unknown): value is StructureSpec {
  if (typeof value !== "object" || value === null) return false;
  const s = value as Record<string, unknown>;
  return (
    typeof s.type === "string" &&
    VALID_STRUCTURE_TYPES.includes(s.type as StructureSpec["type"]) &&
    typeof s.x === "number" &&
    typeof s.groundY === "number" &&
    typeof s.materialId === "string" &&
    VALID_MATERIAL_IDS.includes(s.materialId as MaterialId)
  );
}

/**
 * Validates data loaded from a level JSON file at runtime, since JSON (chosen over TypeScript
 * modules so levels can later be fetched from a server) has no compile-time type checking.
 *
 * Returns the raw, unexpanded shape — a level's "structures" entries are turned into flat
 * ObstacleSpecs separately (see levels/index.ts), not here, to avoid a circular import between
 * this file and levels/structures.ts (whose generators are typed against ObstacleSpec/StructureSpec).
 */
export function validateLevelData(data: unknown, sourceId: string): RawLevelData {
  if (typeof data !== "object" || data === null) {
    throw new Error(`Level "${sourceId}" is not an object`);
  }
  const d = data as Record<string, unknown>;

  if (typeof d.id !== "string") {
    throw new Error(`Level "${sourceId}" is missing a string "id"`);
  }
  if (d.obstacles !== undefined && (!Array.isArray(d.obstacles) || !d.obstacles.every(isObstacleSpec))) {
    throw new Error(`Level "${sourceId}" has an invalid "obstacles" array`);
  }
  if (d.structures !== undefined && (!Array.isArray(d.structures) || !d.structures.every(isStructureSpec))) {
    throw new Error(`Level "${sourceId}" has an invalid "structures" array`);
  }
  if (d.obstacles === undefined && d.structures === undefined) {
    throw new Error(`Level "${sourceId}" must have at least one of "obstacles" or "structures"`);
  }
  if (
    !Array.isArray(d.fruitSequence) ||
    d.fruitSequence.length === 0 ||
    !d.fruitSequence.every((f) => VALID_FRUIT_TYPES.includes(f as FruitType))
  ) {
    throw new Error(`Level "${sourceId}" has an invalid or empty "fruitSequence" array`);
  }

  return d as unknown as RawLevelData;
}
