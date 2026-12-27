# Requirements Checklist: Angular 22 modernization

**Purpose**: Review whether requirements are clear, scoped, measurable, and traceable.  
**Created**: 2026-11-16  
**Feature**: `../spec.md`  
**Review ownership**: Reviewer-owned; no items are marked satisfied in this draft.  
**Marker meaning**: `[x]` only after a reviewer verifies the requirement-quality criterion. It does not mean implementation is complete.

## Scope and compatibility

- [ ] CHK001 Does the spec distinguish source changes from verified migration behavior?
- [ ] CHK002 Does the spec distinguish reviewed per-major applicability from unrecorded historical `ng update` execution, and constrain future commands to one major?
- [ ] CHK003 Are Node, TypeScript, and RxJS ranges tied to the official Angular matrix at execution time?
- [ ] CHK004 Does the spec prohibit prereleases, `--force`, `--legacy-peer-deps`, and unreviewed major jumps?
- [ ] CHK005 Is the distinction between package manifest, lockfile, installed tree, and compiler checks clear?

## Components, routes, and Zone

- [ ] CHK006 Does every component require `standalone: true` and explicit template-specific imports?
- [ ] CHK007 Are all current route paths and existing component locations explicit?
- [ ] CHK008 Is the existing `bootstrapApplication`/`app.config.ts`/lazy-route scaffold treated as observed source, not presumed complete?
- [ ] CHK009 Is Zone-based change detection required through `provideZoneChangeDetection` with `zone.js` retained?
- [ ] CHK010 Are timers, AOS initialization, and third-party scripts included in the compatibility review?

## Loading behavior

- [ ] CHK011 Does the requirement accept immediate Home content without a synthetic loader, and require an identified product flow before adding async loading feedback?
- [ ] CHK012 Are overlap/error/cancel loader rules excluded unless a concrete async UX requirement is established?
- [ ] CHK013 Does the spec avoid requiring a global spinner when no real loading flow exists?
- [ ] CHK014 Does the spec avoid edits to unassigned loading files while no flow is identified?

## Localization, performance, privacy, verification

- [ ] CHK015 Are JSON dictionaries single-writer and Arabic/RTL preservation requirements clear?
- [ ] CHK016 Are performance comparisons authorized but left pending until worker4 supplies comparable metrics, with no premature gain claim?
- [ ] CHK017 Are verification commands limited to no-emit compiler checks and isolated automated checks under current authorization?
- [ ] CHK018 Does the scope record the current production-build/visual/performance authorization while still excluding deployment, DB, commit, and push?
- [ ] CHK019 Are private HR/Jira documents, identifiers, and links excluded from project output?
- [ ] CHK020 Do tasks preserve unrelated working changes and name exact owners/dependencies?

## Notes

- Items remain unchecked pending independent requirements-quality review; this checklist does not report implementation or test completion.
- This checklist follows the shape of the CLI-generated Spec Kit `checklist-template.md`; provenance is recorded in `research.md`.
- Checklist completion is separate from implementation and verification status.

- [ ] CHK021 Is the worker2 Eager migration and post-fix compiler evidence separated from pending build, visual, and performance acceptance?
