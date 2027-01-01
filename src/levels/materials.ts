import type { FruitType } from "./types";

export type MaterialId = "wood" | "stone" | "terracotta" | "glass" | "metal" | "basket";

export interface MaterialDef {
  id: MaterialId;
  destroySpeedThreshold: number;
  // Undefined means "use GameScene's existing default" (0.6 / 0.05) — only set when a material needs
  // a genuinely different physics feel, not just a different durability number or look.
  friction?: number;
  restitution?: number;
}

export const MATERIALS: Record<MaterialId, MaterialDef> = {
  wood: { id: "wood", destroySpeedThreshold: 6 },
  terracotta: { id: "terracotta", destroySpeedThreshold: 4 },
  stone: { id: "stone", destroySpeedThreshold: 9 },
  // Explicitly the weakest material yet, below terracotta — "fragile, shatters" (roadmap).
  glass: { id: "glass", destroySpeedThreshold: 2 },
  // A new top-tier, tougher than stone (roadmap).
  metal: { id: "metal", destroySpeedThreshold: 13 },
  // Reuses wood's durability niche — the distinguishing trait is feel (softer tumble-collapse), not
  // a different threshold: lower friction so pieces slide/tumble, higher restitution so a knocked
  // basket bounces/settles instead of stopping dead.
  basket: { id: "basket", destroySpeedThreshold: 6, friction: 0.3, restitution: 0.25 },
};

export const VALID_MATERIAL_IDS: readonly MaterialId[] = ["wood", "stone", "terracotta", "glass", "metal", "basket"];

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
// Glass has no entries here (defaults to 1.0 for every fruit): at a destroy threshold of 2, already
// far below every other material, nothing struggles to break it regardless of weight — there's no
// real distinction to tune. Basket mirrors wood's row verbatim (same durability niche, same numbers).
const FRUIT_MATERIAL_EFFECTIVENESS: Record<FruitType, MaterialEffectiveness> = {
  watermelon: { stone: 0.75, metal: 0.65 },
  lemon: { wood: 0.35, terracotta: 0.45, stone: 0.2, metal: 0.15, basket: 0.35 },
  strawberry: { wood: 0.4, terracotta: 0.5, stone: 0.22, metal: 0.18, basket: 0.4 },
  orange: { wood: 0.65, terracotta: 0.75, stone: 0.45, metal: 0.35, basket: 0.65 },
  blueberry: { wood: 0.3, terracotta: 0.4, stone: 0.15, metal: 0.12, basket: 0.3 },
};

export function getEffectiveness(fruitType: FruitType, materialId: MaterialId): number {
  return FRUIT_MATERIAL_EFFECTIVENESS[fruitType]?.[materialId] ?? 1.0;
}
