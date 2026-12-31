import type { FruitType } from "./types";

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

// Multiplier applied to a hit's speed before comparing it to the material's destroySpeedThreshold.
// 1.0 (the default for any material not listed for a given fruit) means no change; below 1.0 means
// that fruit needs a harder hit to break that material.
type MaterialEffectiveness = Partial<Record<MaterialId, number>>;

const FRUIT_MATERIAL_EFFECTIVENESS: Record<FruitType, MaterialEffectiveness> = {
  watermelon: { stone: 0.75 },
};

export function getEffectiveness(fruitType: FruitType, materialId: MaterialId): number {
  return FRUIT_MATERIAL_EFFECTIVENESS[fruitType]?.[materialId] ?? 1.0;
}
