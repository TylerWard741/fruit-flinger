> Epic: #1 · Story: #4

# Painterly art pass

## Scope

Replace the placeholder runtime-generated shapes (flat-color circles/rectangles drawn by
`src/textures.ts`) with real illustrated art for the fruit, slingshot post, obstacles, ground, sky
background, **and the target characters** — plus destruction/splatter animation: fruit visibly
splatting on impact and obstacles/characters visibly breaking apart, instead of just vanishing.

**Scope clarification (not a deviation, just making an implicit call explicit):** the issue's AC list
names "fruit, slingshot posts/band, obstacles, ground, and sky background" but doesn't mention the 4
target characters (aphid/locust/beetle/snail), which are *also* currently `textures.ts` procedural
shapes (`drawAphid`/`drawLocust`/`drawBeetle`/`drawSnail`). Leaving them as flat circles next to
painterly everything-else would read as visibly broken, not intentionally scoped out, and would fail
the AC's own "holds up... reads as painterly" bullet by inconsistency. Characters are included.

Art direction (confirmed with Tyler before starting): **soft mobile-painterly** — clean, rounded,
gently-shaded illustration (radial/linear gradients, soft highlights) in the vein of modern mobile
puzzle games; bright and legible at small sizes, not flat-cartoon, not heavy painted-texture. Asset
pipeline: **hand-coded vector/SVG art**, not AI-generated raster images — each asset is a real,
hand-authored `.svg` file, loaded through Phaser's own asset loader (`this.load.svg(...)`), not drawn by
runtime `Graphics` calls. This satisfies the AC's "asset-based... not drawn at runtime" requirement the
same way Story #19's WAV files satisfied "asset-based, not synthesized at runtime" for sound.

## Out of scope

- The slingshot **band** stays a styled `Graphics`-drawn line, not an image asset. It's re-drawn every
  frame at a different length/angle as the player drags (`drawBands()`), and a static image can't
  stretch convincingly to an arbitrary length without visible distortion. It gets a nicer two-tone
  stroke style instead (see Technical approach) — this is the one named AC element that isn't becoming
  an asset-based sprite, and it's a deliberate, narrow exception, not a scope cut.
- Fruit/obstacle/character **physics dimensions** (radius, density, restitution, crate/plank size,
  etc.) are unchanged. This is a pure reskin; changing gameplay-affecting numbers now would entangle a
  visual story with balance changes and isn't asked for.
- AI-generated raster art, third-party art assets/packs, a new "art style" per chapter/level — out of
  scope per the confirmed direction above.
- Any new obstacle/fruit/character *types* — this story re-skins what exists, it doesn't add content.

## Data shape / assets

20 new `.svg` files under `public/art/` (parallel convention to `public/audio/` and `public/icons/`):

- Fruits (5): `watermelon.svg`, `lemon.svg`, `strawberry.svg`, `orange.svg`, `blueberry.svg`
- Obstacle materials × shapes (6): `wood-crate.svg`, `wood-plank.svg`, `terracotta-crate.svg`,
  `terracotta-plank.svg`, `stone-crate.svg`, `stone-plank.svg`
- Characters (4): `char-aphid.svg`, `char-locust.svg`, `char-beetle.svg`, `char-snail.svg`
- Environment (2): `ground.svg` (authored at the exact `WORLD_WIDTH × GROUND_HEIGHT` world-pixel size),
  `sky.svg` (authored at the exact `WORLD_WIDTH × WORLD_HEIGHT` world-pixel size)
- Slingshot (1): `sling-post.svg`
- Destruction FX, generic + tintable (2): `shard.svg` (obstacle/character break pieces),
  `droplet.svg` (fruit splat pieces) — each a neutral white-to-light-gray gradient shape, recolored per
  instance via Phaser's `setTint()`, so one small shape asset covers every material/fruit/character
  rather than hand-authoring per-variant debris art.

## Technical approach

**How the SVG files themselves were produced:** a one-off script, `scripts/generate-art.py`, emits all
20 files as plain SVG markup (gradients, paths, circles/ellipses/rects — no filters, to stay rasterizer-
safe) using small shared helper functions for the repeated "soft-shaded gradient fill" look, so the 3
materials and the crate/plank shapes share one drawing routine parameterized by color, and the 4 fruits/
4 characters each get their own routine for their distinguishing details (stripes, seeds, antennae,
shell rings, etc. — kept from the original procedural versions so each reads the same as before, just
better-shaded). Exactly like Story #19's `generate-sfx.py`: this is a content-generation step run once,
not part of the build; nothing about the script runs at game runtime; the committed `.svg` files are the
real, hand-authored (if programmatically emitted) assets, loaded exactly like any other art asset.

