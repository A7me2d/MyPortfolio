# Feature Specification: Angular 22 modernization and Home immediate-render correction

**Feature Branch**: `001-angular22-modernization` (feature identifier only; no Git branch was created)  
**Created**: 2026-11-16  
**Status**: In progress. Stable Angular 22 dependency alignment and no-emit compiler checks are reported verified; final build, visual, and performance acceptance remain pending.  
**Input**: User-authorized Angular 16→22 modernization, standalone components, lazy routing, Zone-based bootstrap, and removal of the artificial Home loading state.

## User Scenarios & Testing

### User Story 1 — Open the existing portfolio on supported Angular 22 (Priority: P1)

As a visitor, I can use the existing portfolio routes and content on the current stable Angular 22 tree, while the app retains its route paths, translations, and interaction behavior.

**Why this priority**: An aligned framework/runtime baseline and verified component compilation are prerequisites for the remaining runtime and visual acceptance.

**Independent Test**: Review dependency and route configuration, and use app/spec no-emit compiler checks. The manager and worker7 report successful Angular compiler checks; worker7 also reports successful TypeScript checks. No build or manual route test is claimed.

**Acceptance Scenarios**:

1. **Given** the current manifest, lockfile, and installed tree target stable Angular 22, **When** maintainers review the documented 16→22 applicability, **Then** the report distinguishes compatibility guidance from execution history. No historical `ng update` run is claimed. Any future `ng update` invocation must move one major at a time without peer-dependency bypasses.
2. **Given** supported Angular 22 and Node versions, **When** a visitor navigates to `/home`, `/projects`, `/about`, `/services`, or `/resume`, **Then** the established route works and its page component loads lazily from its existing source path.
3. **Given** any Angular component in `src/app/`, **When** its decorator and template are compiled, **Then** it declares `standalone: true` and imports the Angular directives, forms, and router bindings its template uses.
4. **Given** the application initializes, **When** providers are registered, **Then** `src/main.ts` uses `bootstrapApplication`, `src/app/app.config.ts` supplies the app providers, and Zone.js remains enabled with `provideZoneChangeDetection`.

### User Story 2 — View Home content immediately (Priority: P1)

As a visitor, I see the Home page as soon as the route/component is rendered, without an artificial loading screen or timer delaying its real content.

**Why this priority**: A synthetic loader delayed portfolio content despite there being no identified asynchronous Home operation that required it.

**Independent Test**: An automated Home component check creates the component and runs initial change detection, then asserts `#home` is present and `.loading-container` is absent. The existing Home test source contains these assertions; worker4/worker6 report automated verification separately from implementation. Do not add a timer, sleep, or loader to satisfy this test.

**Acceptance Scenarios**:

1. **Given** the Home route component is created, **When** initial change detection runs, **Then** the page content is present without a synthetic loading placeholder or artificial delay.
2. **Given** the visitor changes language, **When** localized content updates, **Then** the Home page remains visible and the selected language content is rendered.
3. **Given** no real asynchronous user action requires loading feedback, **When** the Home route renders, **Then** no global or Home loading UI is introduced. A future genuine async interaction may specify its own feedback contract in a separate requirement.


### User Story 3 — Retain Arabic, RTL, and measured outcomes (Priority: P2)

As an Arabic- or English-speaking visitor, I continue to see the localized portfolio correctly, while maintainers can assess performance changes without presenting unmeasured gains as facts.

**Why this priority**: The migration must preserve current user-facing content while changing framework internals.

**Independent Test**: Worker7 reports automated parity for 124 JSON keys. Visible Arabic/RTL and content review remains pending. Performance claims require comparable before/after measurements; none are recorded.

**Acceptance Scenarios**:

1. **Given** either language is selected, **When** a migrated route renders, **Then** its keys and visible copy resolve through the current translation service and Arabic layout remains RTL.
2. **Given** lazy loading or another performance change is present, **When** results are described, **Then** no numeric gain is claimed without comparable recorded measurements.

## Edge Cases

