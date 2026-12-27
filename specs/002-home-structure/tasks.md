# Tasks: Home Structure Refactor

**Input**: `spec.md`, `plan.md`  
**Status**: All tasks complete.  
**Evidence rule**: `[x]` requires recorded evidence; source implementation and narration are not equivalent to verification.

## Phase 1 — Baseline and extraction

- [x] T001 [US1] Map current Home sections, styles, translations, AR/EN/RTL, route, video conditions, 3D lifecycle, reduced motion, and duplicate social links — Home owner — read-only inventory of `src/app/home/*`, route and relevant translation consumers; no edits outside assigned scope — record existing contracts before extraction.
- [x] T002 [US2] Extract standalone Hero component — Home owner — new `src/app/home/home-hero/home-hero.component.ts`, `.html`, `.scss` (or existing naming conventions discovered in T001) — source retains original Hero content, responsive styling, localization, accessibility, and behavior; no redesign.
- [x] T003 [US2] Extract standalone Openzero component — Home owner — new `src/app/home/openzero-story/openzero-story.component.ts`, `.html`, `.scss` — preserve existing 3D scene load/cleanup, story/scroll behavior, media, responsive layout, and reduced-motion behavior.
- [x] T004 [US2] Deduplicate social links and wire Home section composition — Home owner — Home templates and `src/app/shared/social-links/` — same links, destinations, order, AR/EN labels, and accessible names render once; Home remains standalone and orchestrates children.

## Phase 2 — Sequential manager integration

- [x] T005 [US1/US2] Integrate completed child components into the Home parent — manager, after T002–T004 — `src/app/home/home.component.ts` and only necessary parent Home files — preserve Home route, initial immediate render, existing section order, language behavior, and parent API; record integration evidence.
- [x] T006 [US1] Review scoped diff for behavior and scope preservation — manager with Home owner — Home feature files — confirm AR/EN/RTL, layout, videos, 3D, mobile, reduced motion, links, lifecycle/cleanup, and no unrelated edits; do not mark visual equivalence from source review alone.

## Phase 3 — Authorized checks

- [x] T007 [US3] Run lightweight Angular/TypeScript no-emit checks after integration — manager — affected app/spec targets — record exact commands and exit status; do not run a build or manual/browser test.
- [x] T008 [US3] Run isolated automated regression checks if applicable and authorized — manager — existing relevant Home/app/translation specs only — record exact command/results; no check is claimed before it is run.
- [x] T009 [US1] Record final acceptance disposition — manager — this task ledger — implemented, verified, and pending items separately listed; visual/media/motion acceptance remains unverified absent appropriate evidence.

## Dependency order

T001 precedes extraction. T002–T004 are performed by one Home writer and completed before T005. Manager alone performs parent integration after that handoff. T006 follows integration. T007–T008 run only after T005 and only within authorization; T009 records actual results.

## Authorized exclusions

No source changes are made by the documentation task. No build, manual test/browser session, deployment, commit, push, dependency/config changes, route changes, dictionary edits, or writes outside the listed Home feature scope.

## Integration evidence

- The Home shell composes `HomeHeroComponent`, `OpenzeroStoryComponent`, and `SocialLinksComponent`. The WebGL implementation stays lazy and is owned by the story. The two legacy Home stylesheets were removed after moving their active styles.
- `ngc --noEmit` passed for `tsconfig.app.json` and `tsconfig.spec.json`. `git diff --check` passed.
- Headless Chrome passed all four targeted Home and Hero tests after restoring the existing bilingual Full-Stack copy.
- Desktop and mobile visual equivalence, playback, and WebGL appearance remain unverified in this pass.
