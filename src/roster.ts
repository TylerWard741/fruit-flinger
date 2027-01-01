import type { FruitType } from "./levels/types";
import { isLevelCompleted } from "./progress";

// Collection/progress display only — never a constraint on what a level's own fruitSequence may
// use, since fruit allotment is a fixed, designer-controlled sequence per level (see the roadmap's
// Level design & pacing section), not something the player picks from an unlocked loadout.
// null = unlocked from the very start; a level id = unlocked once that level has been completed.
// Matches the roadmap's stated Chapter 1 pacing: starters from level 1, Watermelon at level 2,
// Orange at the chapter's midpoint, Blueberry a level or two after.
const FRUIT_UNLOCK_GATE: Record<FruitType, string | null> = {
  lemon: null,
  strawberry: null,
  watermelon: "level-02",
  orange: "level-05",
  blueberry: "level-07",
};

const ROSTER_ORDER: readonly FruitType[] = ["lemon", "strawberry", "watermelon", "orange", "blueberry"];

export function isFruitUnlocked(fruit: FruitType): boolean {
  const gate = FRUIT_UNLOCK_GATE[fruit];
  return gate === null || isLevelCompleted(gate);
}

export function getRosterOrder(): readonly FruitType[] {
  return ROSTER_ORDER;
}