- A major update fails to apply its schematic or reports peer conflicts: stop at that major, resolve using supported versions, and do not use `--force` or `--legacy-peer-deps`.
- If manifest, lockfile, or installed dependency tree disagree, record and resolve the actual mismatch; working-tree modifications alone are not evidence of failure.
- A standalone route component lacks a template import: compiler validation remains pending until its owner corrects the component.
- AOS refresh and component timers coexist with Zone change detection: preserve Zone-based bootstrap and review those paths before changing scripts or detection strategy.
- The existing LoadingService has no confirmed application consumer; do not invent an async loading requirement or restore the removed Home placeholder.
- Arabic strings, interpolation keys, or RTL direction change during template work: review both languages and preserve JSON ownership.

## Requirements

### Functional Requirements

- **FR-001**: The app MUST target stable Angular 22 packages with a matching lockfile and supported TypeScript/RxJS/Node versions.
- **FR-002**: The migration record MUST distinguish documented per-major applicability from executed `ng update` history. No multi-major `ng update` may be run; any future update invocation MUST advance one major at a time. Current 22.2 package/lock/install state is not proof that historical schematics ran.
- **FR-003**: Every component MUST be standalone and declare imports required by its own template.
- **FR-004**: Existing route paths MUST remain unchanged, route components MUST load lazily, and legacy component file locations MUST remain unchanged in this feature.
- **FR-005**: Application initialization MUST use `bootstrapApplication` with `app.config.ts`; `AppModule` responsibilities MUST be absent or replaced.
- **FR-006**: Change detection MUST remain Zone-based through `provideZoneChangeDetection`; `zone.js` MUST remain in polyfills.
- **FR-007**: The Home route MUST show its real page content on initial render without synthetic loading UI or an artificial timer. Do not add loading feedback without an identified asynchronous user action and an explicit UX requirement for it.
- **FR-008**: The existing English/Arabic JSON translation system and RTL behavior MUST be preserved; only the assigned writer may edit both locale files.
- **FR-009**: Work MUST preserve unrelated working-tree edits and stay within the assigned offices' single-writer scopes.
- **FR-010**: No dependency bypass, database/deployment change, commit, push, build, or manual test may be performed under the current authorization.

### Key Entities

- **Angular route**: Existing URL path mapped to a standalone component using lazy loading.
- **Initial Home render**: The Home page content is available on initial component render without an artificial loading gate.
- **Locale dictionary**: Existing English or Arabic JSON content consumed by the current translation service.
- **Verification record**: Exact command, outcome, and evidence for a task; distinct from source inspection.

## Success Criteria

### Measurable Outcomes

- **SC-001**: Angular, CLI/build, TypeScript, RxJS, and Node versions are within official compatibility ranges, and manifest, lockfile, and installed dependency tree agree.
- **SC-002**: The migration audit documents relevant per-major applicability and explicitly records that sequential `ng update` execution is not evidenced; future update commands remain one-major-at-a-time.
- **SC-003**: All components compile as standalone with required template imports; Angular compiler checks pass for app and spec targets.
- **SC-004**: The route table preserves each current path and lazy-loads its existing component path; source mapping is compiler-checked. Browser navigation/visual acceptance is separately pending.
- **SC-005**: The Home component renders `#home` on initial change detection and has no `.loading-container`; its automated regression check asserts both and worker4/worker6 report it verified. No asynchronous loading lifecycle is required without a confirmed product flow.
- **SC-006**: Automated parity for 124 English/Arabic keys is reported; visible Arabic/RTL/content review remains pending, and no internal HR/Jira material appears in project output.
- **SC-007**: Any performance improvement claim is supported by comparable stored measurements; otherwise it remains qualitative.

## Assumptions and Open Decisions

- The migration audit and worker7 report confirm current manifest/lock/install top-level alignment with stable Angular 22 ranges; no reinstall or reset is required merely because those files are uncommitted.
- Node `24.19.0` is compatible with Angular 22's documented Node range but not the historical Angular 16 range. Select intermediate runtimes from the official matrix for each update checkpoint.
- The app uses AOS refresh calls and timer-based interactions; static configuration and compiler checks do not establish their runtime or visual behavior.
- The Home fake loading UI has been removed as a project bug fix. No real LoadingService consumer is confirmed; do not add a loader requirement absent an identified async UX need.
- No performance target or comparable before/after metrics are available; make no measured performance claim. Build and visual review remain pending.
