# Fruit Flinger — Roadmap

Living vision/scope document. Updated whenever the plan materially changes. GitHub issues are the
source of truth for day-to-day status (board, labels, milestones); this doc is the narrative context
that ties them together and explains *why*, so a future session (or future Tyler) doesn't have to
re-derive it from scratch.

## Vision

An Angry-Birds-style physics slingshot game, built for iOS Safari as an installable home-screen PWA.
Fruit, not birds: each fruit type has a distinct physical personality (weight, size, bounciness, and for
some, a special ability), launched at obstacle structures guarding targets, across a sequence of
themed chapters.

## World & Story

**Antagonist faction: "The Spoilers"** — bugs/pests and mold/rot are framed as one unified villain
faction rather than unrelated hazards, giving the whole game a consistent villain identity across
chapters. Decided 2026-12-26.

**Chapter 1: The Garden / Orchard** — where the fruit actually grows. Chosen as the opening chapter
because it's the most intuitive starting point (fruit defending its own turf), keeps the enemy roster
approachable (bugs read lighter than mold to open on — mold is saved for later chapters), and the
current placeholder art (sky-blue background, green ground, brown crates) already reads as a garden
with zero rework needed.

- **Enemies (target characters, Story #17):** aphids (common/weak), beetles (armored, needs a
  heavier fruit), locusts/grasshoppers (mobile), garden snail/slug (hides in a shell — natural fit for
  "needs the right fruit to crack open"). **Defeat model, kept simple for MVP: two tiers, not four
  individual rules** — aphids and locusts are "soft" (any hit destroys them), beetles and snails are
  "armored" (need a heavy fruit, e.g. Watermelon, to crack). Full 4-way differentiated behavior (locusts
  actually hopping/moving, snails retreating into their shell) is a plausible later-pass enhancement,
  not MVP scope.
- **Chapter miniboss:** **Queen Aphid** — a tougher, authority-figure variant of the common aphid
  enemy, as the finale of the chapter's last level. Reuses an existing enemy concept rather than
  inventing a disconnected new creature.
