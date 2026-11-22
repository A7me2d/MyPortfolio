# Angular 22 production build report

**Date:** 2026-11-16  
**Build timestamp:** 2026-11-16T10:52:14.228Z (reported by Angular CLI)  
**Command:** `rtk npm run build -- --configuration production`  
**Result:** Exit code 0. Angular reported application bundle generation complete in 7.798 seconds. Output: `D:\MyPortfolio\dist\my-web`.

## Bundle sizes

Sizes below are from the Angular CLI production build report, which labels raw and estimated transfer sizes in kB. The file byte counts were separately read from the generated output. Transfer estimates are CLI estimates; they are not measurements from a browser network waterfall.

| Category | File/chunk | Raw | Estimated transfer |
|---|---|---:|---:|
| Initial JS | `main-E4Y3RUMU.js` | 305.38 kB (305,378 bytes) | 80.60 kB |
| Initial JS | `polyfills-LVNOU2XZ.js` | 35.88 kB (35,876 bytes) | 11.64 kB |
| Initial JS subtotal | | 341.25 kB (341,254 bytes) | 92.24 kB |
| Initial CSS | `styles-PW5B7SGA.css` | 376.25 kB (376,254 bytes) | 45.53 kB |
| **Initial total** | JS + CSS | **717.51 kB (717,508 bytes)** | **137.77 kB** |
| Lazy JS | `chunk-BHYpELDP.js` (`myprojects-component`) | 31.90 kB (31,898 bytes) | 7.93 kB |
| Lazy JS | `chunk-BxMaWf8c.js` (`about-component`) | 27.07 kB (27,075 bytes) | 5.01 kB |
| Lazy JS | `chunk-B4xq0eE0.js` (`home-component`) | 21.36 kB (21,356 bytes) | 5.19 kB |
| Lazy JS | `chunk-CzrrjdUO.js` (unnamed shared chunk) | 14.57 kB (14,566 bytes) | 4.50 kB |
| Lazy JS | `chunk-CdQd_u6S.js` (`see-resume-component`) | 3.76 kB (3,759 bytes) | 1.36 kB |
| Lazy JS | `chunk-FAwCz6_8.js` (`services-component`) | 3.76 kB (3,758 bytes) | 1.15 kB |
| **Lazy JS total** | six chunks | **102.41 kB (102,412 bytes)** | **25.14 kB** |
| Lazy CSS files | Separate emitted lazy `.css` files | 0 files | — |

Angular reports the initial total as 717.51 kB. The sum of individually rounded lazy chunk display values is 102.42 kB; the exact emitted lazy JS byte counts sum to 102,412 bytes (102.412 kB, displayed as 102.41 kB here). No separate lazy stylesheet file was emitted; this does not claim that component styles have no runtime representation.

## Budgets and diagnostics

Production build configuration has `initial` maximumWarning 500 kB / maximumError 1 MB, and `anyComponentStyle` maximumWarning 8 kB / maximumError 16 kB.

- **Initial budget:** warning. 717.51 kB exceeds the 500 kB warning threshold by 217.51 kB. It remains below the 1 MB error threshold. Budget was not changed or relaxed.
- **Component stylesheet budget:** no warning was emitted.
- **Angular CLI diagnostics:** 2 warnings, 0 errors. Build exit code was 0.
  1. Initial bundle exceeds its configured warning budget.
  2. CommonJS module `aos`, imported by `src/app/home/home.component.ts`, may cause optimization bailouts.
- No source, dependency, lockfile, or Angular configuration change was made in response: the build had no blocking failure. Suppressing the CommonJS notice or raising the budget would hide the observed condition rather than establish a fix. The warning-producing AOS package remains a potential optimization follow-up.

## Commands and verification boundary

- `rtk npm run build -- --configuration production` — **exit 0**; Angular bundle generation complete; **2 warnings, 0 errors**.
- `rtk proxy .\node_modules\@esbuild\win32-x64\esbuild.exe --version` — **exit 0**, reported `0.28.2`. No lifecycle approval was requested during this build; no npm settings or script approvals were changed.
- `rtk proxy powershell -NoProfile -Command "Get-ChildItem -LiteralPath dist/my-web -Recurse -File | Select-Object FullName,Length,LastWriteTime"` — read-only inventory of emitted files; found 6 lazy JS chunks and 1 CSS file.
- `rtk git status --short` — existing tracked and untracked team changes were present before the build and preserved. The production output is generated under `dist/my-web`.

This report records build output sizes and compiler diagnostics only. It is **not a Lighthouse report**, a Core Web Vitals measurement, a browser network trace, or a manual UI verification. Transfer sizes are Angular CLI estimates; actual delivery and lazy-load timing were not measured.
