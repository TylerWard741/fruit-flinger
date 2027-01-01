import type { FruitType } from "./types";
import { ART_KEYS } from "../art";

export type CharacterId = "aphid" | "locust" | "beetle" | "snail";
export type DefeatTier = "soft" | "armored";

export interface CharacterDef {
  id: CharacterId;
  tier: DefeatTier;
  textureKey: string;
  radius: number;
}

export const CHARACTERS: Record<CharacterId, CharacterDef> = {
  aphid: { id: "aphid", tier: "soft", textureKey: ART_KEYS["char-aphid"], radius: 20 },
  locust: { id: "locust", tier: "soft", textureKey: ART_KEYS["char-locust"], radius: 22 },
  beetle: { id: "beetle", tier: "armored", textureKey: ART_KEYS["char-beetle"], radius: 26 },
  snail: { id: "snail", tier: "armored", textureKey: ART_KEYS["char-snail"], radius: 24 },
};

export const VALID_CHARACTER_IDS: readonly CharacterId[] = ["aphid", "locust", "beetle", "snail"];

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
