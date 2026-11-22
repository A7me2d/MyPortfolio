# MyPortfolio Engineering Constitution

**Status:** Feature-level working constitution, proposed in this feature's documentation.  
**Version:** 1.0.0-proposed  
**Ratification:** Not recorded. This is not a company-wide policy.

## Core Principles

### I. Evidence before completion claims

Record code observations separately from compiler checks, automated checks, manual testing, and deployment. A task remains unchecked until its stated acceptance evidence exists. A manifest edit, route declaration, or `standalone: true` annotation alone does not prove that the application is integrated or operational.

### II. Preserve the existing product and working tree

Keep the current Angular app structure, public routes, Arabic and English copy, RTL behavior, and in-progress portfolio edits. Do not reset, replace, or reformat unrelated files. Do not move legacy components in this upgrade. Preserve existing behavior unless a reviewed requirement explicitly changes it.

### III. Upgrade dependencies one Angular major at a time

Use the official Angular update guide for every source/target pair and complete the sequence 16→17→18→19→20→21→22, reviewing changes at every stop. Resolve supported peers normally. Never use prereleases, `--force`, `--legacy-peer-deps`, or another dependency-resolution bypass. Keep manifests, lockfile, and installed tree aligned before declaring migration complete.

### IV. Standalone Angular with explicit boundaries

Every component is standalone and declares the imports its own template needs, including `CommonModule`, `FormsModule`, or `RouterModule` where applicable. Keep route loading lazy through `loadComponent` or a lazy route config while retaining current file paths. Put application providers in `app.config.ts` and bootstrap with `bootstrapApplication` after module responsibilities are replaced.

### V. Zone-based change detection for this upgrade

Keep `zone.js` and use `provideZoneChangeDetection`. Do not combine this migration with zoneless change detection. Timers, RxJS, AOS refresh behavior, and third-party integrations must remain inside the compatibility review.

### VI. Preserve localization and measured performance claims

Keep the existing JSON translation dictionaries and `TranslationService`; protect Arabic text, RTL direction, and bilingual behavior. Keep new local project copy in its assigned local component scope. Lazy routes may reduce initial code loading, but do not claim a performance gain without comparable recorded measurements.

### VII. Respect scope and operator controls

Each office writes only its assigned files; worker4 and worker7 are read-only. Worker8 owns the Spec Kit and migration documentation in this task. No database or deployment changes, commits, pushes, builds, or manual tests are part of this task. `tsc`/`ngc --noEmit` and isolated automated checks are permitted when the dependency owner confirms the tree is ready.

## Technical Constraints

- Runtime target: Angular 22 stable, with package metadata and compatibility evidence recorded in `research.md`.
- Current app provider contract: Zone-based, Angular Router lazy routes, existing translation service.
- Do not relocate components or introduce database/SSR/hosting changes.
- Loading remediation must first trace a real loading trigger and consumer; do not invent an unrelated spinner or claim the current service is connected.

## Workflow and Governance

- Use one writer per assigned file scope and keep unrelated working-tree changes intact.
- Run official Angular schematics one major at a time. Inspect each intermediate result before continuing.
- Run only authorized verification. This feature does not authorize a build or manual browser test.
- Record exact commands and outcomes. Distinguish “present in source” from “compiler-checked” and “verified in a user flow.”
- Amend this constitution only through a reviewed change. Until an operator ratifies it, it governs feature `001-angular22-modernization` only.
