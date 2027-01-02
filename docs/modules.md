# Modules

## Overview

Query and Notifications ship as opt-in integrations. API integration is project-specific and is
added by the features that need it.

## Module Conventions

Keep feature code under `src/modules/<feature>/`. Export what consumers need from `index.ts`.
Keep page routing in `src/app/router/` and generic UI in `src/shared/`.

## Available Modules

### Query

The optional [Query module](../src/modules/query/index.ts) wraps `@tanstack/vue-query` for
server-state caching. The dependency is installed with the starter. Activate it by importing
`installQuery` from `@/modules/query`, calling `createApplication()`, and calling
`installQuery(app)` before mounting the returned app. Keep the global stylesheet import when
replacing the default entry point. Pass a custom client with `installQuery(app, { client })`. The
legacy Vue Devtools v6 panel has its own opt-in option, `enableDevtoolsV6Plugin`.

Give `useQuery` a stable query key and a project-specific query function. Forward the query signal
to operations that support cancellation.

Queries are fresh for 30 seconds by default and retry failures once. Set `retry` on a query to
override this behavior. Mutations have retries turned off. `createAppQueryClient(config)` merges
overrides with the starter defaults.

### Notifications

The optional [Notifications module](../src/modules/notifications/index.ts) wraps `vue-sonner`.
Activate it by importing and mounting one `AppToaster` in the active shell or layout. Then use
`notify.success()`, `notify.error()`, or the other typed methods such as `notify.promise()` and
`notify.dismiss()` from `@/modules/notifications`.

The toaster defaults to bottom-right placement and shows a close button. Its default theme follows
the resolved document theme through DOM attributes and semantic CSS variables. The module imports
its own styles and accepts Sonner props for options such as position, duration, rich colors, and
toast classes. Toasts need a mounted toaster, and messages should supplement persistent feedback for
important errors.

The [browser fixture](../e2e/fixtures/optional-modules.html) activates both Query and Notifications
for testing. It is a separate entry point from the default production app.

## Creating a Module

1. Create `src/modules/<feature>/`. Add only the types, endpoints, UI, and public exports needed for
   that feature.
2. Compose the feature in a page and register any routes explicitly. Install optional integrations
   at the consuming entry point or layout and test the resulting behavior.

## Removing a Module

- **Query.** Remove the plugin installation, client configuration, and Query consumers. Remove the
  module and `@tanstack/vue-query` when unused.
- **Notifications.** Remove `AppToaster` and `notify` calls. Remove the module and `vue-sonner` when
  unused.

When removing an integration, update its unit and integration tests and the Playwright fixture that
imports it.
