> Epic: #33 · Story: #38

# Chapter 2 miniboss: The Mold King

## Scope

Give Chapter 2 a finale miniboss, **The Mold King**, by building a generic phase-gated + multi-hit
boss mechanic and applying it to Mold King — and, per a scope expansion confirmed with Tyler during
this story (see Decision log), retrofitting it into Chapter 1's existing `level-10` for **Queen Aphid**
too.

## Why this story's scope expanded

This story's issue was written assuming Queen Aphid's "phase-gated + multi-hit" finale mechanic already
existed in code from Chapter 1 (Story #17), ready to reuse. It doesn't. Before writing any code, a
repo-wide search confirmed:
- No `queen`/boss character exists anywhere in `characters.ts`.
- `level-10.json` (Chapter 1's actual current finale) uses 4 perfectly ordinary targets (`locust`,
  `aphid`, `beetle`, `snail`) — no multi-hit, no phase gate, no boss at all.
- Story #17's original GitHub issue (what actually shipped as Chapter 1's target-characters work) never
  mentions Queen Aphid or a boss mechanic.
- The M1 milestone review (written this session, before this gap was found) incorrectly stated M1
  shipped with 0 carried-over scope.

Queen Aphid turns out to be a `docs/design/roadmap.md` narrative/planning concept that was never
actually turned into a story or built. Tyler confirmed (via AskUserQuestion) building the mechanic
generically now and retrofitting Queen Aphid into `level-10`, rather than leaving Chapter 1's finale
mechanic-less and only building this for Mold King.

## Out of scope

- Mold King's actual finale level (structure + placement in a real Chapter 2 level) — Chapter 2 has no
  levels yet (`chapter-2`'s `levelIds` is still Story #34's empty placeholder); that's Story #41's job,
  using the character/mechanic this story provides. This mirrors the issue's own original scoping note,
  just for Mold King specifically — Queen Aphid's retrofit is different because `level-10` already
  exists.

## Data shape / decisions

**Multi-hit, parametrized by character, not boss-specific:** `CharacterDef` gains an optional
`hitsToDefeat?: number` (undefined = 1, today's existing one-hit-and-done behavior for every current
character). This is a property of the *character definition*, not a separate boss system — confirmed
general enough per the issue's own ask ("confirm whether that logic is general enough to parametrize by
character, or needs a small generalization").

**Phase-gating is explicit game logic, not implicit level geometry.** A boss target is flagged
`isBoss: true` on its `TargetSpec`; obstacles that must be cleared first are flagged `isGuard: true` on
their `ObstacleSpec`. `GameScene` tracks a `guardRemaining` counter (incremented per `isGuard` obstacle
at level load, decremented whenever one is destroyed); a boss target's hits don't count *at all* while
`guardRemaining > 0`. Considered instead just physically placing guard obstacles in front of the boss
and relying on level geometry to block reach — rejected because it only *probably* works depending on
exact placement/angles, where the roadmap's "exposed and vulnerable to hits" phrasing describes a
guaranteed state transition, not an incidental one. A future level designer (Story #41, or anyone
editing `level-10`) shouldn't have to get placement pixel-perfect for the mechanic to hold.

**Queen Aphid keeps aphid's `soft` tier; Mold King keeps mold's `armored` tier — both get
`hitsToDefeat: 3`.** Considered giving both bosses a uniform tough-tier to read as "clearly a boss
fight" — rejected because it would make Queen Aphid mechanically identical to Mold King (just a reskin),
and contradicts "an authority-figure variant of the common aphid enemy" (roadmap), which implies the
same underlying toughness, just requiring sustained effort (several solid hits) rather than becoming
individually harder to hit. Keeping each boss's base tier means Queen Aphid is an easier-per-hit,
volume fight (any real hit counts, just need 3) while Mold King is a genuinely tougher fight
(armored-tier per hit *and* 3 of them) — a meaningful difference between the two boss encounters, not
just two reskins of the same fight. `hitsToDefeat: 3` (not 2 or 5) is picked as a clean middle value:
enough to feel like a sustained fight distinct from every regular target (which all die in 1), not so
many it becomes tedious over a single level's limited fruit allotment.

**No new sound or destroy-FX asset for a sub-lethal hit.** A hit that brings a boss from N remaining to
N-1 (but doesn't defeat it) plays the existing impact sound (already fires on any hit above the speed
threshold, unconditional on destruction) and a brief non-destructive scale-pulse tween, giving clear
"that counted" feedback without needing new art or sound just for this story.

## Technical approach

- `src/levels/characters.ts`: `CharacterDef` gains `hitsToDefeat?: number`. New `queenAphid` (`tier:
  "soft"`, `hitsToDefeat: 3`, radius 28 — larger than aphid's 20) and `moldKing` (`tier: "armored"`,
  `hitsToDefeat: 3`, radius 36 — larger than mold's 28) entries. `VALID_CHARACTER_IDS` extended.
- `src/levels/types.ts`: `ObstacleSpec` gains optional `isGuard?: boolean`; `TargetSpec` gains optional
  `isBoss?: boolean`. Validators updated to accept-if-present, same pattern as `starThresholds`.
- `src/scenes/GameScene.ts`:
  - New `private guardRemaining = 0` (reset in `create()`).
  - `buildObstacles()`: an `isGuard` obstacle increments `guardRemaining` and tags `isGuard` data.
  - `buildTargets()`: an `isBoss` target tags `isBoss` data and seeds `hitsRemaining` from
    `character.hitsToDefeat ?? 1`.
  - `destroyEntity()`: decrements `guardRemaining` when the destroyed entity was tagged `isGuard`.
  - `onCollisionStart()`'s character branch: a boss target's hits are ignored entirely while
    `guardRemaining > 0`; once exposed, a qualifying hit calls new `registerBossHit()` instead of
    `destroyEntity()` directly.
  - New `registerBossHit()`: debounces duplicate same-impact collision events the same way
    `destroyEntity()` already does (a short per-target cooldown, mirroring `IMPACT_SOUND_COOLDOWN_MS`'s
    existing reasoning), decrements `hitsRemaining`, and either plays a scale-pulse tween (hit landed,
    not defeated) or calls `destroyEntity()` (hit landed, defeated).
- `src/art.ts` + `scripts/generate-art.py`: new `queenAphid`/`moldKing` textures — both a larger,
  crowned variant of their base creature's existing art (aphid/mold respectively), reusing each base
  generator's shape/gradient approach rather than designing an unrelated look.
- `src/levels/level-10.json`: retrofit. The existing plain `aphid` target becomes `queenAphid`
  (`isBoss: true`), repositioned to the finale (far-right) slot; `beetle`/`snail` shift to fill the
  vacated middle positions; 2 new obstacles (reusing the existing `stone` material/`crate` shape — no
  new obstacle art needed) are added as her `isGuard` pair, stacked in front of/behind her position.
  `fruitSequence` grows from 7 to 9 fruit to account for 2 extra obstacles plus 2 extra required hits
  on the boss; no explicit `starThresholds` override needed since the default formula
  (`levels/stars.ts`) scales with `fruitSequence.length` automatically.

## Functional requirements

- FR-1: The Mold King exists as a `CharacterId` with its own art, visually distinct from the regular
  `mold` target (same family, larger, crowned).
- FR-2: Queen Aphid exists as a `CharacterId` with its own art, visually distinct from the regular
  `aphid` target (same family, larger, crowned).
- FR-3: A boss target ignores all hits while any of its level's `isGuard` obstacles remain; once all are
  destroyed, hits register normally against its tier's existing threshold/effectiveness.
- FR-4: A boss target requires `hitsToDefeat` qualifying hits (not 1) before it is actually removed and
  counted against `targetsRemaining`.
- FR-5: `level-10` (Chapter 1's finale) now has a working Queen Aphid boss fight: regular targets first,
  then her guard obstacles, then the multi-hit boss herself.
- FR-6: No change to any non-boss character's destroy behavior (still exactly 1 qualifying hit).

## Non-functional requirements

- NFR-1: No regression to Chapter 1's non-finale levels, or to any of Chapter 1's 4 existing non-boss
  target characters.
- NFR-2: `tsc --noEmit` and `npm run build` both pass with no errors.

## Acceptance criteria

- [x] The Mold King exists as a character with its own art, distinct from the regular rot/mold enemy.
      Verified: `moldKing` in `characters.ts` (tier `armored`, `hitsToDefeat: 3`, radius 36 vs mold's
      28), own texture `char-mold-king.svg` (larger crowned blob variant), confirmed loaded
      (`scene.textures.exists('art-char-mold-king')`) and rendered distinctly next to the regular mold
      in a Playwright screenshot.
- [x] The Mold King requires clearing a guard structure before being exposed, then multiple solid hits
      to defeat — same pattern as Queen Aphid.
      Verified generically (mechanic is not boss-specific) via Playwright with real Matter physics: a
      synthetic `moldKing` boss ignored a qualifying watermelon hit while `guardRemaining > 0`
      (`hitsRemaining` stayed 3, `active` stayed true); after the guard obstacle was destroyed
      (`guardRemaining` → 0), 3 successive qualifying hits brought `hitsRemaining` 3→2→1→destroyed
      (`active: false`), with `targetsRemaining` decrementing exactly once, on the final hit only.
- [x] No regression to Queen Aphid's existing finale behavior in Chapter 1.
      (In practice: Queen Aphid's finale behavior didn't exist before this story — this criterion is
      satisfied by building it correctly now and confirming no regression to Chapter 1's other content.)
      Verified: retrofitted `level-10.json` loads with `targetsRemaining: 4`, `guardRemaining: 2`,
      `fruitSequence` length 9, and a `queenAphid` boss target (`hitsRemaining: 3`) — confirmed via
      Playwright plus a layout screenshot showing locust/beetle/snail/queenAphid and the 3 original +
      2 new guard obstacles all correctly positioned. No console errors in any test. `tsc --noEmit` and
      `npm run build` both pass.

## Open questions

None — the one open question (how to handle Queen Aphid's nonexistence) was resolved with Tyler before
implementation; see "Why this story's scope expanded" above.

## Decision log

**2027-01-02** — Discovered Queen Aphid's mechanic was never built (roadmap-only concept), flagged it
to Tyler before writing code, and proceeded per his choice to build the generic mechanic now and
retrofit `level-10`. See "Why this story's scope expanded" above for the full investigation.

**2027-01-02 (cont'd)** — Phase-gating is explicit `isBoss`/`isGuard` game-logic data, not implicit
level-geometry blocking. See Data shape section for the full reasoning.

**2027-01-02 (cont'd)** — Queen Aphid keeps `soft` tier, Mold King keeps `armored` tier (both add
`hitsToDefeat: 3`), rather than unifying both bosses onto one "boss tier." See Data shape section.
