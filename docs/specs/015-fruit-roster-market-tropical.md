> Epic: #33 · Story: #36

# Fruit roster: Banana/Pineapple/Coconut/Kiwi (physical variety)

## Scope

Add the 4 fruit `docs/design/roadmap.md` reserves for Market/Tropical, extending Story #3/#18's
existing per-fruit model (`src/config.ts`'s `FRUIT_CONFIG`, `src/roster.ts`'s unlock gate) rather than
building new infrastructure. Physical traits only — weight, size, bounciness, and destroy-effectiveness
tuning via the existing material/character tables.

## Out of scope

- Pineapple's Spike Pierce ability and Banana's ability (both Story #40's job — `FruitConfig.ability`
  stays unset for all 4 new fruit this story).
- Chapter 2 level content that actually sequences these fruit into real levels — Story #41.
- Target characters (fruit flies/mold) these fruit will eventually face — Story #37.

## Data shape / decisions

**Physical traits** (`FRUIT_CONFIG`, same shape Story #3 established — `radius`/`density`/
`restitution`/`friction`/`frictionAir`):
- **Banana** — medium size/weight (between orange and watermelon), **bouncy**: the highest
  `restitution` of any fruit yet (roadmap: "extra-bouncy").
- **Pineapple** — medium-heavy, on the large side (roadmap: "spiky" is a visual/identity trait here,
  not a physics one — no ability this story).
- **Coconut** — the heaviest, largest-radius, lowest-restitution fruit yet ("very heavy, hard shell,
  near-immune to bounce" — roadmap). Low restitution means it stops dead on impact instead of
  bouncing through multiple obstacles, which is what makes it "need a precise hit" in practice, without
  inventing a new mechanic for that phrase.
- **Kiwi** — the smallest, lightest, fastest (lowest `frictionAir`) fruit yet, explicitly mirroring
  Blueberry's "tiny/agile" role from Chapter 1 (roadmap), given its own distinct numbers rather than a
  literal copy.

**Destroy-effectiveness tuning** (extends `FRUIT_MATERIAL_EFFECTIVENESS` in `materials.ts` and
`FRUIT_TIER_EFFECTIVENESS` in `characters.ts`, same multiplier model Story #15/#37's armored-tier table
already use):
- Coconut gets **no entries in either table** (defaults to 1.0 everywhere) — the single best
  all-around destroyer, reflecting "very heavy, hard shell" needing no discount, the same modeling
  choice Story #35 made for why *glass* needs no entries (the trait has no real in-practice exception
  to tune), just at the opposite end of the power scale.
- Banana and Pineapple get entries scaled near Orange's existing row (both "medium" weight class),
  Pineapple tuned stronger than Banana (heavier) but below Coconut.
- Kiwi's entries sit close to Blueberry's (same agile niche by design), not identical, so it reads as
  its own fruit rather than a reskin.