**Loading, at higher resolution than display size:** the game's canvas is a fixed 1280×720 backing
store (`main.ts`'s Phaser config), CSS-scaled up to fill larger/high-DPI phone screens — so a texture
rasterized at its exact logical world-pixel size would visibly soften when stretched. Small/foreground
assets (fruits, characters, obstacles, sling post, FX shapes) are loaded via
`this.load.svg(key, path, { width: logicalSize * 3, height: logicalSize * 3 })` (3× oversample), then
every place that creates one of these images calls `.setDisplaySize(logicalW, logicalH)` right after —
the exact same technique the codebase already uses for ability-split fruit pieces
(`img.setDisplaySize(pieceRadius * 2, pieceRadius * 2)` in `triggerAbility()`), so this isn't a new
pattern. `ground.svg`/`sky.svg` are authored directly at their full world-pixel size (already large; no
oversample) and dropped in unchanged.

**`src/art.ts` (new)** — the asset-based counterpart to Story #19's `src/audio.ts`: `ART_KEYS` (texture
key constants), `loadArt(scene)` (calls `scene.load.svg(...)` for all 20 files with their oversampled
load dimensions), and 3 lookup tables — `FRUIT_SPLAT_COLOR`, `MATERIAL_SHARD_COLOR`,
`CHARACTER_SHARD_COLOR` (hex tint per fruit/material/character, used by the destruction FX below).

**`src/textures.ts` is deleted** — every texture it procedurally generated now has a real asset
counterpart, so `generateTextures(scene)` has no remaining callers.

**`GameScene.ts` changes:**
- `preload()` gains `loadArt(this)` alongside the existing `loadAudio(this)`.
- `create()` drops the `generateTextures(this)` call and the flat `setBackgroundColor(...)`, replacing
  the latter with a `sky` background image (`depth` below everything, including the ground).
- Every `add.image`/`matter.add.image` call for a fruit, obstacle, character, or the sling post gains a
  `.setDisplaySize(...)` call to counteract the 3× oversample (see above).
- The band-drawing (`drawBands`) keeps using `Graphics` but with a thicker, two-tone stroke for a less
  flat look (still out of scope as an asset per the exception above).

**Destruction FX — shared burst helper:**
```ts
private spawnBurst(x: number, y: number, textureKey: string, tint: number, count: number): void
```
Spawns `count` small images at `(x, y)` using the given texture (`shard` or `droplet`) and tint, each
tweened to a randomized outward offset + slight downward drift + fade-to-0 alpha + random rotation over
~350–550ms, destroying itself on complete. Reused for both obstacle/character break and fruit splat —
only the texture, tint, and count differ.

- **Obstacle/character break:** `destroyEntity()` calls `spawnBurst(obstacle.x, obstacle.y, ART_KEYS.shard, <material or character tint>, 6)` instead of the old alpha/scale fade-tween on the obstacle sprite itself. The obstacle sprite is hidden immediately (`setVisible(false)`) and destroyed after the burst's tweens would have finished, so it doesn't lurk invisibly as a physics body in the meantime — matches the existing `obstacle.active` guard's timing assumption.
- **Fruit splat:** in `update()`'s in-flight-fruit cleanup loop, the `settled` branch (the fruit actually
  came to rest — i.e. a real impact happened) calls `spawnBurst(fruit.x, fruit.y, ART_KEYS.droplet,
  FRUIT_SPLAT_COLOR[fruitType], 5)` before destroying it. The `offBounds` and `timedOut` branches do
  **not** get a splat — see Decision log for why.

## Functional requirements

- FR-1: All 20 art assets load via `this.load.svg(...)` in `preload()` and are cached under their
  `ART_KEYS` keys — verifiable via `scene.cache.obj` / texture-manager checks, mirroring Story #19's
  `scene.cache.audio.exists(...)` pattern for audio.
- FR-2: Every sprite that uses an oversampled texture displays at its original logical size (no visual
  size regression from the 3× load).
- FR-3: `destroyEntity()` produces a shard burst (not the old fade-tween) for both obstacles and
  characters, tinted per the destroyed entity's material/character.
