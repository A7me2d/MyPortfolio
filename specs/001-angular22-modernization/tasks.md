---
description: "Evidence-tracked task list for feature 001"
---

# Tasks: Angular 22 modernization and Home immediate-render correction

**Input**: `spec.md`, `plan.md`, `research.md`  
**Prerequisites**: Spec and plan exist. Every task names an owner and exact paths.  
**Verification policy**: Do not mark a task `[x]` until its stated evidence is recorded. Source edits alone are not verification. The current user authorizes a production build, visual comparison, and performance comparison; each remains pending until its owner supplies evidence. No manual test was run in this documentation pass.

**State vocabulary**: `implemented in source` means code/config is present on read-only inspection; it is not verification. `verified` requires the task's compiler or permitted automated evidence. `pending` means implementation, ownership, or evidence remains outstanding. Checkboxes track task acceptance, not source presence.

## Format

`[ID] [P?] [Story] Description — Owner — exact files — acceptance evidence`

`[P]` is used only for disjoint files and independent work. Dependency and shared JSON files are not edited by worker8.

## Phase 0: Spec Kit setup and research

**Purpose**: Establish template provenance and the bounded modernization scope.

- [x] T001 Record official Spec Kit README, Installation, Existing Projects guidance, and template structure — worker8 — `specs/001-angular22-modernization/research.md` — direct official links and applicable requirements recorded.
- [x] T002 Generate official bundled templates using the existing local Specify CLI in isolated temp with integration none, then copy spec/plan/tasks templates to authorized paths — worker8 — .specify/templates/{spec,plan,tasks}-template.md — CLI reported Project ready; repository not initialized in place. Prior record says source/destination SHA-256 matched before local notes; exact digest strings were not retained. Current copies differ after local governance notes.
- [x] T003 Record the actual CLI version, flags, and distinction between CLI initialization and agent workflow commands — worker8 — `research.md` — version `1.3.3.dev0`; `/speckit-*` commands recorded as not run.
- [x] T004 Read current Angular update/compatibility docs and record the one-major/runtime path — worker8 — `research.md`, `plan.md` — official guide says no multi-major `ng update`; runtime bridge recorded. Recheck when migration is executed.

## Phase 1: Dependency/runtime baseline (blocks compiler checks)

**Purpose**: Reconcile the in-progress Angular 22 packages before checking templates.

- [x] T005 Verify stable Angular 22 manifest/lock/install alignment — worker1 audit and worker7 report — package.json, package-lock.json, .nvmrc, migration-audit.md — audit records npm ls --depth=0 --include=dev exit 0 and supported installed versions; worker7 confirms manifest/lock consistency. Uncommitted status alone is not a failure.
- [x] T006 Document per-major migration applicability and execution limits — worker1 migration-audit.md, worker8 records result — migration-audit.md (read-only here) — applicability reviewed hop-by-hop; sequential ng update was not executed and no historical schematic completion is claimed.
- [x] T007 Audit Angular builder/TypeScript configuration against installed CLI — worker1 migration-audit.md — angular.json, tsconfig*.json, installed builder schema — static compatibility audit recorded; no build/runtime result implied.

## Phase 2: Framework shell, standalone components, and routes

**Purpose**: Complete the in-progress scaffold and establish correct template import boundaries.

- [x] T008 Verify bootstrap/Zone source and post-Eager app compiler — worker2 owns shell/bootstrap/App spec and Eager — src/main.ts, app.config.ts, AppComponent files — Eager fix in eight components; manager reports app ngc and diff-check pass after fix. Runtime/visual remains pending.
- [x] T009 Verify lazy route declarations and app compiler — shell owner TBD; manager/worker7 compiler reports — src/app/app.routes.ts and routed components — five existing paths map to lazy components and app/spec compilation is reported successful; browser navigation is not claimed.
- [x] T010 Verify standalone/template imports and Eager compilation — worker2 shell/bootstrap/App spec and Eager fix in eight components; worker4 Home; worker5 About/Services/Resume and locale JSON; worker9 Projects; worker6 translation/Navbar — worker7 app/spec tsc/ngc reports pass; no runtime/visual claim.
- [ ] T011 [PENDING] Review runtime/visual behavior for timers, AOS, and reduced motion — component owners; worker7 read-only — Home/About/Navbar/Projects sources and angular.json — static audit/compiler checks do not verify runtime or visual behavior.

## Phase 3: Home immediate rendering and regression guard

**Purpose**: Keep the Home page visible immediately and prevent reintroduction of the removed synthetic loading state.

- [x] T012 [IMPLEMENTED IN SOURCE] Remove the artificial Home loading presentation — worker4 — src/app/home/home.component.html, home.component.ts, home.component.spec.ts — Home source/test show immediate #home rendering and no .loading-container; do not add an artificial timer.
- [x] T013 Confirm no async loader requirement without a real product flow — worker8 records audit/source disposition — src/app/loading.service.ts and caller search — no application consumer/required async Home interaction is confirmed; no global loader is added.
- [x] T014 [OWNER-REPORTED VERIFIED AUTOMATED] Headless checks for app, Home, and translation — worker2 — app/Home/translation specs — 11/11 passed per worker2 report; worker8 did not rerun, exact command not supplied.

