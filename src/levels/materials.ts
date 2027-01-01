import type { FruitType } from "./types";

export type MaterialId = "wood" | "stone" | "terracotta";

export interface MaterialDef {
  id: MaterialId;
  destroySpeedThreshold: number;
}

export const MATERIALS: Record<MaterialId, MaterialDef> = {
  wood: { id: "wood", destroySpeedThreshold: 6 },
  terracotta: { id: "terracotta", destroySpeedThreshold: 4 },
  stone: { id: "stone", destroySpeedThreshold: 9 },
};

export const VALID_MATERIAL_IDS: readonly MaterialId[] = ["wood", "stone", "terracotta"];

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
// Coconut gets no entries (defaults to 1.0 everywhere) — a deliberate power-curve choice, the single
// best all-around destroyer in the roster ("very heavy, hard shell," roadmap), whose actual in-play
// limitation is its low restitution (can't bounce through a chain of obstacles), not needing a harder
// hit on any one. Banana/Pineapple sit near Orange's existing row (same "medium" weight class),
// Pineapple tuned stronger (heavier). Kiwi sits close to Blueberry's row (explicitly the same agile
// niche, per the roadmap), distinct numbers so it reads as its own fruit rather than a reskin.
const FRUIT_MATERIAL_EFFECTIVENESS: Record<FruitType, MaterialEffectiveness> = {
  watermelon: { stone: 0.75 },
  lemon: { wood: 0.35, terracotta: 0.45, stone: 0.2 },
  strawberry: { wood: 0.4, terracotta: 0.5, stone: 0.22 },
  orange: { wood: 0.65, terracotta: 0.75, stone: 0.45 },
  blueberry: { wood: 0.3, terracotta: 0.4, stone: 0.15 },
  banana: { wood: 0.6, terracotta: 0.7, stone: 0.4 },
  pineapple: { wood: 0.8, terracotta: 0.85, stone: 0.55 },
  coconut: {},
  kiwi: { wood: 0.32, terracotta: 0.42, stone: 0.16 },
};

export function getEffectiveness(fruitType: FruitType, materialId: MaterialId): number {
  return FRUIT_MATERIAL_EFFECTIVENESS[fruitType]?.[materialId] ?? 1.0;
}
