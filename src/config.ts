import type { FruitType } from "./levels/types";
import type { AbilityId } from "./abilities";
import { ART_KEYS } from "./art";

export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 720;
export const GROUND_HEIGHT = 70;

export const SLING_ANCHOR = { x: 220, y: WORLD_HEIGHT - GROUND_HEIGHT - 150 };
export const MAX_PULL_DISTANCE = 160;
export const LAUNCH_POWER = 32;

export interface FruitConfig {
  textureKey: string;
  radius: number;
  density: number;
  restitution: number;
  friction: number;
  frictionAir: number;
  ability?: AbilityId;
}

// Radius/density/restitution/frictionAir vary per fruit for feel, trajectory shape, and visual
// distinction. Destroy capability is NOT driven by these (air drag over a typical level's short
// sling-to-target distance barely changes impact speed) — it's driven by the explicit fruit-vs-material
// effectiveness multiplier in levels/materials.ts. Watermelon's values are unchanged from before this
// story.
export const FRUIT_CONFIG: Record<FruitType, FruitConfig> = {
  watermelon: { textureKey: ART_KEYS.watermelon, radius: 30, density: 0.012, restitution: 0.15, friction: 0.5, frictionAir: 0.0015 },
  lemon: { textureKey: ART_KEYS.lemon, radius: 16, density: 0.006, restitution: 0.45, friction: 0.4, frictionAir: 0.004 },
  strawberry: { textureKey: ART_KEYS.strawberry, radius: 14, density: 0.007, restitution: 0.25, friction: 0.5, frictionAir: 0.0035 },
  orange: { textureKey: ART_KEYS.orange, radius: 24, density: 0.009, restitution: 0.2, friction: 0.45, frictionAir: 0.002, ability: "segmentSplit" },
  blueberry: { textureKey: ART_KEYS.blueberry, radius: 8, density: 0.01, restitution: 0.5, friction: 0.4, frictionAir: 0.006, ability: "clusterBurst" },
};
