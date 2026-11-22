# MyWeb

This project was originally generated with [Angular CLI](https://github.com/angular/angular-cli) version 16.2.11.

## Angular 22 migration status

The Angular 22 migration is **in progress**. `package.json` now specifies Angular 22 packages, but the installed dependency tree still resolves Angular 16 and the lockfile was not observed as updated. Some standalone/bootstrap/lazy-route scaffolding is present, but it has not been compiler-checked and does not establish a completed migration. See [ANGULAR_22_MIGRATION.md](./ANGULAR_22_MIGRATION.md) for the sequential runbook, eight-office ownership, Zone-based decision, loading remediation, compatibility evidence, and pending checks.

The documentation records the latest stable Angular 22 package release observed for this task. Component/configuration migration and loading repair must be marked complete only after their owners provide implementation and verification evidence. Existing portfolio edits must be preserved. Do not use prereleases or bypass peer dependency resolution with force/legacy flags.

## Development server

Run `ng serve` for a dev server. Navigate to `http://localhost:4200/`. The application will automatically reload if you change any of the source files.

## Code scaffolding

Run `ng generate component component-name` to generate a new component. You can also use `ng generate directive|pipe|service|class|guard|interface|enum|module`.

## Build

Run `ng build` to build the project. The build artifacts will be stored in the `dist/` directory.

## Running unit tests

Run `ng test` to execute the unit tests via [Karma](https://karma-runner.github.io).

## Running end-to-end tests

Run `ng e2e` to execute the end-to-end tests via a platform of your choice. To use this command, you need to first add a package that implements end-to-end testing capabilities.

## Further help

To get more help on the Angular CLI use `ng help` or go check out the [Angular CLI Overview and Command Reference](https://angular.io/cli) page.
