# Implementation Plan: Angular 22 modernization and Home immediate-render correction

**Branch**: `001-angular22-modernization` (identifier only; no branch created) | **Date**: 2026-11-16 | **Spec**: `spec.md`  
**Input**: User-authorized Angular 22 migration while preserving in-progress portfolio edits and repairing loading behavior.

## Summary

Reconcile the current stable Angular 22 manifest/lock/install tree, apply the project requirements to the existing standalone/bootstrap/lazy-route source, and preserve the Home fix that removes an artificial loading screen. Document which per-major changes are applicable without claiming historical `ng update` runs that are not evidenced. Keep Zone.js and `provideZoneChangeDetection`, retain component paths and the JSON translation system, and keep each file within its assigned writer's scope. Do not change deployment or database behavior.

## Technical Context

**Language/Version**: Angular 22 packages, TypeScript `~6.0.0`, RxJS `^7.8.2`, and Zone.js `~0.16.3` are in the current tree; worker1 audit and worker7 reports confirm top-level alignment.  
**Primary Dependencies**: Angular core packages `^22.2.6`, CLI/build packages `^22.2.7`, compiler-cli `^22.2.6`, RxJS `^7.8.2`, Zone.js `~0.16.3` appear in current manifest edits.  
**Storage**: Static assets and JSON translations; database changes are out of scope.  
**Verification evidence**: manager reports app `ngc` and `git diff --check` passed; worker7 reports `npm ls`, `tsc`/`ngc` app/spec checks, and 124-key JSON parity passed; worker4/worker6 report automated regressions verified. Worker8 did not run these. The current user authorizes production build, visual comparison, and performance comparison; the reports remain pending with worker1/worker4. Worker8 did not run them.  
**Target Platform**: Existing browser portfolio on Windows; `.nvmrc` declares Node `24.19.0`.  
**Project Type**: Angular browser application.  
**Performance Goals**: No numeric target. Lazy routes are an optimization opportunity; any performance improvement must be measured comparably.  
**Constraints**: Preserve working-tree edits; no prereleases or peer bypasses; no database, deployment, commit, or push; do not move components; preserve Arabic and Zone-based behavior. The current user authorizes a production build, visual comparison, and performance comparison; reports remain pending with worker1/worker4.
**Scale/Scope**: Existing app under `src/app/`, eight standalone components, five lazy routes, two locale JSON files, and an unused loading service with no confirmed app consumer.

## Constitution Check

- Evidence-first status: PASS; source implementation, owner-reported automated checks, compiler reports, and pending visual/build/performance acceptance are separated below.
- Preserve unrelated files: PASS; uncommitted state is retained and is not itself treated as a failed acceptance criterion.
- Migration applicability: per-major concerns reviewed in the worker1-owned `migration-audit.md`; sequential `ng update` execution is not evidenced and is not represented as completed.
- Standalone/import boundaries: eight standalone annotations observed; app/spec Angular compiler checks reported successful by worker7, providing template/import compile evidence.
- Zone-based bootstrap: `bootstrapApplication`, `provideZoneChangeDetection`, and Zone polyfills are present; app/spec compiler checks are reported successful. Runtime and visual behavior remain pending.
- Arabic/localization: 124-key JSON parity check reported by worker7; visible language/RTL/content review pending.
- Home rendering: artificial loading UI removed by worker4; owner-reported automated regression checks pass; no async loader requirement exists without a real flow.

## Current Implementation Snapshot (source state and reported checks)

- **Dependency/audit evidence:** worker1-owned `migration-audit.md` and worker7 report confirm the stable Angular 22 manifest/lock/install top-level tree and official compatibility ranges; `npm ls --depth=0 --include=dev` exited 0. `.nvmrc` specifies Node 24.19.0. Uncommitted changes do not themselves mean incompatibility. `angular.json`/`tsconfig*.json` were statically reviewed in the audit; no build was run.
- **Bootstrap/routing scaffold:** `src/main.ts` uses `bootstrapApplication`; `app.config.ts` provides Zone/HTTP/router setup; `app.routes.ts` uses lazy routes for existing paths; old AppModule files are deleted. The app-shell/bootstrap owner is worker2. Manager and worker7 report successful app/spec compiler checks; no browser navigation or visual check is claimed.
- **Standalone/import status:** all eight inspected components declare `standalone: true`; worker7 reports app/spec `ngc` and `tsc` checks successful. This verifies compilation under those reported checks, not runtime behavior.
- **Home/loading:** the Home fake loading presentation was removed; `home.component.spec.ts` asserts the Home root renders immediately without `.loading-container`. Worker4/worker6 report automated verification. `LoadingService` has no confirmed application consumer; no unrelated async loader will be added.
- **Existing portfolio changes:** Keep modified About/Home/MyProjects/Navbar/translation/index/locale files, new project data/model/spec files, and `PORTFOLIO_UPDATE_PLAN.md` intact. Do not reset or absorb them into this feature.

