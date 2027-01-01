> Epic: #33 · Story: #40

# Fruit special abilities: Spike Pierce (pineapple) + Banana's ability

## Scope

Add 2 new tap-to-activate special abilities, extending Story #14's existing ability system
(`src/abilities.ts`, `triggerAbility()` in `GameScene.ts`) rather than building a new activation
mechanism. Coconut and Kiwi stay passive-trait-only fruit, consistent with Watermelon/Lemon/Strawberry.

## Out of scope

- Banana's "slip hazard on landing" half — see Decision log for why it was cut.
- Any change to Orange's `segmentSplit` or Blueberry's `clusterBurst` behavior.

## Data shape / decisions

**`AbilityId` splits into piece-based vs. non-piece-based.** The existing `ABILITY_PIECES` /
`ABILITY_PIECE_RADIUS` tables are `Record<PieceAbilityId, ...>`, a new narrower type covering just
`segmentSplit`/`clusterBurst`, rather than `Record<AbilityId, ...>` — `spikePierce` and `bounceBoost`
don't spawn split pieces at all, so giving them dummy entries in those tables would be worse than not
covering them: it would look like they use the piece system when they structurally don't.
`triggerAbility()` becomes an exhaustive `switch` on `config.ability`, dispatching to 3 small methods
(`armSpikePierce`, `triggerBounceBoost`, `triggerPieceSplit`) instead of one long function — the 3
ability *shapes* (arm-for-later, instant stat boost, instant multi-piece split) are different enough
that folding all 3 into one function's control flow would hurt, not help, readability.

**Spike Pierce is a 2-phase ability (arm now, resolve later), not an instant effect.** Tapping while
pineapple is in flight sets `spikePierceArmed` data on the fruit and consumes the tap
(`abilityUsedThisFlight = true`), exactly like the existing abilities already consume a tap — but
nothing visible happens yet, because there's nothing to stick to mid-air. The actual stick happens in
`onCollisionStart()`, at the next "qualifying hit" (same `IMPACT_SOUND_SPEED_THRESHOLD` used for the
existing impact-sound check — reused here as "real impact" threshold, not loosely-defined): a collision
with a genuine obstacle or character (has `materialId` or `characterId` data — not the bare ground; see
below) zeroes the fruit's velocity, makes its body static, nudges it a few px toward the target so it
reads as embedded rather than floating exactly at the contact point, and plays a brief scale-pulse
"thunk." The existing destroy-threshold logic (obstacle/character) still runs independently and
unchanged — a Spike Pierce hit can still destroy what it hits; it just also sticks there rather than
bouncing off, win or lose for the target. (A pineapple that survives to hit the bare ground, never
having found a target, never sticks — it just settles normally like any unarmed fruit. "Sticks into
targets" is read literally: a target/obstacle, not the dirt.)

**A stuck pineapple is immediately removed from `inFlightFruits`, not left for the normal settle-timer
path.** The existing settle check (`update()`, body speed < 0.3 for 700ms) is what currently ends an
unarmed fruit's turn, destroying it with a droplet splat. A stuck pineapple is static (speed is always
exactly 0), so it would pass that check on the very next frame regardless of `700ms` — destroying it
with a splat almost immediately, which would undercut "a visible stuck state" (the whole point is that
it stays put and visible, not flickers and vanishes). Removing it from `inFlightFruits` the moment it
sticks both (a) prevents that premature splat-and-destroy, letting the stuck pineapple persist for the
rest of the level as a small static obstacle other fruit can bounce off, and (b) ends the turn
immediately, which is the correct semantics anyway — once stuck, there's nothing more this fruit can do.

**Banana's ability is "Bounce Boost," not the roadmap's "slip hazard."** The roadmap's passive trait
("extra-bouncy") is already fully implemented (Story #36 gave banana the highest restitution of any
fruit, 0.6) — that part needed no new ability at all. The *active*, tap-triggered half the roadmap
floated ("maybe leaves a slip hazard on landing") was explicitly left as this story's call to make
("whether the slip-hazard half is in scope or cut"). Cut: a lasting hazard that affects *later* turns'
fruit would require a whole new hazard-zone system (tracking a persistent area, checking every future
fruit against it, deciding what "slip" even changes physically) that doesn't fit this game's existing
one-fruit-in-flight-at-a-time turn model anywhere else, and is disproportionate scope for half of a
single sp:5 story. Instead, **Bounce Boost**: tapping instantly amplifies the banana's current velocity
(a burst of extra speed plus a slight upward kick) and raises its restitution to 0.9 for the remainder
of the flight, making every subsequent bounce visibly livelier — a third, genuinely distinct ability
*shape* (an instant in-place stat/velocity boost on the one fruit body, no splitting, no sticking),
satisfying "distinct from Spike Pierce and from both existing abilities" without inventing a system this
story doesn't have room for. A small particle burst (reusing the existing `spawnBurst` helper, banana's
own splat tint) marks the activation moment visibly, since the trajectory change alone — while real —
might not read as clearly as the instant multi-piece splits of the existing 2 abilities.

## Technical approach

- `src/abilities.ts`: `AbilityId` becomes `PieceAbilityId | "spikePierce" | "bounceBoost"`, where
  `PieceAbilityId = "segmentSplit" | "clusterBurst"`. `ABILITY_PIECES`/`ABILITY_PIECE_RADIUS` retyped to
  `Record<PieceAbilityId, ...>`; `getAbilityPieces` takes `PieceAbilityId`.
