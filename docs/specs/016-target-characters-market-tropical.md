> Epic: #33 · Story: #37

# Target characters: fruit flies & rot/mold

## Scope

Add the 2 new target character types `docs/design/roadmap.md` names for Market/Tropical, reusing
Story #17's existing 2-tier defeat model (`DEFEAT_TIERS`, `getCharacterEffectiveness`) with no third
tier and no change to `GameScene.ts`'s destroy logic.

## Out of scope

- **The Mold King** (Chapter 2 miniboss) — Story #38's job. The roadmap frames it as "an
  authority-figure variant of the rot/mold enemy... reusing Queen Aphid's existing phase-gated model,"
  so this story's base `mold` character is what that miniboss will build on, but the miniboss itself
  (phase gating, unique behavior) is not built here.
- Chapter 2 level content that actually places these characters — Story #41.

## Data shape / decisions

**Tier assignment:**
- **Fruit fly — `soft`.** Mirrors aphid/locust exactly: any real hit destroys it. The roadmap gives no
  reason to treat it differently from Chapter 1's soft-tier bugs.
- **Rot/mold — `armored`.** The roadmap explicitly frames Chapter 2's enemies as "escalating past
  Chapter 1's bugs into actual spoilage" — mold is the tougher half of the pairing (fruit flies are the
  chapter's "soft" bugs, mold is its "armored" escalation), matching how Chapter 1 itself paired
  aphid/locust (soft) with beetle/snail (armored). A visual-only variant of `armored` (same threshold
  and per-fruit multipliers as beetle/snail — no new tuning) rather than a new tier, per the issue's own
  steer against inventing a third tier.

No new `DEFEAT_TIERS` entries or `FRUIT_TIER_EFFECTIVENESS` changes — both new characters reuse the 2
existing tiers exactly as-is.

## Technical approach

- `src/levels/characters.ts`: `CharacterId` gains `"fruitfly"` and `"mold"`; `CHARACTERS` gains both
  (`fruitfly` tier `soft`, `mold` tier `armored`); `VALID_CHARACTER_IDS` extended (this is what
  `levels/types.ts`'s runtime JSON validation already keys off, so no further change needed there).
- `src/art.ts`: `ART_KEYS`/`loadArt`/`CHARACTER_SHARD_COLOR` extended for the 2 new character textures.
- `scripts/generate-art.py`: 2 new `make_fruitfly()`/`make_mold()` generators, following Story #4's
  existing painterly-SVG pattern and reusing its `dot_eyes()` helper where a face reads naturally
  (fruit fly) — mold, being rot/spoilage rather than a creature, gets a fuzzy/blotchy texture instead
  of a face, to read as distinct from every other (creature-like) target character.
- No `GameScene.ts` changes — `buildTargets()`/`destroyEntity()` already key entirely off `CharacterId`
  via `CHARACTERS`/`DEFEAT_TIERS`/`getCharacterEffectiveness`, confirmed by reading both call sites
  before starting this story.

## Functional requirements

- FR-1: Fruit fly and rot/mold exist as real `CharacterId` values usable in a level's `targets`, with
  no schema change needed.
- FR-2: Each has its own illustrated SVG texture, distinct from the other 4 target characters.
- FR-3: Fruit fly destroys at the same threshold/effectiveness as aphid/locust (`soft`); rot/mold
  destroys at the same threshold/effectiveness as beetle/snail (`armored`).

## Non-functional requirements

- NFR-1: No change to any existing character's tier, effectiveness, or `GameScene.ts`'s destroy logic —
  purely additive.
- NFR-2: `tsc --noEmit` and `npm run build` both pass with no errors.

## Acceptance criteria

- [x] Fruit fly and rot/mold target characters exist with a tier assignment and real illustrated art —
      verified in-browser: `fruitfly` tier `soft`, `mold` tier `armored`; both textures load and render
      distinctly (fruit fly as a small winged insect with a face, mold as a faceless spore-blotch, per
      the spec's deliberate no-face decision) alongside the existing 4 characters.
- [x] Both slot into the existing single-hit/multi-hit destroy logic with no changes to that logic
      itself — confirmed by reading `buildTargets()`/`destroyEntity()` before starting (both already
      key entirely off `CharacterId` via `CHARACTERS`/`DEFEAT_TIERS`, needing no edits), and verified
      in-browser that `getCharacterEffectiveness('watermelon', 'mold')` returns the exact same value as
      `getCharacterEffectiveness('watermelon', 'beetle')` (0.75) and fruitfly matches aphid's (1.0),
      confirming both reuse their tier's existing table with no new entries.

## Open questions

None.

## Decision log

**2027-01-02** — Rot/mold is a visual-only variant of `armored` (same threshold/multipliers as
beetle/snail) rather than a new tier. The roadmap's own framing — Chapter 2 "escalating past Chapter
1's bugs into actual spoilage" — reads as a narrative/visual escalation (spoilage looks and feels
tougher/stickier than a bug), not a mechanical one; Story #17's armored tier already models "needs a
heavy fruit" exactly. Inventing a third tier for one character, with no new gameplay behavior attached
to it, would duplicate Story #17's own reasoning for why armored reuses stone's table instead of a
hand-tuned one.
