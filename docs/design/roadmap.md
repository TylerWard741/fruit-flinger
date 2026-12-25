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

## What "MVP" means now

The original MVP ("prove the slingshot mechanic, one level, one fruit, placeholder art") is done —
that was Story #2, closed. Scope has grown: Tyler wants a genuinely playable first chapter before
calling it MVP, decided 2026-12-25. **MVP now means:**

- A full first chapter: **6–10 levels**, data-driven (see below), with a real difficulty curve.
- A **large, varied fruit roster** (8–12+ fruits): physical trait variety (weight/size/bounciness) and,
  for some fruits, a tap-to-activate special ability mid-flight (splits, speed-boost, sticks-on-impact,
  etc. — exact roster decided when that story is picked up).
- **Varied obstacles**: multiple materials (e.g. wood/glass/stone/ice) with different durability and
  different effectiveness per fruit type, multiple structural arrangements (towers, bridges, see-saws),
  and dedicated **target characters** distinct from the structural blocks protecting them (an
  Angry-Birds-pig equivalent — something specific to pop, not just a pile of crates to flatten).
- **Progression**: a 1–3 star rating per level based on performance, chapter unlock gating (clear
  enough of chapter N to open chapter N+1), and fruit unlock gating (some roster fruits start locked).
- **Basic sound effects** (launch, impact, destroy). No music yet.
- **Placeholder art stays placeholder for MVP.** Real illustrated art and destruction/splatter
  animations are explicitly deferred — see Post-MVP below. Shipping the full chapter's mechanics,
  content, and progression matters more right now than how it looks.
- **Trajectory arc preview while aiming** (already filed as Story #10, independent of everything above).

## Fruit roster plan

Target: 8–12+ fruits for MVP (up from the current watermelon + planned lemon). Split into two
concerns, tracked as separate stories since they're different kinds of work:

- **Physical variety** — weight, size, bounciness/restitution. Extends the existing
  `src/config.ts` per-fruit table approach from Story #3 (trimmed to just this scope — see below).
- **Special abilities** — a subset of the roster gets a tap-mid-flight power (exact list of abilities
  and which fruits get them is a decision for that story, not locked in now).

## Obstacle plan

Three independent axes of variety, each its own story so they can be built and tuned separately:

- **Material & durability** — wood/glass/stone/ice (or similar), each with an HP/durability value and
  a fruit-type effectiveness relationship (e.g. a heavy fruit shrugs off wood but a special
  high-penetration fruit is what cracks stone).
- **Structural variety** — towers, bridges, see-saws, stacked pyramids: arrangements that make Matter.js
  physics collapses look and feel different from level to level, beyond "pyramid of crates."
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

## Progression & unlocks

One system, three visible effects (kept as a single story since they share the same underlying
"stars earned" data rather than being independent subsystems):
- Star rating (1–3) per level, based on performance.
- Chapter N+1 unlocks once enough of chapter N is cleared.
- Some fruits in the roster unlock via progression rather than being available from the start.

## Audio

Basic sound effects (launch, impact, destroy) are in MVP scope. Background music and chapter-specific
audio themes are explicitly **not** — deferred to a future story once there's more than one chapter's
worth of content to score.

## Post-MVP (deferred, not forgotten)

- **Real art pass** (Story #4, existing): painterly/illustrated art replacing the placeholder shapes,
  **plus destruction/splatter animations** for fruit impact and obstacle destruction (added to #4's
  scope during this planning round — Tyler explicitly wants fruit-splatter and object-destruction
  animation, not just static art).
- **More chapters beyond the first.** Noted here only as a concept for now, per Tyler's explicit call —
  no specific themes/settings are being named or spec'd yet. Real chapter content gets designed once the
  data-driven level pipeline exists and the first chapter has proven it out.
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
9. *(Post-MVP)* Real art/animation pass, once the chapter's mechanics and content are solid.

## Issue map

| # | Type | Title | Status at time of writing |
|---|------|-------|---------------------------|
| 1 | Epic | Fruit Flinger MVP | Open, scope expanded by this doc |
| 2 | Story | Core slingshot mechanic (single level) | Done |
| 3 | Story | Fruit roster: physical variety | Backlog (trimmed scope — see issue) |
| 4 | Story | Painterly art pass (+ destruction/splatter animation) | Backlog |
| 5–8 | Bug | Playtest bugfixes | Done |
| 9 | PR | Playtest bugfixes | Merged |
| 10 | Story | Trajectory arc preview while aiming | Backlog |
| 11 | Task | This roadmap doc | In progress |
| 12 | Story | Data-driven level & chapter definitions | Backlog |
| 13 | Story | Chapter structure & level-select flow | Backlog |
| 14 | Story | Fruit special abilities | Backlog |
| 15 | Story | Obstacle material variety & durability | Backlog |
| 16 | Story | Obstacle structural variety | Backlog |
| 17 | Story | Target characters | Backlog |
| 18 | Story | Progression & unlocks (stars, chapter/fruit gating) | Backlog |
| 19 | Story | Basic sound effects | Backlog |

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