- `src/config.ts`: `pineapple.ability = "spikePierce"`, `banana.ability = "bounceBoost"`.
- `src/scenes/GameScene.ts`:
  - `triggerAbility()` becomes an exhaustive switch dispatching to `armSpikePierce(fruit)`,
    `triggerBounceBoost(fruit)`, or the renamed `triggerPieceSplit(fruit, ability)` (the existing
    segmentSplit/clusterBurst logic, unchanged, just extracted into its own method).
  - `armSpikePierce(fruit)`: sets `fruit.setData("spikePierceArmed", true)`.
  - `triggerBounceBoost(fruit)`: amplifies velocity, raises bounce, spawns a small particle burst.
  - `onCollisionStart()`: after computing `materialId`/`characterId`, an independent check — if the
    hitting fruit has `spikePierceArmed` and the pair qualifies (`materialId || characterId`, speed over
    `IMPACT_SOUND_SPEED_THRESHOLD`) — calls new `stickFruit(fruit, target)`. Existing destroy-threshold
    branches are unchanged below it.
  - `stickFruit(fruit, target)`: idempotent (a `stuck` data flag guards re-entry, since the same stuck
    body can keep generating collision events with later fruit indefinitely); zeroes velocity, sets the
    body static, nudges position toward `target`, plays a scale-pulse tween, and splices the fruit out
    of `inFlightFruits`.

## Functional requirements

- FR-1: Tapping while pineapple is the sole in-flight fruit arms Spike Pierce; the next qualifying hit
  against an obstacle or character sticks the pineapple there (zero velocity, static body) instead of
  it bouncing off, and the stuck state persists (not cleaned up by the normal settle timer).
- FR-2: A Spike-Pierce hit still runs the existing destroy-threshold logic independently — sticking
  doesn't prevent (or require) destroying what was hit.
- FR-3: Tapping while banana is the sole in-flight fruit instantly boosts its velocity and restitution
  for the remainder of the flight, with a visible particle burst at the activation moment.
- FR-4: Orange's Segment Split and Blueberry's Cluster Burst are unaffected by this refactor.

## Non-functional requirements

- NFR-1: `tsc --noEmit` and `npm run build` both pass.
- NFR-2: No regression to any other fruit's physics or any existing level.

## Acceptance criteria

- [x] Pineapple's Spike Pierce: on a qualifying hit, the fruit sticks in place instead of bouncing,
      with a visible stuck state.
      Verified via Playwright: arming via the real `triggerAbility()` tap path, then a qualifying hit
      against a real obstacle leaves the pineapple `stuck: true`, `isStatic: true`, `speed: 0`,
      immediately removed from `inFlightFruits` — and confirmed it's still present/active 1.5s later
      (not swept up by the normal settle-timer, which would otherwise destroy it almost instantly since
      a static body's speed is always 0). Also verified an armed pineapple that only ever touches the
      ground (never a real obstacle/character) does *not* stick — settles normally like any other
      fruit. Screenshot confirms the stuck pineapple visibly freezes at its point of impact while
      ordinary pineapples nearby behave normally.
- [x] Banana has a tap-activated ability distinct from Spike Pierce and from both existing abilities.
      Verified: tapping amplifies velocity (>10% speed increase) and raises restitution to 0.9 on the
      one fruit body — no splitting (unlike Segment Split/Cluster Burst), no sticking (unlike Spike
      Pierce).
- [x] Existing Orange/Blueberry abilities (Story #14) are unaffected.
      Verified: Segment Split still produces exactly 3 pieces, Cluster Burst still produces exactly 5,
      via the same `triggerAbility()` entry point after its refactor into an exhaustive switch.
      `tsc --noEmit` and `npm run build` both pass. No console errors in any test.

## Open questions

None.

## Decision log

**2027-01-04** — Banana's ability is "Bounce Boost" (instant velocity/restitution amplification), not
the roadmap's "slip hazard on landing." The hazard idea was explicitly left open by the issue itself
("whether the slip-hazard half is in scope or cut") and was cut because a hazard persisting into later
turns doesn't fit this game's one-fruit-in-flight-at-a-time model anywhere else, and would need a new
system disproportionate to half of one story. See Data shape section for the full reasoning.

**2027-01-04 (cont'd)** — `AbilityId` split into `PieceAbilityId` (the 2 existing piece-spawning
abilities) plus `spikePierce`/`bounceBoost`, rather than giving the 2 new abilities dummy entries in the
piece tables. `triggerAbility()` rewritten as an exhaustive switch over 3 small methods instead of one
growing function, since the 3 ability shapes (arm-for-later, instant boost, instant split) don't share
meaningful structure beyond "consumes one tap."

**2027-01-04 (cont'd)** — A Spike-Pierce hit sticks the fruit regardless of whether the same hit also
destroys the target it stuck into (the existing destroy-threshold logic runs independently, unaffected).
Considered skipping the stick when the target is destroyed in the same hit — rejected as unnecessary
complexity for a minor cosmetic edge case (a pierced, shattered target's debris clears in 550ms either
way; a stuck fruit floating roughly where it hit reads fine, and "it pierced so hard the target broke"
is a reasonable read too).

**2027-01-04 (cont'd)** — A stuck pineapple is spliced out of `inFlightFruits` immediately rather than
left for the existing settle-timer path, since a static body's speed is always 0 and would otherwise
trigger an almost-immediate splat-and-destroy — exactly the opposite of "a visible stuck state."
