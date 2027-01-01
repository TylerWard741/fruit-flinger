> Milestone: M1: Playable slingshot demo · Closed: 2027-01-01

# M1: Playable slingshot demo review

## Planned vs. completed

| # | Title | Type | sp: | Status |
|---|---|---|---|---|
| 2 | Core slingshot mechanic (single level) | user-story | 5 | Done |
| 3 | Fruit roster: physical variety | user-story | 3 | Done |
| 4 | Painterly art pass (+ destruction/splatter animation) | user-story | 5 | Done |
| 5 | Launched fruit briefly vanishes right after release | bug | 2 | Done |
| 6 | No way to retry after running out of fruit | bug | 3 | Done |
| 7 | Canvas is off-center under browser windows whose aspect ratio doesn't match the game | bug | 1 | Done |
| 8 | Pull strength weakens on larger/high-DPI screens, making flat/weak shots fall short | bug | 3 | Done |
| 10 | Trajectory arc preview while aiming | user-story | 3 | Done |
| 11 | Document MVP scope expansion and future feature roadmap | task | 3 | Done |
| 12 | Data-driven level & chapter definitions | user-story | 5 | Done |
| 13 | Chapter structure & level-select flow | user-story | 5 | Done |
| 14 | Fruit special abilities | user-story | 5 | Done |
| 15 | Obstacle material variety & durability | user-story | 3 | Done |
| 16 | Obstacle structural variety | user-story | 3 | Done |
| 17 | Target characters | user-story | 3 | Done |
| 18 | Progression & unlocks (stars, chapter/fruit gating) | user-story | 5 | Done |
| 19 | Basic sound effects | user-story | 2 | Done |

Points planned: 59 · Points completed: 59

## Carried over

None — every issue filed against this milestone shipped in it, including #4 (Painterly art pass),
which the epic's original notes flagged as a likely post-MVP follow-up but which got pulled into M1
once the rest of the milestone was solid, rather than punted to a separate milestone.

## Board health

Cards moved live throughout — branch-open → In Progress, PR-open → In Review, merge+close → Done — at
the time each state actually changed, not batched at the end. One standing quirk handled consistently
all milestone: every feature PR targets `develop` (not this repo's default branch, `main`), so GitHub's
`Closes #n` auto-close never fires on merge; every issue was closed manually afterward with a comment
explaining why.

## What shipped

A fully playable first chapter: 10 data-driven levels with a chapter/level-select flow; a 5-fruit
roster (watermelon/lemon/strawberry/orange/blueberry) with distinct physical traits and 2 special
abilities (orange's segment split, blueberry's cluster burst); varied obstacles (3 materials x 2
shapes) plus 4 dedicated target characters across 2 defeat tiers; a trajectory arc preview while
aiming; star ratings with chapter/fruit-roster progression unlocks; basic launch/impact/destroy sound
effects; and a full painterly-art visual pass (replacing every placeholder procedural shape) with
shard/splat destruction animation. Installable as an iOS home-screen PWA. Several real bugs caught and
fixed along the way (fruit-vanish-on-launch, no retry flow, canvas centering, DPI-dependent pull
strength), not just the originally-scoped feature set.

## What's next

No M2 milestone exists yet. The epic's original roadmap (`docs/design/roadmap.md`) treated "real
illustrated art and animation" as the one explicit post-MVP item — that's now done too (#4), so M1 has
actually delivered everything the epic called for. The natural next step is deciding M2's shape: more
chapters/content, new fruit/obstacle/character types, additional abilities, music, or something not yet
scoped — worth a fresh planning pass with Tyler rather than assuming the direction.
