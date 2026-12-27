# Implementation Plan: Home Structure Refactor

**Feature**: `002-home-structure`  
**Status**: Implemented; see `tasks.md` for evidence.  
**Spec**: `specs/002-home-structure/spec.md`  
**Templates**: Project-local GitHub Spec Kit templates under `.specify/templates/`.

## Approach

Perform a narrow extraction within `src/app/home/`. The Home parent remains a small route-facing orchestrator. Extract existing Hero and Openzero responsibilities into standalone components; centralize repeated social-link data/markup once. Transfer existing content and styles without redesign, then have the manager integrate the parent after the Home implementation owner reports completion. Keep component paths in the Home feature and preserve all current behavior.

Tailwind First guidance was read. Follow existing Home styles and conventions for this preservation refactor; do not introduce Tailwind or rewrite styles solely to apply utilities. No configuration/dependency changes.

## Ownership and file boundaries

- **Home implementation owner (worker4 per current portfolio ownership)**: sole writer for Home feature files only: existing Home TS/HTML/SCSS, new Hero TS/HTML/SCSS, new Openzero TS/HTML/SCSS, and shared social-links data/markup in `src/app/home/`. Keep new files inside that scope.
- **Manager**: sequential integration of the parent Home component and review of the Home owner's diff/report. Parent integration changes only the assigned Home parent file(s); no concurrent edits to the same paths.
- **Other offices**: no Home implementation writes. Translation/Navbar/JSON owners retain their existing scopes.
- **Documentation owner**: feature 002 spec/plan/tasks only.

If actual current assignment differs, pause the affected write and update ownership before changing files; this plan does not grant access to unassigned files.

## Ordered implementation

1. Read and map the existing Home template, component logic, styles, tests, routes, and current shared link markup. Record a concise behavior inventory before extraction: section order, AR/EN/RTL, videos and viewport conditions, 3D/canvas lifecycle, scroll/motion handling, reduced motion, social links, and immediate rendering.
2. Extract Hero into a standalone child while preserving inputs/bindings, markup, scoped styles, translations, responsive behavior, and links.
3. Extract Openzero into a standalone child while preserving the story structure, Three.js scene loading/cleanup, canvas behavior, scroll progression, responsive behavior, and reduced-motion handling.
4. Deduplicate the repeated social links using one local representation. Verify exact hrefs, ordering, accessible labels, and localized output against the original source.
5. Keep Home as orchestrator; manager integrates the parent after child APIs and files are ready. Do not move route definitions or change Home path.
6. Manager reviews the combined diff for scope and behavior preservation, then runs only authorized `ngc --noEmit`/`tsc --noEmit` and isolated automated checks. Record exact commands/results. No production build or manual browser test.

## Risks and mitigations

- **Style drift from moving markup**: move relevant scoped declarations with their original selectors; compare source before/after; no redesign.
- **Changed child initialization or teardown**: preserve lifecycle timing, async scene import guards, event listeners, and cleanup; manager reviews integrations.
- **Localization/RTL regression**: retain current keys/translation bindings and direction-aware behavior; do not alter dictionaries.
- **Video behavior regression**: preserve separate compact/desktop source selection, autoplay/mute flags, conditional display, and playback rejection handling.
- **Accessibility/link regression**: carry over semantic elements, ARIA labels, keyboard behavior, exact destinations, and order.
- **Motion regression**: preserve reduced-motion preference and existing 3D/parallax behavior; no claims of visual equivalence without evidence.

## Completion evidence

This plan creates no implementation evidence. Task statuses stay pending until actual owner changes and manager integration/check results are available. Compilation alone cannot establish visual, responsive, media, or motion parity.
