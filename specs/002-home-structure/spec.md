# Feature Specification: Home Structure Refactor

**Feature**: `002-home-structure`  
**Status**: Implemented; see `tasks.md` for evidence.  
**Owner**: Home implementation owner; manager integrates the parent.  
**Source of truth**: Existing Home source and the current project's `.specify/templates/spec-template.md`.

## Goal

Refactor the Home page into a small orchestration component and focused standalone Hero and Openzero components. Remove duplicated social-link markup by using one shared representation while preserving the current page's content, appearance, interaction, and behavior. This is a structural refactor, not a visual redesign.

## Scope and files

Implementation is expected to touch only the Home feature files under `src/app/home/`: `home.component.ts/html/scss`, new `hero` component TS/HTML/SCSS, new `openzero` component TS/HTML/SCSS, and a shared social-links representation in that feature (shape/location chosen after checking existing conventions). Manager owns parent integration and sequencing. No route, navbar, translation dictionary, dependency, global style, deployment, or unrelated component changes are included.

## User stories and acceptance criteria

### US1 — Preserve the current Home experience (P1)

As a visitor, I want the refactored Home route to retain its established content and behavior.

- Keep the existing Home route and initial immediate content rendering; do not restore an artificial loading state or timer.
- Keep current section order, layout, responsive breakpoints, spacing, typography, and visual styling; no redesign or content rewrite.
- Preserve current AR/EN localized strings, language switching, RTL behavior, labels, and accessibility semantics.
- Preserve responsive video source selection, autoplay/muted behavior, media visibility rules, and graceful playback failure behavior.
- Preserve existing 3D/Openzero story behavior, scroll progress, canvas lifecycle/cleanup, reduced-motion behavior, and ordinary motion on supported devices.
- Preserve interactions and current links; no external/internal HR or Jira material is introduced.

### US2 — Separate Home responsibilities (P1)

As a maintainer, I want Home to coordinate sections while Hero and Openzero own their respective markup and behavior.

- `HomeComponent` remains standalone and composes standalone Hero and Openzero components.
- Child components declare template imports they use; retain existing component paths and Angular conventions.
- Move only the responsible existing Home markup/behavior into each child. Avoid unrelated cleanup or behavior changes.
- Keep social links represented once and render the same links, order, accessible names, destinations, and localized labels as before.
- Parent integration is performed by the manager after the Home owner completes and reports the isolated Home files.

### US3 — Verify the refactor safely (P1)

As the maintainer, I want compiler and regression evidence before accepting integration.

- No task is marked complete based on a plan, source presence, or owner narration alone.
- The implementation owner records changed paths and checks actually run. Manager then integrates the parent and runs the authorized lightweight Angular/TypeScript checks.
- No build, manual/browser test, deployment, commit, or push is part of this authorization.

## Explicit non-goals

- Visual redesign, new copy, new interactions, new media, or new motion.
- Changing routes, translation system/dictionaries, global styles, dependencies, Angular architecture, or unrelated pages.
- Changing video assets, sources, controls, or mobile/reduced-motion policy.
- Moving Home feature paths outside `src/app/home/`.

## Constraints and unknowns to confirm during implementation

- Inspect current Home markup/styles and component APIs before deciding exact child inputs/outputs and social-link data shape.
- Determine existing social-link duplication from source; preserve semantics and destinations exactly.
- Confirm which existing styles are Home-scoped versus global and avoid changing styles outside the feature.
- Preserve the current Home spec and add/update checks only within explicit authorization; no manual tests are authorized.

## Acceptance gate

Accept only when the scoped extraction is integrated by the manager, the Home route and behavior contracts above remain intact by source review, and authorized compiler/isolated automated checks have recorded successful results. Visual equivalence cannot be inferred from compilation; it requires separate evidence and authorization. No completion is claimed by this specification.
