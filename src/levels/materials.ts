import type { FruitType } from "./types";
import type { ShapeId } from "./shapes";

export type MaterialId = "wood" | "stone" | "terracotta";

export interface MaterialDef {
  id: MaterialId;
  textureKey: string;
  destroySpeedThreshold: number;
}

export const MATERIALS: Record<MaterialId, MaterialDef> = {
  wood: { id: "wood", textureKey: "wood", destroySpeedThreshold: 6 },
  terracotta: { id: "terracotta", textureKey: "terracotta", destroySpeedThreshold: 4 },
  stone: { id: "stone", textureKey: "stone", destroySpeedThreshold: 9 },
};

export const VALID_MATERIAL_IDS: readonly MaterialId[] = ["wood", "stone", "terracotta"];

// Each material has one texture per shape (e.g. "wood" for a crate, "wood-plank" for a plank),
// generated in textures.ts. Centralized here since both textures.ts (generating) and GameScene.ts
// (spawning) need to agree on the same key.
export function textureKeyFor(materialId: MaterialId, shapeId: ShapeId): string {
  const base = MATERIALS[materialId].textureKey;
  return shapeId === "crate" ? base : `${base}-${shapeId}`;
}

// Multiplier applied to a hit's speed before comparing it to the material's destroySpeedThreshold.
// 1.0 (the default for any material not listed for a given fruit) means no change; below 1.0 means
// that fruit needs a harder hit to break that material.
type MaterialEffectiveness = Partial<Record<MaterialId, number>>;

// Watermelon is the baseline (1.0 on wood/terracotta, the existing stone exception below); the other
// 4 fruits are explicitly weaker across the board, reflecting their lighter weight (Story #3). Radius/
// density/restitution/frictionAir still vary per fruit for feel, trajectory and visual distinction,
// but air drag alone proved too weak over a typical level's short sling-to-target distance to reliably
// differentiate destroy capability (verified empirically while testing this story) — these explicit
// multipliers are what make "watermelon destroys more easily than lemon" actually true in play.
const FRUIT_MATERIAL_EFFECTIVENESS: Record<FruitType, MaterialEffectiveness> = {
  watermelon: { stone: 0.75 },
  lemon: { wood: 0.35, terracotta: 0.45, stone: 0.2 },
  strawberry: { wood: 0.4, terracotta: 0.5, stone: 0.22 },
  orange: { wood: 0.65, terracotta: 0.75, stone: 0.45 },
  blueberry: { wood: 0.3, terracotta: 0.4, stone: 0.15 },
};

export function getEffectiveness(fruitType: FruitType, materialId: MaterialId): number {
  return FRUIT_MATERIAL_EFFECTIVENESS[fruitType]?.[materialId] ?? 1.0;
}