## Project Structure

### Documentation (this feature)

```text
.specify/
├── memory/constitution.md
└── templates/{spec-template.md,plan-template.md,tasks-template.md}
specs/001-angular22-modernization/
├── spec.md
├── plan.md
├── research.md
├── tasks.md
└── checklists/requirements.md
ANGULAR_22_MIGRATION.md
```

### Application paths referenced by this plan

```text
src/main.ts
src/app/app.config.ts
src/app/app.routes.ts
src/app/app.component.ts
src/app/{about,footer,home,myprojects,navbar,see-resume,services}/*.component.ts
src/app/loading.service.ts
src/app/loading.service.spec.ts
src/assets/i18n/{en,ar}.json
package.json
package-lock.json
.nvmrc
angular.json
tsconfig*.json
```

**Structure Decision**: Keep current `src/app/` locations and route paths. Bootstrap and lazy routes already exist in the working tree; this plan requires evidence-based integration, not another module/route rewrite. Do not relocate legacy components.

## Migration Phases and Dependency Ordering

1. **Audit the stable Angular 22 baseline (worker1; audit complete)**
   - Preserve all current working changes.
   - Verify `package.json`, `package-lock.json`, and installed tree without force resolution. The migration audit documents which changes are relevant at each hop and explicitly says that historical schematic execution is not established. Do not run ng update against the current Angular 22 tree merely to fabricate prior checkpoints.
   - If an actual future dependency migration is authorized, use `ng update` one major at a time and review each diff. This feature records applicability only; no sequential `ng update` is claimed or required as historical evidence.
   - Select a supported Node runtime for every step. A compatible bridge based on the current official matrix is Node 18.19.1 through Angular 19; Node 20.19.0 for the 19→20 hop; Node 24.19.0 for Angular 20→21→22. Recheck exact patch-level ranges at execution time.
2. **Check current app shell and route scaffold (worker2 owns bootstrap integration; worker7 read-only)**
   - Confirm `main.ts`, `app.config.ts`, and `app.routes.ts` integrate as one bootstrap path and preserve existing lazy routes. `AppModule` is already deleted; do not recreate or require its modification.
   - Confirm `provideZoneChangeDetection` and the Zone polyfill remain. Inspect timers/AOS against current builder/scripts configuration.
3. **Complete component template imports with single-writer ownership**
   - worker4: Home component files and visual/performance comparison. worker1 owns dependency/version audit and production build report.
   - worker2: shell/bootstrap/App spec (`src/main.ts`, `src/app/app.config.ts`, App component/spec) and Eager fix across eight components.
   - worker5: About, Services, and Resume component files; sole writer of both locale JSON files.
   - worker9: MyProjects component files; PROJECTS extraction is reported complete; keep bilingual local project copy in the component/data scope.
   - worker6: `src/index.html`, Navbar, and translation service.
   - worker4 owns Home and visual/performance comparison; worker9 owns Projects; worker5 owns About/Services/Resume and locale JSON; worker6 owns translation/Navbar. Worker7 performs a read-only source audit; worker1 owns dependency audit and production build report.
4. **Preserve immediate Home rendering (worker4; automated regression reported by worker4/worker6)**
   - The artificial Home loading presentation has been removed as a project bug fix. Keep the Home content visible on initial render; the Home spec asserts `#home` exists and `.loading-container` does not.
   - No `LoadingService` application consumer or user flow is confirmed. Do not add a global/local loader or overlap/error/cancel acceptance criteria without a real async action and explicit product UX requirement.
   - Worker4/worker6 report automated regressions verified. Worker8 did not rerun them; exact command transcript was not included in the audit artifact.