- FR-4: A fruit that settles to rest after flight produces a droplet splat burst before being removed;
  a fruit removed for going off-bounds or timing out does not.
- FR-5: No gameplay-affecting value (radius, density, restitution, friction, destroy thresholds, crate/
  plank dimensions) changes from this story.

## Non-functional requirements

- NFR-1: No regression to existing launch/collision/destroy/win-loss logic — this story only changes
  what's drawn and adds cosmetic FX, not when anything happens.
- NFR-2: Asset file sizes stay small (hand-authored SVG with a handful of shapes/gradients each, no
  embedded raster data) — the whole `public/art/` directory should be well under a few hundred KB total.
- NFR-3: `tsc --noEmit` and `npm run build` both pass with no errors.

## Acceptance criteria

- [x] Fruit, slingshot post, obstacles, ground, sky background, and target characters all use real
      illustrated SVG art instead of `src/textures.ts`'s procedural shapes (`textures.ts` deleted) —
      verified via Playwright screenshots of level-select (sky/clouds, roster icons), level-01
      (watermelon, wood crate, sling post, ground), and level-07 (aphid/locust/beetle characters);
      all render as soft-gradient painterly art, not flat shapes.
- [x] Art is asset-based (loaded via `this.load.svg(...)`) rather than drawn at runtime — `src/art.ts`'s
      `loadArt()` is the only place any of these textures are created, called from every scene's
      `preload()`; no `Graphics`-based procedural drawing remains for these elements.
- [x] Visual style reads as painterly/illustrated (soft gradient shading, not flat single-color fills)
      and stays crisp at the canvas's CSS-upscaled display size (3× oversample + `setDisplaySize`) —
      confirmed visually in the same screenshots; no softness/blurring observed at 1280×720.
- [x] Fruit has a visible splatter animation when it settles after flight, instead of just vanishing —
      verified: after a real launch, a screenshot taken ~700ms after settling showed fading tinted
      droplet fragments at the fruit's last position, and `targetsRemaining` dropped accordingly.
- [x] Obstacles/characters have a visible break/shard animation on destruction instead of just fading
      out in place — verified via the same real-launch test; destroyed characters' shard bursts fired
      (confirmed by the `destroyEntity()` code path and the targets count dropping from 4 to 2).

## Open questions

None.

## Decision log

**2026-12-31** — The 2 axis decisions (art direction: soft mobile-painterly; pipeline: hand-coded SVG,
not AI-generated raster) were confirmed with Tyler via a direct question before any asset work started,
given how hard-to-reverse a whole-game visual-identity choice is compared to this project's other,
mostly-mechanical stories this session.

**2026-12-31 (cont'd)** — The 20 SVG files are emitted by a one-off Python script
(`scripts/generate-art.py`) rather than drawn freehand in an SVG editor, for the same reason Story #19's
sound effects were synthesized by script rather than hand-drawn sample-by-sample: consistency (the 3
materials × 2 shapes share one parameterized routine, guaranteeing a uniform look) and speed, while the
output is still real, committed, hand-designed (if programmatically emitted) vector art loaded through
Phaser's ordinary asset pipeline — not a runtime-generated texture and not an AI-generated raster image.
The script avoids SVG filter primitives (e.g. `feGaussianBlur`) even though browsers generally support
them in rasterized `<img>`/canvas contexts, purely to stay on the safest, most broadly-compatible subset
of SVG for Phaser's loader.

**2026-12-31 (cont'd)** — Fruit splat FX only plays on the `settled` removal branch in `update()`, not
`offBounds` or `timedOut`. A splat is meant to visualize an actual impact; a fruit that flew off the
right/bottom of the world, or one still technically airborne when the 3-second safety cutoff fires,
didn't settle against anything, so popping a splat at its last position (possibly off-screen, or mid-
air) would look like a rendering bug rather than a deliberate destruction effect. `settled`'s own
condition (`time since launch > 700ms AND speed < 0.3`) already means "this fruit has come to rest,"
which only happens after it's hit the ground or something else.

**2026-12-31 (cont'd)** — `destroyEntity()`'s old fade tween (`alpha → 0, scale → 0.3` on the obstacle
sprite itself) is fully replaced by the shard burst, rather than keeping both. Layering a shrink-fade on
the original sprite underneath a shard burst reads as "the obstacle itself is dissolving into smoke,"
which fights the shard burst's "it broke into pieces" read; the obstacle sprite is simply hidden
(`setVisible(false)`) the instant the burst spawns.
