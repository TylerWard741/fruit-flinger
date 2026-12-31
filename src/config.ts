import type { FruitType } from "./levels/types";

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
}

// Each fruit's radius/density/frictionAir is what actually differentiates its destructive power under
// the single-speed-threshold destroy check (Story #15): a smaller, lighter fruit with more air drag
// loses more speed over the same sling-to-target distance, so it arrives meaningfully slower than
// watermelon even from an identical pull. Watermelon's values are unchanged from before this story.
export const FRUIT_CONFIG: Record<FruitType, FruitConfig> = {
  watermelon: { textureKey: "watermelon", radius: 30, density: 0.012, restitution: 0.15, friction: 0.5, frictionAir: 0.0015 },
  lemon: { textureKey: "lemon", radius: 16, density: 0.006, restitution: 0.45, friction: 0.4, frictionAir: 0.004 },
  strawberry: { textureKey: "strawberry", radius: 14, density: 0.007, restitution: 0.25, friction: 0.5, frictionAir: 0.0035 },
  orange: { textureKey: "orange", radius: 24, density: 0.009, restitution: 0.2, friction: 0.45, frictionAir: 0.002 },
  blueberry: { textureKey: "blueberry", radius: 8, density: 0.01, restitution: 0.5, friction: 0.4, frictionAir: 0.006 },
};
