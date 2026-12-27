# Angular 22 change detection review

**Scope:** Review of the installed Angular 22 change-detection schematic, Angular 22 API behavior, and the current application source. This is a source and documentation review only. The schematic was not run, and this document does not claim that the Angular 16→22 sequential migration was performed.

## Finding

Angular 22's default strategy for a component with no `changeDetection` property is `ChangeDetectionStrategy.OnPush`. The Angular API reference says OnPush is enabled by default. `ChangeDetectionStrategy.Eager` is the eager-checking strategy, and `Default` remains as a deprecated alias for `Eager`.

The installed `@angular/core` is `22.2.6`. Its `schematics/migrations.json` registers `change-detection-eager` at migration version `22.0.0`. The installed schematic source confirms its behavior:

- For a recognized `@Component` decorator with object-literal metadata and no `changeDetection` property, it inserts `changeDetection: ChangeDetectionStrategy.Eager` and imports `ChangeDetectionStrategy` from `@angular/core`.
- If the existing property is the imported `ChangeDetectionStrategy.Default`, it replaces `Default` with `Eager`.
- It leaves explicit strategies such as `OnPush` and expressions it cannot verify unchanged.

The Angular compiler implementation in the installed `@angular/compiler-cli` also selects OnPush by default for Angular major version 22 and later. The API page and the installed compiler and migration sources agree. Reading the registry and source does not establish that this schematic was executed in this repository.

## Effect of Zone-based configuration

The app currently configures `provideZoneChangeDetection()` and retains `zone.js` in the application and test polyfills. Angular documents `provideZoneChangeDetection` as enabling NgZone/ZoneJS-based change detection for a `bootstrapApplication` app.

That setting controls how asynchronous activity schedules application change detection. It does not change an individual component's strategy from OnPush to Eager. When a Zone task causes an application traversal, a clean OnPush component can still be skipped unless Angular has a reason to mark it for checking, such as a relevant input change, a template event, a changed signal read by the template, `markForCheck`, or an async-pipe notification. Eager components are checked when the traversal reaches them.

Therefore retaining Zone.js protects the existing Zone-based scheduling model, but by itself does not preserve pre-Angular-22 eager checking for components that omit `changeDetection`.

## Current source impact

The eight application components in the assigned scope had no explicit `changeDetection`: `AppComponent`, About, Footer, Home, MyProjects, Navbar, SeeResume, and Services. Each now explicitly uses `ChangeDetectionStrategy.Eager`, matching the installed schematic's compatibility transformation and preserving the pre-v22 eager default. The transformation was applied directly; the schematic was not executed.

The following source paths contain asynchronous updates to component state or view-bound values that deserve owner review before relying on the new default:

| Component | Inspected async/update paths | OnPush review point |
|---|---|---|
| Home | Language subscription, tracked `setTimeout` callbacks for typing state, and browser event listeners | Eager strategy preserves traversal updates for subscription/timer field writes. Timer cancellation and cleanup remain in place. |
| Navbar | Language and router-event subscriptions, scroll listener, and a focus timer | The language response arrives after the language-button event. Eager strategy ensures the later locale state is reflected when Zone triggers a traversal. |
| MyProjects | Language subscription, AOS timers, and modal focus timers | Eager strategy retains the old traversal behavior for filter/search state updated by the language subscription. |
| About | Language subscription and a clipboard-promise callback that adds a DOM notification | Eager strategy retains the old traversal behavior for language-bound state; notification remains direct DOM work. |

Footer computes its displayed date synchronously in its constructor. Services performs synchronous scroll work, SeeResume initializes AOS and exposes static resume data, and AppComponent has no view-bound asynchronous state in the inspected code. These observations describe source paths; they do not prove runtime behavior.

`TranslationService` loads locale data over `HttpClient` and publishes the result through `lang$`. Its consumers must be considered together with the affected component's change-detection strategy. `provideZoneChangeDetection` can schedule a traversal after the HTTP response, while an OnPush consumer may still require an appropriate notification.

The first isolated regression run reproduced two failures after the Arabic response: the navbar text remained `Home` and `aria-pressed` remained `false`. This exposed the Angular 22 default OnPush behavior in the language subscriber UI. The fix applies the schematic's Eager compatibility strategy to all eight in-scope components; it does not add `markForCheck` calls or alter the existing standalone, Zone, provider, lazy-route, timer, or cleanup design.

The AppComponent test now enables fixture auto-detection, triggers the actual language toggle, flushes the mocked HTTP responses from `fixture.ngZone`, and waits for fixture stability. It asserts the Arabic rendered nav text, `aria-pressed`, and document `lang`/`dir` without a post-response `fixture.detectChanges()`. The Home spec adds a real fixture/DOM check for the delayed `lang$` update and the rendered typing text plus `lang`/`dir`; the event is delivered by a Zone timer and the test waits for stability. This models the asynchronous Zone boundary while allowing the normal change-detection scheduler to update the view.

## Verification performed

- Isolated headless Karma run for AppComponent, HomeComponent, and TranslationService specs: **11 specs passed, 0 failed**. This generated only the isolated test bundle; it was not an application build.
- `rtk npx ngc -p tsconfig.app.json --noEmit`: passed.
- `rtk npx ngc -p tsconfig.spec.json --noEmit`: passed.
- `rtk npx tsc -p tsconfig.app.json --noEmit`: passed, no errors.
- `rtk npx tsc -p tsconfig.spec.json --noEmit`: passed, no errors.
- `rtk git -c safe.directory=D:/MyPortfolio diff --check -- <in-scope files>`: passed with no whitespace errors.

These compiler and isolated test results do not establish a production build, manual/visual behavior, or performance. The change-detection compatibility edit was applied to the current source and is not evidence that Angular's sequential per-major migration schematics were run.

## References

- [Angular `ChangeDetectionStrategy` API](https://angular.dev/api/core/ChangeDetectionStrategy): documents OnPush as the default, Eager behavior, and deprecated Default alias.
- [Angular `provideZoneChangeDetection` API](https://angular.dev/api/core/provideZoneChangeDetection): describes Zone-based change detection for applications bootstrapped with `bootstrapApplication`.
- Installed `@angular/core@22.2.6`: `node_modules/@angular/core/schematics/migrations.json` and `node_modules/@angular/core/schematics/bundles/change-detection-eager.cjs`.
- Installed `@angular/compiler-cli`: `node_modules/@angular/compiler-cli/bundles/chunk-I3LOGI4D.js`, which selects OnPush by default for Angular 22+.