## Phase 4: Localization, evidence, and integration

**Purpose**: Preserve current content and record only authorized checks.

- [ ] T015 [PARTIAL: JSON PARITY VERIFIED; CONTENT/VISUAL REVIEW PENDING] Review Arabic/English content, RTL, and privacy — worker5 sole JSON writer; worker7 read-only — locale JSON and translation consumers — worker7 reports 124-key parity; visible copy, RTL rendering, and HR/Jira exclusion still need review.
- [x] T016 Record successful no-emit compiler results — worker8 documentation only — app/spec TypeScript and Angular compiler targets — manager reports app ngc pass; worker7 reports tsc/ngc app and spec passes. These are reported checks, not runs by worker8; no build is claimed.
- [ ] T017 [AUTHORIZED; IN PROGRESS] Compare performance using recorded comparable evidence — worker4 — metrics/comparison report — user authorized this work; worker4 comparison is ongoing. No result or gain is claimed yet.
- [x] T018 Reconcile ownership and evidence status — worker8 — tasks.md, research.md, ANGULAR_22_MIGRATION.md — implemented source, reported checks, and pending acceptance are separated.

- [x] T019 [IMPLEMENTED; COMPILER-REPORTED] Complete PROJECTS extraction into bilingual local project data — worker9 — src/app/myprojects/project.data.ts, project.model.ts, myprojects.component.ts — extraction reported complete; app/spec compiler reports pass. Content/visual review remains pending.


## Dependency Order

1. T005–T010 are recorded complete from audit, source, and reported compiler evidence. T006 documents applicability only; no sequential ng update run is claimed.
2. T008–T010 compiler evidence is recorded; T011 runtime/visual AOS and timer review remains pending. T012–T014 cover the Home immediate-render fix and its owner-reported regression checks, not an async loader.
3. T015 retains a pending visible-content/RTL review despite the 124-key parity result; T016 compiler reports are recorded as successful.
4. T017 performance claims require comparable measurements. A production build is separately authorized now and remains pending under T020; this authorization does not itself establish a performance result.
5. T018 records this snapshot; update it again when later evidence is supplied. Read-only offices never become source writers.

## Remaining Acceptance (reported checks are attributed; build/visual remain pending)

- **FR-001 / SC-001; T005:** complete; migration-audit and worker7 report stable manifest/lock/install top-level alignment and npm ls success.
- **FR-002 / SC-002; T006:** applicability review is documented; sequential ng update execution did not occur and is not claimed.
- **FR-003 / SC-003; T010/T016:** reported app/spec TypeScript and Angular compiler checks pass for the eight standalone components and their template imports.
- **FR-004 / SC-004; T009:** lazy route records and existing paths are compiler-checked; browser/visual route review remains pending.
- **FR-005/006; T008/T011:** bootstrap/Zone source and app compiler are reported successful; AOS/timer runtime and visual behavior remain pending.
- **FR-007 / SC-005; T012–T014:** artificial Home loader removed; Home immediate-render behavior is implemented and owner-reported automated checks are verified. No unrelated async-loader requirement exists.
- **FR-008 / SC-006; T015:** 124-key JSON parity reported; visible Arabic/RTL/content and privacy review remains pending.
- **SC-007 / T017:** no comparable metrics exist; build/visual/performance evidence remains pending and no gain is claimed.

- [ ] T020 [AUTHORIZED; PENDING REPORT] Production build — worker1 — build output/report — user authorized; worker1 report is in progress, not complete.
- [ ] T021 [AUTHORIZED; PENDING] Visual comparison against the [previous portfolio reference](https://my-portfolio-delta-jet.vercel.app/home) — worker4 — comparison report — authorized; no visual result recorded yet.
- [ ] T022 [IN PROGRESS] Read-only source audit — worker7 — component/config source report — worker7 is working; do not mark complete until evidence arrives.

## Current Evidence Ledger

- Source inspection: `bootstrapApplication`, lazy route records, deleted `AppModule`, Zone provider, and all current standalone decorators are present. Manager/worker7 report app/spec no-emit compiler checks successful; worker8 did not run them.
- Package manifest and lockfile have working-tree edits; worker7 and the migration audit report manifest/lock/install top-level alignment; their uncommitted state is not by itself a failure.
- `LoadingService` exists, but no application consumer was found; no async-loader requirement applies without a real product flow.
- T001–T004 are checked only for completed Spec Kit/official-doc research actions, with evidence in `research.md`; they do not count as Angular migration completion.
- Worker8 ran no build, test, or visual review. The user now authorizes production build, visual comparison, and performance comparison; those results remain pending with worker1/worker4. Reported compiler and automated results above are attributed to their owners; no database, deployment, commit, push, or delegation occurred.
