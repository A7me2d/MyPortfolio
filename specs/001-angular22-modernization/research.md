# Research: Angular 22 modernization

**Feature**: `001-angular22-modernization`  
**Status**: Research from official docs, generated Spec Kit templates, and local source inspection. No build or application test was run.

## 1. GitHub Spec Kit process and template provenance

### Official guidance read

- README: [github/spec-kit](https://github.com/github/spec-kit) describes reusable processes/templates and the SDD sequence: constitution → specify → clarify → plan → tasks → analyze → implement → converge. It says these skills run in an agent's chat, one at a time, with review between steps.
- Installation: [Spec Kit Installation Guide](https://github.github.io/spec-kit/installation.html) lists Python 3.11+, `uv` (recommended) or `pipx`, a supported coding agent, and Git only if the git extension is enabled. It documents pinned source installs and says `specify version` is a local version/runtime sanity check.
- Existing projects: [Adopt Spec Kit in an existing project](https://github.github.io/spec-kit/how-to/existing-projects.html) recommends a reviewable baseline before in-place setup. Its `specify init --here --force` may replace files at conflicting managed paths. Git initialization and feature branches are optional via the git extension. It recommends only true project guardrails and a bounded next change, not a retroactive specification of the entire system.
- Generated template structure was read from `.specify/templates/constitution-template.md`, `spec-template.md`, `plan-template.md`, `tasks-template.md`, and `checklist-template.md` in the CLI-created temp project. The spec pattern uses prioritized user stories, independent tests, Given/When/Then acceptance scenarios, requirements, and measurable outcomes. The plan pattern includes technical context, a constitution gate, and concrete project structure. The tasks pattern requires exact paths, dependencies, story mapping, and explicit completion markers. Checklist guidance distinguishes requirements-quality review from implementation completion.

### CLI execution record

- Existing local `specify version` reported **1.3.3.dev0** (development build), Python **3.14.7**, Windows. No CLI was installed or upgraded, and no global install was performed.
- Executed through RTK in an isolated OS-temp target:

  ```powershell
  rtk specify init "C:\Users\ahani\AppData\Local\Temp\spec-kit-001-angular22" --integration none --script ps --ignore-agent-tools --non-interactive
  ```

- The CLI output reported “Project ready”, selected integration `none`, PowerShell scripts, and installed bundled templates/shared scaffolding/workflow in the temp project. No coding-agent integration was installed. No branch or commit was requested.
- After initialization, `D:\MyPortfolio\.specify` was still absent; the output's target path was the temp project. The repository was not initialized in-place.
- The CLI-generated `spec-template.md`, `plan-template.md`, and `tasks-template.md` were copied to the three authorized project template paths. SHA-256 source/destination checks matched before local provenance/governance notes were added. The exact bundled version **1.3.3.dev0** is recorded in those templates. The local development CLI did not expose a source commit SHA.
- This feature's artifacts use a **template-based Spec Kit workflow** based on the actual generated templates. They were not created by running `/speckit-specify`, `/speckit-plan`, `/speckit-tasks`, `/speckit-implement`, or any other agent skill. Those commands were not run.

## 2. Angular update and runtime compatibility

- Official [Angular Update Guide](https://angular.dev/update-guide) says `ng update` cannot update an application across more than one major version at a time. The required sequence is 16→17→18→19→20→21→22, with a reviewed checkpoint after each hop.
- Official [Angular version compatibility](https://angular.dev/reference/versions) lists Angular 22 Node `^22.22.3 || ^24.15.0 || ^26.0.0`, TypeScript `>=6.0.0 <6.1.0`, and RxJS `^6.5.3 || ^7.4.0`. Node 24.19.0 is inside the Angular 22 range.
- The same official matrix lists these relevant Node ranges: Angular 16.1/16.2 `^16.14.0 || ^18.10.0`; Angular 17 `^18.13.0 || ^20.9.0`; Angular 18/19 `^18.19.1 || ^20.11.1 || ^22.0.0`; Angular 20/21 `^20.19.0 || ^22.12.0 || ^24.0.0`. Therefore Node 24.19.0 is unsuitable for the Angular 16 baseline but supports Angular 20–22. A compatible bridge is Node 18.19.1 through Angular 19, Node 20.19.0 for the 19→20 hop, and Node 24.19.0 for 20→21→22. Reconfirm patch-level ranges before executing updates.
- `npm view` earlier in the update work reported stable `@angular/core` 22.2.6 and stable `@angular/cli` 22.2.7; `next` was 22.3.0-rc.0. Current manifests target core 22.2.6 and CLI/build 22.2.7. This is registry metadata evidence, not proof that installed packages align.
- Relevant official references: [Standalone components](https://angular.dev/guide/components), [Lazy loading strategies](https://angular.dev/guide/routing/loading-strategies), and [`provideZoneChangeDetection`](https://angular.dev/api/core/provideZoneChangeDetection). Follow the user's constraints: no component path moves and no zoneless migration in this feature.

## 3. Current source observations

- `src/main.ts` calls `bootstrapApplication(AppComponent, appConfig)`.
- `src/app/app.config.ts` provides `provideZoneChangeDetection()`, `provideHttpClient()`, and Router providers.
- `src/app/app.routes.ts` declares lazy `loadComponent` routes for home/projects/about/services/resume using the existing component paths.
- `src/app/app.module.ts` and `src/app/app-routing.module.ts` are deleted in the current tree. Do not recreate them.
- All eight current `@Component` source files show `standalone: true`: AppComponent, About, Footer, Home, MyProjects, Navbar, SeeResume, and Services. Source annotations do not prove template imports or successful compilation.
- `src/app/loading.service.ts` exposes a boolean `BehaviorSubject`; a search found no application caller beyond the service-creation spec. This supports “not connected in the inspected source,” not a claim about an observed user-facing failure.
- Component timers remain in Home/About/Navbar/MyProjects. MyProjects calls `Aos.refreshHard()`. AOS setup and timer behavior must be checked against the current builder/scripts configuration before claiming safety.
- Package/config/source files are being edited by other owners. This writer did not modify dependencies or application source. Manifest/lock/install alignment remains unverified here.

## Decisions and open items

1. Preserve current `src/app/` file paths and public route names; lazy-load without a folder migration.
2. Keep Zone.js and `provideZoneChangeDetection`; no zoneless migration in this scope.
3. Keep the existing translation service and JSON dictionaries; protect Arabic text and RTL.
4. Describe lazy loading as an optimization opportunity; do not claim performance improvement without comparable measurements.
5. Trace the loading trigger, consumer, and responsible writer before changing the service or adding UI.
6. Verify sequential migration history and package/lock/install consistency; neither is established by manifest values alone.
7. Re-open the official Angular compatibility/update docs when executing later steps because their version table can change.


## 4. Current source-status and ownership recheck (2026-11-16)

This recheck is source inspection only. Through RTK, `rg -n 'standalone: true|@Component|loadComponent|provideZoneChangeDetection|bootstrapApplication|LoadingService|loading.service|Aos\.|scripts|polyfills' src/app src/main.ts angular.json` found:
- `bootstrapApplication` in `src/main.ts`; Zone provider in `src/app/app.config.ts`; lazy `loadComponent` records for the five existing paths in `src/app/app.routes.ts`; the old AppModule files are deleted in the current working tree.
- `standalone: true` in all eight current component source files. Template imports remain unverified.
- `LoadingService` references in its service and creation spec only; no application caller was found. This does not identify the user's intended loading flow.
- Zone.js remains in `angular.json` polyfills; AOS/timer behavior is not verified.

The current `package.json` and `package-lock.json` are both modified and declare Angular 22 package ranges; `.nvmrc` is 24.19.0. This documentation recheck did not inspect `node_modules`, execute npm audit/ls, compile, or establish the intermediate-major migration history. Worker1 owns dependency/version audit only; worker1's migration-audit matrix is excluded from this edit.

Current ownership recorded for this batch: worker2 About; worker4 Home; worker5 both locale JSON files as sole writer; worker6 index/translation/Navbar; worker7 read-only; worker8 the explicitly assigned documentation only; worker9 MyProjects and local bilingual project data. Worker3 has no scope specified in the current assignment. Worker1 is dependency/version audit only. App shell/bootstrap/routes and loading service have no assigned code writer in this record.

### Provenance correction

The CLI/version/temp-init statements above are based on the existing execution record: local Specify CLI 1.3.3.dev0, isolated temp target `C:\\Users\\ahani\\AppData\\Local\\Temp\\spec-kit-001-angular22`, integration `none`, PowerShell scripts, and agent tools ignored. The generated spec/plan/tasks templates were copied from that temp output. The earlier record says SHA-256 source/destination values matched before local notes were added, but the literal digest strings were not retained. A later hash read shows expected differences because provenance/governance notes have since changed the repository copies; the old exact digest values cannot be reconstructed from today's edited files and are not asserted here. No `/speckit-*` command was executed. The product intended by “Spacekit” is GitHub Spec Kit; it was used through this template-based CLI flow, not unavailable.