5. **Locale and accessibility acceptance (worker7 read-only; component owners correct their own scope)**
   - Worker7 reports 124-key JSON parity. Review visible Arabic/RTL and content visually when authorized; runtime AOS, timer, and reduced-motion behavior remains pending.
6. **Record verification evidence and remaining acceptance (worker8 documentation only)**
   - Manager reports app `ngc` and `git diff --check` passed. Worker7 reports successful `npm ls`, app/spec `tsc` and `ngc`, and 124-key JSON parity. Worker4/worker6 report automated regression checks verified; worker9 reports PROJECTS extraction complete.
   - These reports are attributed to their owners; worker8 did not run their commands. Do not infer a build or browser/visual result.
   - Build, visual review, comparable performance metrics, and runtime AOS/timer acceptance remain pending.
## Assigned Office Ownership

One writer per file. Read-only offices do not modify code. This table records the current feature split, not task completion.

| Office | Sole write scope for this feature | Status / boundary |
|---|---|---|
| worker1 | Dependency/version audit, manifests/lock, migration audit, and production build report | Audit/build reporting only; build report pending. Migration-audit matrix remains worker1-owned and untouched here. |
| worker2 | Shell/bootstrap/App spec (`src/main.ts`, `src/app/app.config.ts`, App component/spec); completed Eager migration touch across eight components | Eager fix and 11/11 headless checks reported. Ongoing component ownership is assigned below to workers4/5/6/9. |
| worker4 | Home files; visual and performance comparison reports | Sole Home writer; comparisons authorized and pending. |
| worker5 | About, Services, Resume components; sole writer of both locale JSON files | Preserve current source and Arabic/RTL content. |
| worker6 | `src/index.html`, translation service, Navbar files | Sole owner for translation/Navbar; keep locale JSON with worker5. |
| worker7 | No write files | Read-only source audit in progress. |
| worker9 | `src/app/myprojects/*`, `project.data.ts`, `project.model.ts` | PROJECTS extraction complete; bilingual copy stays local. |
| worker8 | `ANGULAR_22_MIGRATION.md`, `specs/001-angular22-modernization/{spec,plan,tasks}.md`, `specs/001-angular22-modernization/checklists/requirements.md` | Documentation only in current writable scope; no README or application edits. |

**Shared-file gaps:** `src/app/app.routes.ts`, loading service/spec files, and any Footer files remain without a named writer in this assignment. Worker2 explicitly owns shell/bootstrap/App spec; worker5 owns About/Services/Resume; worker4 Home; worker9 Projects; worker6 translation/Navbar. Preserve existing edits; do not infer further ownership.

## Verification Evidence and Pending Authorized Work

Reported successful checks (not executed by worker8 in this documentation pass):

- Manager: app `ngc` check and `git diff --check` passed.
- Worker7: manifest/lock `npm ls`, app/spec `tsc` and `ngc`, and 124-key JSON parity checks passed. The worker1 audit records `npm ls --depth=0 --include=dev` exit 0 and exact installed Angular/CLI/TypeScript/RxJS/Zone versions.
- Worker4/worker6: automated regressions reported verified; the Home source spec checks immediate rendering and no `.loading-container`. Exact command transcripts were not included in the available audit document, so none are invented here.
- Worker9: PROJECTS extraction is reported complete; project data/model remain local to the Projects feature.

Still pending: worker1 production build report; worker4 visual comparison against [the previous portfolio reference](https://my-portfolio-delta-jet.vercel.app/home) and performance metrics; worker7 read-only source audit; and runtime AOS/timer review. Build, visual, and performance work is authorized but incomplete. No deployment is authorized. Sequential `ng update` execution is not evidenced and is not claimed. Existing uncommitted changes do not alone indicate failed acceptance.

## Completion Gate

Stable Angular 22 dependency alignment and app/spec no-emit compiler checks are reported successful. Home immediate-render behavior is implemented and its automated regression checks are reported verified. The audit documents per-major applicability; sequential `ng update` execution is not evidenced and is not claimed. Visible locale/RTL, runtime AOS/timers, build, visual review, and performance metrics remain pending. No deployment or commit step is included.
