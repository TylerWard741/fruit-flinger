> Milestone: M2: Chapter 2 - Market/Tropical · Closed: 2027-01-04

# M2: Chapter 2 - Market/Tropical review

## Planned vs. completed

| # | Title | Type | sp: | Status |
|---|---|---|---|---|
| 34 | Chapter navigation & unlock gating | user-story | 5 | Done |
| 35 | Obstacle materials: glass, market-metal, woven baskets | user-story | 5 | Done |
| 36 | Fruit roster: Banana/Pineapple/Coconut/Kiwi (physical variety) | user-story | 3 | Done |
| 37 | Target characters: fruit flies & rot/mold | user-story | 2 | Done |
| 38 | Chapter 2 miniboss: The Mold King | user-story | 3 | Done |
| 39 | Obstacle structural variety: Market/Tropical | user-story | 3 | Done |
| 40 | Fruit special abilities: Spike Pierce (pineapple) + Banana's ability | user-story | 5 | Done |
| 41 | Chapter 2 level content (6-10 levels) | user-story | 5 | Done |

Points planned: 31 · Points completed: 31

## Carried over

None — every story filed against this milestone shipped in it.

## Board health

Cards moved live throughout — branch-open → In Progress, PR-open → In Review, merge+close → Done — at
the time each state actually changed, not batched at the end. The same standing quirk from M1 applied
consistently all milestone: every feature PR targets `develop` (not this repo's default branch, `main`),
so GitHub's `Closes #n` auto-close never fires on merge; every issue was closed manually afterward with a
comment explaining why.

## What shipped

A fully playable second chapter: chapter select/navigation with sequential unlock gating (#34); 3 new
obstacle materials — glass (fragile), metal (toughest yet), basket (market-stall reskin of wood's
durability niche) — alongside 2 new structural arrangements, shelf and hangingBasket, the latter a
genuinely new physics feel via a real Matter world constraint (pendulum swing) rather than a resting body
(#35, #39); 4 new fruit — Banana, Pineapple, Coconut, Kiwi — completing the 9-fruit roster (#36), with
Banana and Pineapple each getting a genuinely new special-ability *shape* beyond Story #14's existing
piece-splitting pattern: Spike Pierce (sticks into a target instead of bouncing, a 2-phase arm-then-stick
ability) and Bounce Boost (an instant velocity/restitution amplification) (#40); 2 new target characters,
fruitfly (soft tier) and mold (armored tier) (#37); a generalized phase-gated multi-hit boss mechanic
(`isGuard`/`isBoss`/`hitsToDefeat`), retrofitted onto Chapter 1's own Queen Aphid finale and then reused
for Chapter 2's own finale, The Mold King (#38); and 6 new data-driven levels recombining all of the
above, ending in the Mold King fight (#41).

Two notable mid-milestone discoveries, both handled transparently rather than either silently overclaimed
or expanded beyond scope: Queen Aphid's described "phase-gated + multi-hit" mechanic (from the roadmap)
had never actually been implemented in Chapter 1 — surfaced to Tyler via `AskUserQuestion`, who chose to
build the generic mechanic now and retrofit Queen Aphid too, rather than ship Chapter 2's miniboss as a
one-off special case (#38). And a pre-existing, out-of-scope engine/config trait was found and
documented (every obstacle settles ~20px below its spawn height at rest, which means destroying one leg
of even the already-shipped `bridge` type doesn't visibly drop its plank) rather than either overclaiming
a "collapse" dynamic that doesn't actually manifest, or attempting a broader physics fix well beyond this
milestone's scope (#39).

## What's next

No M3 milestone exists yet. `docs/design/roadmap.md`'s 2-chapter MVP-plus concept is now fully delivered
(Chapter 1 from M1, Chapter 2 from M2) — the natural next step is a fresh planning pass with Tyler on
M3's shape: a third chapter/setting, a different kind of content (boss rush, daily challenge), or
polish/release-readiness work (app icon/store assets, performance, accessibility) instead of more level
content, worth deciding deliberately rather than assuming "more of the same."
