import type { FruitType } from "./types";
import { ART_KEYS } from "../art";

export type CharacterId = "aphid" | "locust" | "beetle" | "snail" | "fruitfly" | "mold" | "queenAphid" | "moldKing";
export type DefeatTier = "soft" | "armored";

export interface CharacterDef {
  id: CharacterId;
  tier: DefeatTier;
  textureKey: string;
  radius: number;
  // Undefined means 1 (today's existing one-hit-and-done behavior) — only set for a boss target that
  // needs several qualifying hits, not a new system of its own. See
  // docs/specs/017-chapter2-miniboss-mold-king.md.
  hitsToDefeat?: number;
}

export const CHARACTERS: Record<CharacterId, CharacterDef> = {
  aphid: { id: "aphid", tier: "soft", textureKey: ART_KEYS["char-aphid"], radius: 20 },
  locust: { id: "locust", tier: "soft", textureKey: ART_KEYS["char-locust"], radius: 22 },
  beetle: { id: "beetle", tier: "armored", textureKey: ART_KEYS["char-beetle"], radius: 26 },
  snail: { id: "snail", tier: "armored", textureKey: ART_KEYS["char-snail"], radius: 24 },
  // Chapter 2's "soft" bug, mirroring aphid/locust.
  fruitfly: { id: "fruitfly", tier: "soft", textureKey: ART_KEYS["char-fruitfly"], radius: 16 },
  // Chapter 2's "armored" escalation — a visual-only variant of the same tier beetle/snail use (see
  // docs/specs/016-target-characters-market-tropical.md's Decision log for why not a new tier).
  mold: { id: "mold", tier: "armored", textureKey: ART_KEYS["char-mold"], radius: 28 },
  // Chapter 1's finale boss — keeps aphid's own "soft" tier (any real hit counts) but needs several of
  // them, rather than becoming individually harder to hit (see spec's Decision log for why not a
  // unified "boss tier").
  queenAphid: { id: "queenAphid", tier: "soft", textureKey: ART_KEYS["char-queen-aphid"], radius: 28, hitsToDefeat: 3 },
  // Chapter 2's finale boss — keeps mold's own "armored" tier, so this fight is genuinely tougher than
  // Queen Aphid's (armored-tier hits *and* 3 of them), not just a reskin of the same fight.
  moldKing: { id: "moldKing", tier: "armored", textureKey: ART_KEYS["char-mold-king"], radius: 36, hitsToDefeat: 3 },
};

export const VALID_CHARACTER_IDS: readonly CharacterId[] = [
  "aphid",
  "locust",
  "beetle",
  "snail",
  "fruitfly",
  "mold",
  "queenAphid",
  "moldKing",
];

export interface TierDef {
  id: DefeatTier;
  destroySpeedThreshold: number;
}

// "soft" (aphid/locust): any real hit destroys them, so the threshold is low enough that every
// fruit's typical launch speed clears it. "armored" (beetle/snail): reuses stone's exact threshold
// and per-fruit multipliers below — the roadmap's own framing ("needs a heavy fruit, like stone")
// describes behavior stone already has, so a second hand-tuned table would just duplicate it.
export const DEFEAT_TIERS: Record<DefeatTier, TierDef> = {
  soft: { id: "soft", destroySpeedThreshold: 1 },
  armored: { id: "armored", destroySpeedThreshold: 9 },
};

type TierEffectiveness = Partial<Record<DefeatTier, number>>;

// Same reasoning as the materials.ts table this mirrors: Coconut gets no entry (defaults to 1.0,
// best all-around), Banana/Pineapple sit near Orange's row, Kiwi sits close to Blueberry's (same
// agile niche, distinct numbers).
const FRUIT_TIER_EFFECTIVENESS: Record<FruitType, TierEffectiveness> = {
  watermelon: { armored: 0.75 },
  lemon: { armored: 0.2 },
  strawberry: { armored: 0.22 },
  orange: { armored: 0.45 },
  blueberry: { armored: 0.15 },
  banana: { armored: 0.4 },
  pineapple: { armored: 0.55 },
  coconut: {},
  kiwi: { armored: 0.16 },
};

export function getCharacterEffectiveness(fruitType: FruitType, tier: DefeatTier): number {
  return FRUIT_TIER_EFFECTIVENESS[fruitType]?.[tier] ?? 1.0;
}