- **M2 status (2027-01-01): Chapter 2 is no longer concept-only.** It's now an active epic (#33) with
  its own milestone — see the Issue map below. The "Future chapters" section right below is kept as
  written (it's still the source narrative concept), but status lives in the epic/stories, not here.
- **Obstacle materials:** chosen to fit the setting, not a fixed universal list — materials can and
  should vary per chapter (see Obstacle plan below). For the Garden/Orchard: **wood** (fences, crates),
  **stone** (garden walls, rocks), and **terracotta/clay** (flower pots) — all plausible things you'd
  actually find in a garden.

**Future chapters (concept only, not spec'd):** once Chapter 1 proves out the level/chapter pipeline,
two settings have enough rough shape to plan around (tied to where their reserved fruit — see below —
narratively unlock), plus two that remain pure placeholders:

- **Market / Tropical** — enemies are **fruit flies and rot/mold** (escalating past Chapter 1's bugs
  into actual spoilage, the other half of "The Spoilers" identity). Obstacle materials: **glass jars &
  jarred preserves** (fragile, shatters — a new material not in Chapter 1), **wood crates & shipping
  pallets** (reuses wood in a new context), **woven baskets** (softer tumble-collapse, less "crack" than
  wood), and **metal market-stall framework** (a new top-tier durability material, tougher than
  Chapter 1's stone). **Miniboss: The Mold King** (named 2027-01-01) — an authority-figure variant of
  the rot/mold enemy, same relationship Queen Aphid has to the common aphid; reuses Queen Aphid's
  phase-gated + multi-hit finale mechanic rather than a new boss-fight system.
- **Pantry / Spice** — enemies are **moths and weevils** (classic dry-goods pantry pests). Obstacle
  materials: **cardboard/cereal boxes** (weakest material yet, crushes easily), **glass spice jars**
  (reuses glass from Market in a new context), **wooden shelving/racks** (wood again, toppling shelf
  units), and **metal canisters/tins** (a mid-tier durability option between cardboard and glass).
- **Fridge** and **Picnic/Backyard** remain pure placeholders — no enemy/material brainstorming done yet
  (candidates noted only: Fridge = frost-mold/ice-cold palette; Picnic/Backyard = ants, wasps).

All of this is still concept-only, not committed design — exact level/structure content gets decided
when each chapter is actually picked up for real.

**Fruit flavor: vitamins.** Every fruit in the roster gets a one-line vitamin-themed flavor note (e.g.
"Vitamin C — citrus burst") regardless of whether it has an active special ability — keeps the health
angle present as charm/flavor text rather than a lecture, and doesn't require every fruit to also carry
a unique gameplay-affecting power.

**Fruit unlocks span chapters, not just Chapter 1.** Originally the full draft roster was going to unlock
entirely within Chapter 1, but that front-loads every new fruit into the opening chapter and leaves
nothing new to unlock afterward. Instead, each chapter introduces its own themed subset of fruit — tied
narratively to what you'd actually find in that chapter's setting — so the "new fruit" drip continues
across the whole game, not just the first chapter. Grape was cut from the original 12-fruit draft (it
duplicated Blueberry's cluster-throw idea with no clear differentiation — simpler to keep one
cluster-type fruit than invent a second).

**Chapter 1 (Garden/Orchard) roster — 5 fruits**, all things you'd plausibly grow in a backyard garden
or orchard:

| Fruit | Trait | Ability idea (grounded in the real fruit) |
|---|---|---|
| Watermelon | Heavy hitter | — (already built) |
| Lemon | Light, simple | — (already built, starter) |
| Strawberry | Light, simple | Second starter fruit |
| Orange | Medium | **Segment Split** — splits into 3 wedges mid-flight |
| Blueberry | Tiny, clustered | Thrown as a multi-berry cluster (several small impacts at once) |

**Chapter 1 unlock order** (for whatever the final level count within 6–10 turns out to be): Lemon +
Strawberry available from level 1 (starters), Watermelon unlocks level 2, Orange unlocks around the
chapter's midpoint, Blueberry unlocks a level or two after that — all 5 available well before the
Queen Aphid finale so the player has the full Chapter 1 kit for the miniboss fight.

**Future chapters — reserved fruit, concept only (not spec'd):**

| Chapter (concept) | Fruit | Trait | Ability idea |
|---|---|---|---|
| Market / Tropical | Banana | Medium, bouncy | Extra-bouncy; maybe leaves a slip hazard on landing |
| Market / Tropical | Pineapple | Medium-heavy, spiky | **Spike Pierce** — sticks into targets instead of bouncing off |
| Market / Tropical | Coconut | Very heavy, hard shell | Near-immune to bounce, needs a precise hit to crack |
| Market / Tropical | Kiwi | Small, fast | Fills the "fast/agile" niche |
| Pantry / Spice | Avocado | Dense, soft | Satisfying heavy "splat" on impact (mostly visual/flavor) |
| Pantry / Spice | Chili Pepper | Spicy (stretch — botanically a fruit) | **Heat Burst** — small explosion/fire effect on impact |
| Fridge / Picnic | *(open)* | — | Reserved slot for new fruit ideas, not the recycled 12 |

These four exotic/imported fruits (banana, pineapple, coconut, kiwi) never fit "grew in your backyard"
anyway, so holding them for a Market/Tropical-themed chapter gives them a narrative home instead of
diluting Chapter 1. Same logic for Avocado/Chili fitting a Pantry/Spice setting. This table is a rough
placeholder for *pacing*, not a committed design — exact chapter content gets decided when each chapter
is actually picked up.

## What "MVP" means now

The original MVP ("prove the slingshot mechanic, one level, one fruit, placeholder art") is done —
that was Story #2, closed. Scope has grown: Tyler wants a genuinely playable first chapter before
calling it MVP, decided 2026-12-25. **MVP now means:**

- A full first chapter: **6–10 levels**, data-driven (see below), with a real difficulty curve.
- A **varied fruit roster for Chapter 1** (5 fruits — see World & Story): physical trait variety
  (weight/size/bounciness) and, for some fruits, a tap-to-activate special ability mid-flight (splits,
  speed-boost, sticks-on-impact, etc.). The full large/varied roster vision (8–12+ fruits) still stands,
  but now spans multiple chapters rather than landing entirely in Chapter 1 — see World & Story.
- **Varied obstacles**: multiple materials, chosen per chapter to fit its setting (see World & Story —
  Chapter 1 uses wood/stone/terracotta) with different durability and different effectiveness per fruit
  type, multiple structural arrangements (towers, bridges, see-saws), and dedicated **target
  characters** distinct from the structural blocks protecting them (an Angry-Birds-pig equivalent —
  something specific to pop, not just a pile of crates to flatten; for Chapter 1 these are the garden
  pests — see World & Story).
- **Progression**: a 1–3 star rating per level based on performance, chapter unlock gating (clear
  enough of chapter N to open chapter N+1), and fruit unlock gating (some roster fruits start locked).
- **Basic sound effects** (launch, impact, destroy). No music yet.
- **Placeholder art stays placeholder for MVP.** Real illustrated art and destruction/splatter
  animations are explicitly deferred — see Post-MVP below. Shipping the full chapter's mechanics,
  content, and progression matters more right now than how it looks.
- **Trajectory arc preview while aiming** (already filed as Story #10, independent of everything above).

## Fruit roster plan

Target for MVP (Chapter 1): the **5-fruit Chapter 1 roster** in World & Story (up from the current
watermelon + planned lemon). The full 8–12+ roster vision still stands but now spans future chapters —
see World & Story's "Future chapters — reserved fruit" table. Split into two concerns, tracked as
separate stories since they're different kinds of work:

- **Physical variety** — weight, size, bounciness/restitution. Extends the existing
  `src/config.ts` per-fruit table approach from Story #3 (trimmed to just this scope — see below).
- **Special abilities** — a subset of the roster gets a tap-mid-flight power (exact list of abilities
  and which fruits get them is a decision for that story, not locked in now).

## Obstacle plan

Three independent axes of variety, each its own story so they can be built and tuned separately:

- **Material & durability** — materials are chosen per chapter to fit its setting rather than a fixed
  universal list (Chapter 1: wood/stone/terracotta — see World & Story), each with an HP/durability
  value and a fruit-type effectiveness relationship (e.g. a heavy fruit shrugs off wood but a special
  high-penetration fruit is what cracks stone).
- **Structural variety** — towers, bridges, see-saws, stacked pyramids: arrangements that make Matter.js
  physics collapses look and feel different from level to level, beyond "pyramid of crates." For Chapter
  1 specifically: **garden fences/trellises** (wood, thin lattice — easy to snap through), **stacked
  terracotta pots** (fragile tower/pyramid shapes), **stone garden walls/raised beds** (tougher barriers
  needing a heavy fruit), and **wheelbarrows/garden carts** (a tippable, see-saw-like counterweight
  obstacle — hit one side, the other side drops/launches something).
- **Target characters** — a specific thing the player is actually trying to hit/pop in each level,
  separate from the structural blocks defending it. Gives levels a clear win-condition object, not just
  "destroy everything."

## Level & chapter system

**Decision: data-driven (JSON/config), not hardcoded per-level code.** With 6–10 levels for the first
chapter alone and more chapters planned, hardcoding each level as bespoke TypeScript (today's approach
for the single MVP level) would get unwieldy fast and make every future level/chapter a code change
instead of a content change. A level becomes a data file describing obstacle placements/types, target
character(s), and fruit allotment; the engine reads it and builds the scene generically. This is the
first piece of real infrastructure work and should land **before** the fruit-roster and obstacle-variety
stories, since they both need a level format to slot into.

On top of the level data format: a chapter groups a sequence of levels, and a level-select flow lets the
player see/choose levels within an unlocked chapter.

### Level design & pacing

**Level count stays flexible within 6–10** rather than pinned to an exact number — build the data-driven
level format first, then add levels until Chapter 1 feels complete, instead of committing to a number
before any level exists.

**Star rating = fruit efficiency**, the classic Angry Birds model: clear all target characters using as
few fruit as possible. Each level's data defines its own star thresholds (e.g. "3 stars if cleared using
≤3 of your 5 fruit, 2 stars if ≤4, 1 star for any clear") rather than a single global rule, since the
right thresholds depend on that level's own fruit allotment and difficulty.

**Fruit allotment is a fixed sequence per level**, defined in the level's data (e.g. "2 Lemons, then
Watermelon, then Orange, then Blueberry") — not a budget the player freely picks from their unlocked
roster. This is what makes the fruit-efficiency star model meaningful as a designed puzzle (the designer
controls exactly what tools the player has and in what order), consistent with how the original Angry
Birds and the game's existing watermelon-only level already work. It does mean every level needs its
fruit sequence hand-tuned as part of building it — accepted as part of the cost of the data-driven
format, not worked around.

**What makes levels feel distinct from each other** (not just "the same layout, more HP"): every level
should vary along some mix of these four axes, all already-planned stories:
- **Target placement/protection** (how exposed vs. shielded targets are — open shots vs. bank shots)
- **Obstacle material mix** (ratio of wood/stone/terracotta — "mostly fragile" vs. "mostly tough" levels)
- **Structural arrangement** (towers, bridges, see-saws, pyramids — Story #16)
- **Enemy composition** (which/how many of the 4 target characters — Story #17)

A level doesn't need to vary all four at once, but no two levels in the chapter should feel identical
across all of them — that's the actual design discipline for Chapter 1's content, not just "level 5 has
more HP than level 4."

**Queen Aphid miniboss finale** is phase-gated **and** multi-hit: the level first requires clearing her
own guard structure (she starts shielded/inaccessible, same "destroy the structure" gameplay as any
level), and once exposed she needs **multiple solid hits** before she's actually defeated — not a
one-shot kill like a regular aphid. This combines structural destruction and a sustained boss fight in
one level, giving the chapter's last level a real "finale" feel distinct from every level before it. This
is new scope for Story #17 (target characters) beyond a regular enemy's single-hit destroy logic.

## Progression & unlocks

One system, three visible effects (kept as a single story since they share the same underlying
"stars earned" data rather than being independent subsystems):
- Star rating (1–3) per level, based on **fruit efficiency** (fewer fruit used to clear = more stars —
  see Level design & pacing above). Thresholds are defined per-level in that level's data.
- Chapter N+1 unlocks once enough of chapter N is cleared.
- Some fruits in the roster unlock via progression rather than being available from the start (per
  chapter — see World & Story's Chapter 1 unlock order and future-chapter fruit reservations).

## Audio

Basic sound effects (launch, impact, destroy) are in MVP scope. Background music and chapter-specific
audio themes are explicitly **not** — deferred to a future story once there's more than one chapter's
worth of content to score.

## Post-MVP (deferred, not forgotten)

- ~~**Real art pass**~~ **Done (2027-01-01)** — Story #4 shipped within M1 itself rather than staying
  deferred: painterly/illustrated art replacing every placeholder shape, plus destruction/splatter
  animations for fruit impact and obstacle destruction.
- ~~**More chapters beyond the first.**~~ **Superseded 2027-01-01** — M1 proved out the data-driven
  level pipeline, so Chapter 2 (Market/Tropical) is now an active epic (#33), not a deferred concept.
  See Issue map below.
- **Background music / fuller audio design**, once there's more content to justify it.
- Anything not listed above (multiplayer, monetization, native App Store distribution beyond the PWA)
  is out of scope and undecided — not rejected, just not part of any current plan.

## Recommended build order

Tyler asked for a recommendation rather than deciding this directly. Rationale below; order is advisory,
not a hard gate — reprioritize anytime based on what's actually most interesting/valuable to build next.

1. **Data-driven level & chapter system** (infrastructure) — everything else slots into this; building
   it last would mean retrofitting hardcoded content into a data format after the fact.
2. **Obstacle material variety & durability** — level data format needs to reference *some* obstacle
   types; stand up the material/durability model early so later level content can use it.
3. **Fruit roster: physical variety** — immediately visible/fun, and needed before level data can
   reference a real fruit list per level.
4. **Obstacle structural variety** and **target characters** — now that materials exist, vary how
   they're arranged and add a real win-condition object per level.
5. **Fruit special abilities** — layers on top of the already-expanded roster.
6. **Progression & unlocks** — needs levels, chapters, and a real fruit roster to actually gate.
7. **Basic sound effects** — low-risk, can land anytime; doesn't block or get blocked by anything above.
8. **Trajectory arc preview** (Story #10) — fully independent, can be picked up in parallel with any of
   the above whenever it's convenient.
9. *(Post-MVP)* Real art/animation pass, once the chapter's mechanics and content are solid. **Done —
   see Issue map.**

## Issue map

**M1 (closed 2027-01-01 — see `docs/milestone-reviews/m1-playable-slingshot-demo.md`):**

| # | Type | Title | Status at time of writing |
|---|------|-------|---------------------------|
| 1 | Epic | Fruit Flinger MVP | Closed |
| 2 | Story | Core slingshot mechanic (single level) | Done |
| 3 | Story | Fruit roster: physical variety | Done |
| 4 | Story | Painterly art pass (+ destruction/splatter animation) | Done |
| 5–8 | Bug | Playtest bugfixes | Done |
| 9 | PR | Playtest bugfixes | Merged |
| 10 | Story | Trajectory arc preview while aiming | Done |
| 11 | Task | This roadmap doc | Done |
| 12 | Story | Data-driven level & chapter definitions | Done |
| 13 | Story | Chapter structure & level-select flow | Done |
| 14 | Story | Fruit special abilities | Done |
| 15 | Story | Obstacle material variety & durability | Done |
| 16 | Story | Obstacle structural variety | Done |
| 17 | Story | Target characters | Done |
| 18 | Story | Progression & unlocks (stars, chapter/fruit gating) | Done |
| 19 | Story | Basic sound effects | Done |

**M2: Chapter 2 — Market/Tropical (filed 2027-01-01):**

| # | Type | Title | Status at time of writing |
|---|------|-------|---------------------------|
| 33 | Epic | Chapter 2: Market/Tropical | Open, Backlog |
| 34 | Story | Chapter navigation & unlock gating | Backlog |
| 35 | Story | Obstacle materials: glass, market-metal, woven baskets | Backlog |
| 36 | Story | Fruit roster: Banana/Pineapple/Coconut/Kiwi (physical variety) | Backlog |
| 37 | Story | Target characters: fruit flies & rot/mold | Backlog |
| 38 | Story | Chapter 2 miniboss: The Mold King | Backlog |
| 39 | Story | Obstacle structural variety: Market/Tropical | Backlog |
| 40 | Story | Fruit special abilities: Spike Pierce (pineapple) + Banana's ability | Backlog |
| 41 | Story | Chapter 2 level content (6-10 levels) | Backlog |

## Decision log

**2026-12-25** — Tyler asked to flesh out the full feature set and define real MVP scope before
continuing into more issue-by-issue work, via a round of multiple-choice clarifying questions:

- MVP scope: full first chapter (6–10 levels), not just the single proven-mechanic level.
- Fruit roster: large and varied (8–12+), mixing physical traits and special abilities.
- Obstacles: material variety + structural variety + dedicated target characters (all three).
- Levels: themed chapters with meta-progression (stars, chapter unlocks, fruit unlocks).
- Art/animation: placeholders stay for MVP; real art pass is a separate, later milestone.
- Audio: basic SFX in MVP; music later.
- Level authoring: data-driven (JSON/config), not hardcoded per-level code.
- Documentation: one living roadmap doc (this file) plus GitHub epics/stories, rather than issues alone.
- Build order: left to Claude's recommendation (see above).
- Future chapters beyond the first: concept noted only, no themes named yet.

**2026-12-26** — Tyler asked to keep brainstorming and flesh out the world/story, via collaborative
dialogue (not a formal multiple-choice round this time, though some multiple-choice questions were
used along the way):

- Story premise: fruit defends fresh-food territory from pests and spoilage. Merges Tyler's "bugs
  threaten crops" idea with a "kitchen/pantry uprising" idea, rather than the "anthropomorphic
  vitamins" or "inside-the-body germs" alternatives also considered (the former would have required
  replacing the already-built fruit roster; the latter would have required inventing a whole new
  visual language instead of reusing simple real-world materials).
  Tyler's vitamin idea was kept, but repurposed as flavor text for fruit abilities rather than a cast
  swap.
- Antagonist faction: bugs + mold/rot unified as one named faction, "The Spoilers."
  obstacle materials no longer treated as a fixed universal list — they're chosen per chapter to fit
  its setting, and Tyler confirmed the whole roadmap (not just materials) stays open to editing as
  the project evolves.
- Chapter 1 setting: Garden/Orchard, with a concrete enemy roster, a named miniboss (Queen Aphid), and
  chapter-specific materials (wood/stone/terracotta).
- Draft 12-fruit roster accepted as a starting point for Stories #3/#14, including named special
  abilities for several fruits.

**2026-12-26 (cont'd)** — Continued brainstorming, focused on fruit roster depth and pacing:

- Cut Grape from the draft roster — it duplicated Blueberry's cluster-throw idea with no clear
  differentiation, and Tyler chose to keep one cluster fruit rather than invent a second ability to
  tell them apart. Roster is now 11 fruits.
- Caught a pacing problem: the original plan unlocked all 11 fruits within Chapter 1 alone, leaving no
  new fruits to unlock in any later chapter. Fixed by splitting the roster across chapters instead of
  frontloading it: **Chapter 1 (Garden/Orchard) gets its own 5-fruit subset** (Watermelon, Lemon,
  Strawberry, Orange, Blueberry — all plausible backyard-garden fruit), and the remaining 6 are
  **reserved for future chapters as theme-specific unlocks**: Banana/Pineapple/Coconut/Kiwi for a
  Market/Tropical chapter (exotic/imported produce never fit "grew in your backyard" anyway), and
  Avocado/Chili Pepper for a Pantry/Spice chapter. A Fridge/Picnic chapter slot is left open for
  brand-new fruit ideas later rather than reusing this list a third time.
- Chapter 1 unlock order set: Lemon + Strawberry from level 1 (starters), Watermelon at level 2, Orange
  around the midpoint, Blueberry a level or two later — full 5-fruit kit available before the Queen
  Aphid finale.

**2026-12-29** — Brainstormed level design & pacing for Chapter 1:

- Level count stays flexible within 6–10 rather than pinned to an exact number now.
- Star rating uses the classic Angry Birds fruit-efficiency model (fewer fruit used = more stars),
  with thresholds defined per-level rather than one global rule.
- Fruit allotment per level is a **fixed, designed sequence** (not a free-pick budget from the unlocked
  roster) — makes the fruit-efficiency star model a real designed puzzle, at the cost of every level
  needing its fruit sequence hand-tuned.
- Levels differentiate via four axes (not just raw difficulty): target placement/protection, obstacle
  material mix, structural arrangement, and enemy composition. No requirement to vary all four per
  level, but no two levels should be identical across all of them.
- Queen Aphid's finale fight is phase-gated (clear her guard structure first) **and** multi-hit (needs
  several solid hits once exposed) — new scope beyond a regular enemy's single-hit destroy logic,
  flagged on Story #17.

**2026-12-30** — Brainstormed obstacle & target depth for Chapter 1:

- Structure types confirmed: garden fences/trellises (wood lattice), stacked terracotta pots (fragile
  towers), stone garden walls/raised beds (tougher barriers), and wheelbarrows/garden carts (a tippable
  see-saw-style counterweight obstacle). All four should appear across the chapter's levels.
- Enemy defeat model simplified to **two tiers for MVP** rather than four individually-tuned behaviors:
  aphids + locusts are "soft" (any hit destroys them), beetles + snails are "armored" (need a heavy
  fruit to crack). Full per-enemy behavior (locusts hopping, snails retreating into their shell) is a
  plausible later enhancement, not MVP scope — keeps Story #17 simpler to build and tune.

**2026-12-30 (cont'd)** — Lightly fleshed out the two future chapters with reserved fruit, enough to
sanity-check they hold up (not full designs):

- Market/Tropical: enemies are fruit flies & rot/mold (escalates into the "spoilage" half of The
  Spoilers); materials are glass jars, wood crates/pallets, woven baskets, and a new top-tier metal
  market-stall framework.
- Pantry/Spice: enemies are moths & weevils; materials are cardboard/cereal boxes (new weakest
  material), glass spice jars, wooden shelving, and metal canisters/tins.
- Fridge and Picnic/Backyard remain pure placeholders, intentionally not brainstormed yet.

**2027-01-01** — M1 closed (59/59 story points, 0 carried over — see
`docs/milestone-reviews/m1-playable-slingshot-demo.md`). Planned M2 via a round of clarifying
questions:

- M2 direction: build Chapter 2 (Market/Tropical) next, rather than a polish/hardening pass on Chapter
  1 or an unrelated new feature direction.
- Chapter 2 gets its own miniboss finale, consistent with Chapter 1's Queen Aphid — named **The Mold
  King**, an authority-figure variant of the rot/mold enemy, reusing Queen Aphid's existing phase-gated
  + multi-hit mechanic rather than a new system.
- All 4 reserved fruit (Banana, Pineapple, Coconut, Kiwi) are in scope for M2, not a trimmed subset.
- **Real gap found while scoping, not assumed going in:** Chapter 1 was the only chapter, so
  chapter-to-chapter navigation and unlock gating (described in this doc's Progression & unlocks
  section since M1 planning) was never actually built or tested — only within-chapter level gating
  was. Filed as its own story (#34), first in M2's build order, since everything else needs a way to
  actually reach Chapter 2.
- Filed as epic #33 with 8 stories (#34–#41), milestone "M2: Chapter 2 - Market/Tropical", all in
  Backlog — see Issue map above. Build order mirrors M1's logic: infra/gating and materials/fruit/
  characters first, then structural variety and abilities, then actual level content last (with the
  miniboss's character/mechanic built alongside the target-characters work, not the level itself).
