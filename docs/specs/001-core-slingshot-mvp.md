> Epic: #1 · Story: #2

# Core slingshot mechanic (single level)

## Scope

A single playable level that proves the core Fruit Flinger mechanic end to end:

- A slingshot on the left side of a landscape-only screen. Dragging the loaded fruit back (clamped to a
  max pull radius, left/down only) stretches a visible elastic band; releasing launches the fruit along
  the pull vector using real 2D physics (gravity, velocity, rotation).
- One fruit type (watermelon) for this MVP — heavy, high-impact, to make destruction obviously readable.
- A small pyramid of wooden crates on the right as obstacles. A crate is destroyed when struck by a fruit
  moving above a speed threshold; otherwise it's just knocked/bounced.
- A fixed number of fruit per attempt. When all obstacles are destroyed → "Level complete" banner. When
  fruit runs out with obstacles remaining → "Out of fruit" banner. Tapping either banner restarts the
  level from a clean state.
- Runs as an installable iOS home-screen PWA (manifest + icons), landscape-locked via a CSS/rotate-prompt
  fallback (iOS Safari does not support the Screen Orientation API's programmatic lock).

## Out of scope

- Multiple fruit types / fruit selection UI (lemon, etc.) — next story.
- Multiple levels, level select, or a world map.
- Scoring, stars, persistence (localStorage/high scores).
- Real painterly art — this MVP uses flat placeholder shapes generated at runtime via Phaser's Graphics
  API so the mechanic could be validated without blocking on an art pass.
- Sound/music.
- Offline support (service worker) — manifest-only PWA for now.

## Functional requirements

- FR-1: The system shall render a landscape-oriented game world with a ground plane, a slingshot, one
  loaded fruit, and a crate-pyramid obstacle group.
- FR-2: The system shall let the player drag the loaded fruit via touch or mouse, clamping the pull to a
  maximum radius from the slingshot anchor and to the left/down half-plane only.
- FR-3: On release, the system shall launch the fruit with velocity proportional to the pull distance and
  direction, under continuous gravity and collision physics (Matter.js via Phaser's physics plugin).
- FR-4: The system shall destroy an obstacle when the relative impact speed between it and a fruit exceeds
  a configured threshold, and otherwise merely apply a physical bounce/knockback.
- FR-5: The system shall track remaining fruit and remaining obstacles, spawning the next fruit at the
  sling automatically once the previous one settles or leaves the world bounds.
- FR-6: The system shall show a "Level complete" banner when obstacles reach zero, and an "Out of fruit"
  banner when fruit reaches zero with obstacles remaining; tapping either banner shall fully reset the
  level's state (fruit count, obstacle count, physics bodies).
- FR-7: The system shall be installable to an iOS home screen (web app manifest, apple-touch-icon,
  apple-mobile-web-app meta tags) and shall prompt the player to rotate their device when held in
  portrait.

## Non-functional requirements

- NFR-1: Runs in iOS Safari (mobile) without native code; touch input must not trigger page scroll/zoom
  (`touch-action: none` on canvas, fixed viewport).
- NFR-2: Physics and rendering target 60fps on a mid-range iPhone for a single level of this size (one
  fruit in flight, ≤ 10 physics bodies).

## Acceptance criteria

- [x] Dragging the fruit left/down stretches a visible band and clamps correctly at the pull radius.
- [x] Releasing launches the fruit on a physically plausible arc.
- [x] A sufficiently fast/direct hit destroys a crate (verified via scripted Playwright shots reaching the
      pyramid and reducing the obstacle count to 0).
- [x] Running out of obstacles shows "Level complete"; tapping it fully resets fruit/obstacle counts and
      rebuilds the pyramid (verified — this caught and fixed a real bug where `scene.restart()` reuses the
      Phaser Scene instance, so state fields must be reset explicitly in `create()`).
- [x] No console errors during a full play-through (drag → launch → destroy → win → retry).

## Open questions

- Exact launch-power/obstacle-health tuning is a placeholder (`LAUNCH_POWER`, `OBSTACLE_DESTROY_SPEED` in
  `src/config.ts`) and will likely need revisiting once more fruit types and levels exist.
- Real painterly art (per the chosen visual-style direction) is deliberately deferred to its own task so
  it doesn't block mechanic validation.
