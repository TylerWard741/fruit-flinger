import { VALID_MATERIAL_IDS, type MaterialId } from "./materials";
import { VALID_SHAPE_IDS, type ShapeId } from "./shapes";
import { VALID_CHARACTER_IDS, type CharacterId } from "./characters";

export type FruitType =
  | "watermelon"
  | "lemon"
  | "strawberry"
  | "orange"
  | "blueberry"
  | "banana"
  | "pineapple"
  | "coconut"
  | "kiwi";

export interface ObstacleSpec {
  x: number;
  y: number;
  materialId: MaterialId;
  shape: ShapeId;
  isTarget: boolean;
  // Undefined/false means an ordinary obstacle. True means a level's isBoss target ignores all hits
  // until every isGuard obstacle in the level is destroyed — see
  // docs/specs/017-chapter2-miniboss-mold-king.md.
  isGuard?: boolean;
  // True suspends this obstacle from a fixed point above its spawn position via a Matter constraint,
  // instead of resting on the ground/another obstacle — see
  // docs/specs/018-obstacle-structural-variety-market-tropical.md.
  isHanging?: boolean;
}

/**
 * A named structural arrangement (pyramid, tower, bridge, see-saw — see levels/structures.ts) that
 * expands into several ObstacleSpecs at level-load time, so level data can reference a whole
 * arrangement by type instead of listing every block by hand.
 */
export interface StructureSpec {
  type: "pyramid" | "tower" | "bridge" | "seesaw" | "shelf" | "hangingBasket";
  x: number;
  groundY: number;
  materialId: MaterialId;
}

/** A target character placement — always counts toward a level's win condition. */
export interface TargetSpec {
  x: number;
  y: number;
  characterId: CharacterId;
  // True marks this target as the level's phase-gated, multi-hit boss — see
  // docs/specs/017-chapter2-miniboss-mold-king.md.
  isBoss?: boolean;
}

/** [threeStarMaxFruit, twoStarMaxFruit] — see levels/stars.ts for how these are used/defaulted. */
export type StarThresholds = [number, number];

export interface LevelData {
  id: string;
  obstacles: ObstacleSpec[];
  targets: TargetSpec[];
  fruitSequence: FruitType[];
  starThresholds?: StarThresholds;
}

/** Raw shape of a level JSON file, before structures are expanded into flat obstacles. */
export interface RawLevelData {
  id: string;
  obstacles?: ObstacleSpec[];
  structures?: StructureSpec[];
  targets?: TargetSpec[];
  fruitSequence: FruitType[];
  starThresholds?: StarThresholds;
}

const VALID_FRUIT_TYPES: readonly FruitType[] = [
  "watermelon",
  "lemon",
  "strawberry",
  "orange",
  "blueberry",
  "banana",
  "pineapple",
  "coconut",
  "kiwi",
];
const VALID_STRUCTURE_TYPES: readonly StructureSpec["type"][] = [
  "pyramid",
  "tower",
  "bridge",
  "seesaw",
  "shelf",
  "hangingBasket",
];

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
    typeof o.isTarget === "boolean" &&
    (o.isGuard === undefined || typeof o.isGuard === "boolean") &&
    (o.isHanging === undefined || typeof o.isHanging === "boolean")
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

function isTargetSpec(value: unknown): value is TargetSpec {
  if (typeof value !== "object" || value === null) return false;
  const t = value as Record<string, unknown>;
  return (
    typeof t.x === "number" &&
    typeof t.y === "number" &&
    typeof t.characterId === "string" &&
    VALID_CHARACTER_IDS.includes(t.characterId as CharacterId) &&
    (t.isBoss === undefined || typeof t.isBoss === "boolean")
  );
}

function isStarThresholds(value: unknown): value is StarThresholds {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    value.every((n) => typeof n === "number" && Number.isInteger(n) && n >= 1) &&
    (value as number[])[0] <= (value as number[])[1]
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
  if (d.targets !== undefined && (!Array.isArray(d.targets) || !d.targets.every(isTargetSpec))) {
    throw new Error(`Level "${sourceId}" has an invalid "targets" array`);
  }
  if (d.obstacles === undefined && d.structures === undefined && d.targets === undefined) {
    throw new Error(`Level "${sourceId}" must have at least one of "obstacles", "structures", or "targets"`);
  }
  if (
    !Array.isArray(d.fruitSequence) ||
    d.fruitSequence.length === 0 ||
    !d.fruitSequence.every((f) => VALID_FRUIT_TYPES.includes(f as FruitType))
  ) {
    throw new Error(`Level "${sourceId}" has an invalid or empty "fruitSequence" array`);
  }
  if (d.starThresholds !== undefined && !isStarThresholds(d.starThresholds)) {
    throw new Error(
      `Level "${sourceId}" has an invalid "starThresholds" (expected [threeStarMax, twoStarMax] integers with threeStarMax <= twoStarMax)`,
    );
  }

  return d as unknown as RawLevelData;
}
