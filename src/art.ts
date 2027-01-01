import type { FruitType } from "./levels/types";
import type { MaterialId } from "./levels/materials";
import type { CharacterId } from "./levels/characters";

export const ART_KEYS = {
  watermelon: "art-watermelon",
  lemon: "art-lemon",
  strawberry: "art-strawberry",
  orange: "art-orange",
  blueberry: "art-blueberry",
  banana: "art-banana",
  pineapple: "art-pineapple",
  coconut: "art-coconut",
  kiwi: "art-kiwi",
  "wood-crate": "art-wood-crate",
  "wood-plank": "art-wood-plank",
  "terracotta-crate": "art-terracotta-crate",
  "terracotta-plank": "art-terracotta-plank",
  "stone-crate": "art-stone-crate",
  "stone-plank": "art-stone-plank",
  "glass-crate": "art-glass-crate",
  "glass-plank": "art-glass-plank",
  "metal-crate": "art-metal-crate",
  "metal-plank": "art-metal-plank",
  "basket-crate": "art-basket-crate",
  "basket-plank": "art-basket-plank",
  "char-aphid": "art-char-aphid",
  "char-locust": "art-char-locust",
  "char-beetle": "art-char-beetle",
  "char-snail": "art-char-snail",
  "char-fruitfly": "art-char-fruitfly",
  "char-mold": "art-char-mold",
  "char-queen-aphid": "art-char-queen-aphid",
  "char-mold-king": "art-char-mold-king",
  ground: "art-ground",
  sky: "art-sky",
  slingPost: "art-sling-post",
  shard: "art-shard",
  droplet: "art-droplet",
} as const;

// Oversample factor for small/foreground assets: the game canvas is a fixed-size backing store
// (main.ts) that gets CSS-scaled up to fill larger/high-DPI phone screens, so loading a texture at
// exactly its logical display size would visibly soften once stretched. Callers load at
// logicalSize * ART_OVERSAMPLE, then call setDisplaySize(logicalW, logicalH) to scale back down —
// same technique already used for ability-split fruit pieces (see triggerAbility in GameScene).
export const ART_OVERSAMPLE = 3;

export function loadArt(scene: Phaser.Scene): void {
  const small = (key: keyof typeof ART_KEYS, file: string, w: number, h: number) => {
    scene.load.svg(ART_KEYS[key], `art/${file}`, { width: w * ART_OVERSAMPLE, height: h * ART_OVERSAMPLE });
  };

  small("watermelon", "watermelon.svg", 60, 60);
  small("lemon", "lemon.svg", 32, 32);
  small("strawberry", "strawberry.svg", 28, 28);
  small("orange", "orange.svg", 48, 48);
  small("blueberry", "blueberry.svg", 16, 16);
  // Square canvases even for non-circular-looking fruit (banana/pineapple), matching every other
  // fruit texture, since sprites are always displayed at setDisplaySize(radius * 2, radius * 2) — a
  // non-square source would stretch/distort when squeezed into that square display size.
  small("banana", "banana.svg", 44, 44);
  small("pineapple", "pineapple.svg", 42, 42);
  small("coconut", "coconut.svg", 64, 64);
  small("kiwi", "kiwi.svg", 20, 20);

  small("wood-crate", "wood-crate.svg", 64, 64);
  small("wood-plank", "wood-plank.svg", 150, 26);
  small("terracotta-crate", "terracotta-crate.svg", 64, 64);
  small("terracotta-plank", "terracotta-plank.svg", 150, 26);
  small("stone-crate", "stone-crate.svg", 64, 64);
  small("stone-plank", "stone-plank.svg", 150, 26);
  small("glass-crate", "glass-crate.svg", 64, 64);
  small("glass-plank", "glass-plank.svg", 150, 26);
  small("metal-crate", "metal-crate.svg", 64, 64);
  small("metal-plank", "metal-plank.svg", 150, 26);
  small("basket-crate", "basket-crate.svg", 64, 64);
  small("basket-plank", "basket-plank.svg", 150, 26);

  small("char-aphid", "char-aphid.svg", 40, 40);
  small("char-locust", "char-locust.svg", 44, 44);
  small("char-beetle", "char-beetle.svg", 52, 52);
  small("char-snail", "char-snail.svg", 48, 48);
  small("char-fruitfly", "char-fruitfly.svg", 32, 32);
  small("char-mold", "char-mold.svg", 56, 56);
  small("char-queen-aphid", "char-queen-aphid.svg", 56, 56);
  small("char-mold-king", "char-mold-king.svg", 72, 72);

  small("slingPost", "sling-post.svg", 18, 220);
  small("shard", "shard.svg", 24, 24);
  small("droplet", "droplet.svg", 20, 24);

  // Ground/sky are authored at their full world-pixel size already — no oversample needed.
  scene.load.svg(ART_KEYS.ground, "art/ground.svg", { width: 1280, height: 70 });
  scene.load.svg(ART_KEYS.sky, "art/sky.svg", { width: 1280, height: 720 });
}

export function materialShapeArtKey(materialId: MaterialId, shapeId: "crate" | "plank"): string {
  return ART_KEYS[`${materialId}-${shapeId}` as keyof typeof ART_KEYS];
}

// Tint colors for destruction FX (shard/droplet bursts) — not used for the main asset fill itself,
// only to recolor the neutral white-to-gray shard/droplet shapes per destroyed entity.
export const FRUIT_SPLAT_COLOR: Record<FruitType, number> = {
  watermelon: 0xe8546a,
  lemon: 0xf4d13f,
  strawberry: 0xcf2a3f,
  orange: 0xf39c12,
  blueberry: 0x3b4a9c,
  banana: 0xf3d54e,
  pineapple: 0xe8b23a,
  coconut: 0x6b4a32,
  kiwi: 0x8fae3d,
};

export const MATERIAL_SHARD_COLOR: Record<MaterialId, number> = {
  wood: 0x8a5a32,
  terracotta: 0xc96a3a,
  stone: 0x8a8f96,
  glass: 0xaee3f0,
  metal: 0x9aa0a6,
  basket: 0xc9a35f,
};

export const CHARACTER_SHARD_COLOR: Record<CharacterId, number> = {
  aphid: 0x9ccb4a,
  locust: 0x6b8e3f,
  beetle: 0x2b2318,
  snail: 0x8a6a3d,
  fruitfly: 0x5c4a3a,
  mold: 0x6b7a4a,
  queenAphid: 0x9ccb4a,
  moldKing: 0x6b7a4a,
};
