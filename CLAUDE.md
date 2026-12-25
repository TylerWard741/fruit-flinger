# Project context for Claude

This project uses Tyler's solo adaptation of his CPSC 490 course's GitHub workflow. Full rules live in
the `personal-project-workflow` skill (`~/.claude/skills/personal-project-workflow/SKILL.md`) — load it
for anything touching issues, the board, milestones, branches, PRs, or specs/design docs. This file is
the project-specific summary; the skill is the source of truth if they ever disagree.

## The project

- **Project:** Fruit Flinger — an Angry-Birds-style physics launcher game for iOS Safari. Landscape-only;
  the player drags a slingshot on the left to pull back a piece of fruit (each with different
  weight/impact characteristics, e.g. watermelon hits hard, lemon barely does), then releases to launch
  it at obstacles/structures on the right.
- **Stack:** TypeScript, Vite, Phaser 3 (with its Matter.js physics plugin) for the game; plain web app
  installable as an iOS home-screen PWA (manifest + icons, no offline service worker for now).
- **Repo:** TylerWard741/fruit-flinger

## How this project is run

- **Issues:** Epic (goal) → User Story (objective, measurable) → Task/Feature/Bug → Sub-task, as GitHub
  sub-issues. `sp:` (1/2/3/5/8) goes only on a user story or on a task with no story above it. Every
  issue gets one assignee, a milestone, and a `priority:` label.
- **Board:** Backlog / To Do / In Progress / In Review / Done. Move the card the moment the real state
  changes (branch opens → In Progress, PR opens → In Review, merge+close → Done) — never batch moves.
- **Milestones:** named for a chunk of work, not a calendar date (e.g. "M1: vehicle selection"), closed
  when its stories are done. Write `docs/milestone-reviews/<slug>.md` when one closes: what shipped, what
  carried over, one line on board health. No scores, no rubric — just a useful record of pace.
- **Branches:** `feature/<issue>-<slug>` off `develop`. Every feature PR targets `develop`, closes an
  issue (`Closes #n`), and is **self-reviewed by Claude** before merge — no second reviewer exists on a
  solo project, so the PR says so plainly rather than implying independent review happened. A
  `release/<name>` branch merges `develop` → `main` (merge commit) when a milestone closes.
- **Specs/design docs:** `docs/specs/` before building a story with real decisions in it; `docs/design/`
  for architecture/data-model/diagrams. Claude writes these in full — no dictation workflow here, unlike
  the capstone. Skip for trivial one-line tasks.
- **Claude may draft and finalize:** code, specs, design docs, PR descriptions, milestone review docs.
  Tyler still gets a say on genuinely hard-to-reverse choices (a dependency that's awkward to remove, a
  paid service, a data-model decision) before they're locked in.

## Standing rule, from outside this project

**Never `git push`, open a PR, approve a PR, or merge without Tyler's explicit go-ahead in that specific
message.** Local commits/branches don't need to ask. This is Tyler's global convention, not specific to
this project — self-review means Claude judges the PR's quality, not that Claude merges unprompted.

## Labels

`epic`, `user-story`, `task`, `bug`, `documentation`, `priority:high`, `priority:medium`, `priority:low`,
`sp:1`, `sp:2`, `sp:3`, `sp:5`, `sp:8` (8 means split it into smaller stories).
