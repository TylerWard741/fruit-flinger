import type { LevelData, StarThresholds } from "./types";

// Default thresholds when a level doesn't define its own: 3★ for clearing with at most
// (allotment - 2) fruit used, 2★ at most (allotment - 1), 1★ for any clear. Floored at 1 so a
// short allotment never asks for a zero/negative fruit count.
function defaultThresholds(fruitAllotment: number): StarThresholds {
  const threeStarMax = Math.max(1, fruitAllotment - 2);
  const twoStarMax = Math.max(threeStarMax, fruitAllotment - 1);
  return [threeStarMax, twoStarMax];
}

export function computeStars(level: LevelData, fruitsUsed: number): number {
  const [threeStarMax, twoStarMax] = level.starThresholds ?? defaultThresholds(level.fruitSequence.length);
  if (fruitsUsed <= threeStarMax) return 3;
  if (fruitsUsed <= twoStarMax) return 2;
  return 1;
}

export function formatStars(stars: number): string {
  return "★".repeat(stars) + "☆".repeat(Math.max(0, 3 - stars));
}