**Roster unlock gates** (`FRUIT_UNLOCK_GATE` in `roster.ts`): all 4 new fruit gate on `"level-10"`
(Chapter 1's finale) rather than individual Chapter 2 level ids. Chapter 2 currently has no real level
ids yet — `chapters.ts`'s `chapter-2` entry is Story #34's empty-`levelIds` placeholder, and real ids
are Story #41's job, not yet merged to `develop` as of this story. Gating on fabricated Chapter-2-shaped
ids (e.g. `"level-11"`) would risk silently breaking once Story #41 picks real ones. Gating on
Chapter 1's last level instead mirrors `isChapterUnlocked`'s own rule (Story #34) for "you've reached
Chapter 2" and unlocks all 4 together rather than progressively — a known simplification, not a design
goal; see Decision log.

## Technical approach

- `src/config.ts`: `FRUIT_CONFIG` gains `banana`/`pineapple`/`coconut`/`kiwi` entries (no `ability`
  field on any — Story #40's job).
- `src/levels/types.ts`: `FruitType` extended with the 4 new ids; `VALID_FRUIT_TYPES` extended (this is
  what level-JSON validation already keys off, so no further change needed there).
- `src/levels/materials.ts` / `src/levels/characters.ts`: effectiveness tables extended per the Data
  shape section.
- `src/roster.ts`: `FRUIT_UNLOCK_GATE` gains the 4 new entries (all `"level-10"`); `ROSTER_ORDER`
  appends them after Blueberry, in the roadmap's own table order (Banana, Pineapple, Coconut, Kiwi).
- `src/art.ts`: `ART_KEYS`/`loadArt`/`FRUIT_SPLAT_COLOR` extended for the 4 new fruit textures.
- `scripts/generate-art.py`: 4 new `make_banana()`/`make_pineapple()`/`make_coconut()`/`make_kiwi()`
  generators, following Story #4's existing painterly-SVG pattern (gradients + a couple of identity
  details — banana's curve and stem, pineapple's spiky crown and diamond-pattern rind, coconut's hairy
  brown husk with 3 eye-dots, kiwi's fuzzy skin + cross-section seed ring if sliced, or a simple fuzzy
  oval if not — decision made during implementation, see Decision log for which).
- No `GameScene.ts`/`LevelSelectScene.ts` changes needed — both already iterate generically over
  `FruitType`/`FRUIT_CONFIG`/`getRosterOrder()` with no hardcoded fruit list (confirmed by reading both
  files before starting this story).

## Functional requirements

- FR-1: Banana, Pineapple, Coconut, and Kiwi exist as real `FruitType` values usable in a level's
  `fruitSequence`, with no schema change needed.
- FR-2: Each has its own illustrated SVG texture, distinct from the other 9 fruit.
- FR-3: Coconut has the lowest restitution and largest radius of any fruit; Banana has the highest
  restitution; Kiwi has the smallest radius and lowest frictionAir.
- FR-4: Each has distinct fruit-vs-material and fruit-vs-armored-character effectiveness values
  (or, for Coconut, a deliberate absence of any discount) per the Data shape section.
- FR-5: All 4 appear in `getRosterOrder()` and are locked (gray circle) until `level-10` is completed,
  then unlocked (real icon), matching Chapter 1's existing fruit-unlock visual model exactly.

## Non-functional requirements

- NFR-1: No change to any existing fruit's `FruitConfig`, material effectiveness, or character
  effectiveness — purely additive.
- NFR-2: `tsc --noEmit` and `npm run build` both pass with no errors.

## Acceptance criteria

- [x] All 4 fruit have distinct physical traits (weight/size/bounciness) per the roadmap's notes —
      verified in-browser: Coconut is the largest-radius, lowest-restitution fruit in the game (32,
      0.08, vs. Watermelon's 30, 0.15); Banana has the highest restitution (0.6); Kiwi is among the
      smallest/fastest (radius 10, frictionAir 0.0075).
- [x] Each has real illustrated art, not a placeholder shape — verified visually via screenshot: all 9
      fruit render distinctly (banana's curve, pineapple's spiky crown, coconut's hairy husk with
      3-dot face, kiwi's small fuzzy body).
- [x] Each is gated into the roster via progression, consistent with Chapter 1's fruit-unlock model —
      verified in-browser: all 4 render as locked gray circles with a fresh profile, and unlock to
      their real icon after `level-10` earns a star, without affecting Chapter 1's own fruit gates
      (watermelon/orange/blueberry correctly stayed locked in the same test, since their individual
      gate levels weren't completed).

## Open questions

None.

## Decision log

**2027-01-02** — All 4 new fruit gate on Chapter 1's last level (`"level-10"`) rather than individual
Chapter 2 level ids, since Chapter 2 has no real levels yet (Story #41's job, not yet merged). This
means all 4 unlock together the moment Chapter 2 itself unlocks, rather than progressively across
Chapter 2 the way Watermelon/Orange/Blueberry progressively unlocked across Chapter 1. Flagging this as
a known simplification worth revisiting once Story #41 lands real Chapter 2 level ids — at that point,
spreading these 4 gates across Chapter 2's own pacing (mirroring the roadmap's stated Chapter 1 pacing
notes) would be a small, low-risk follow-up, not a redesign.

**2027-01-02 (cont'd)** — Coconut gets no entries in either effectiveness table (defaults to 1.0
everywhere), making it strictly the best all-around destroyer in the roster. This is a deliberate
power-curve choice for a fruit the roadmap describes as "very heavy, hard shell" with no stated
weakness — its actual in-play limitation comes from its low restitution (can't bounce through a chain
of obstacles the way a bouncier fruit can), not from needing a harder hit on any one obstacle, so no
effectiveness discount models anything real.

**2027-01-02 (cont'd) — merge-conflict follow-up:** Story #35 (obstacle materials) merged to `develop`
before this story did, adding `metal`/`basket` columns to `FRUIT_MATERIAL_EFFECTIVENESS` for the 5
existing fruits. Resolving the resulting merge conflict, Banana/Pineapple/Kiwi were given `metal`/
`basket` entries too (previously only `wood`/`terracotta`/`stone` existed for them, since this story
was written before Story #35 existed on `develop`), following the exact same row-relationship each
fruit already established against wood/terracotta/stone — e.g. Banana's metal/basket sit at the same
relative position below Orange's that its wood/terracotta/stone values already did. Coconut still gets
no entries in any column, consistent with its existing no-discount decision above.
