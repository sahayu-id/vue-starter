# Modules

## Overview

The core provides configuration and a typed Fetch transport. Query and Notifications ship as opt-in
integrations. The Example module illustrates a feature service. The default application shell
activates none of these three modules.

## Module Conventions

Keep feature endpoints, types, and components under `src/modules/<feature>/`. Export what consumers
need from `index.ts`. Keep page routing in `src/app/router/`, generic UI in `src/shared/`, and
transport behavior in `src/core/api/`. Activation happens through explicit imports and app
composition.

## Available Modules

### Core API Infrastructure

[The Fetch client](../src/core/api/index.ts) is core infrastructure available to modules. The shell
makes no API requests by default. The shared `api` instance uses
[`VITE_API_BASE_URL`](development.md#configuration). It exposes `request`, `get`, `post`, `put`,
`patch`, and `delete`. `apiRequest<T>()` delegates to `api.request<T>()`. Use `createApiClient()`
for a different base, client defaults, or a test-specific Fetch implementation.

| Request Detail   | Behavior                                                                                                                                                                                                                      |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| URLs             | Endpoints join the base. Absolute HTTP(S) URLs bypass it. Query parameters preserve existing query strings, repeat keys for arrays, and skip nullish values.                                                                  |
| Body and headers | Objects and arrays serialize as JSON. The client fills in a missing JSON content type. Native bodies such as `FormData` pass through so the browser can set the multipart boundary. Request headers override client defaults. |
| Response         | Defaults to JSON. Set `responseType` to `text`, `blob`, `arrayBuffer`, or `none` as needed. Empty JSON responses, HEAD, 204, 205, and `none` resolve to `undefined`.                                                          |
| Cancellation     | Pass an `AbortSignal`. The default timeout is 15 seconds. Set `timeoutMs` on the client or request, or use `0` to disable it.                                                                                                 |

Use `isApiError()` to distinguish `http`, `network`, `timeout`, `aborted`, `parse`, and `request`
failures. HTTP errors include status and attempt to extract a message and code from the body.
`details` can contain parsed JSON or raw text. Handle expected cancellations separately from errors
that need a user message. The type argument describes the response for TypeScript. Validate payloads
at the feature boundary when runtime guarantees matter.

The client covers transport. Tailor authentication in the feature or application through
`credentials` or an `Authorization` header when needed. Put token refresh, redirects, and request
policies in application or feature code. Use a separate client for each base and use Query if a
feature needs caching, deduplication, or retries.

JSON parsing reads the full response body before decoding it. Use a separate Fetch path for
streaming JSON and a feature wrapper if you need request or response interceptors.

### Example

[The Example service](../src/modules/example/api/exampleService.ts) shows how to place types and
endpoints together and inject a client for tests. `getItem(id, signal?)` and
`updateItem(id, input, signal?)` call placeholder `/example/items/:id` paths. Replace them with real
endpoints when adopting the pattern. The example has no route, backend, or default app wiring.

### Query

The optional [Query module](../src/modules/query/index.ts) wraps `@tanstack/vue-query` for
server-state caching. The dependency is installed with the starter. Activate it by importing
`installQuery` from `@/modules/query`, calling `createApplication()`, and calling
`installQuery(app)` before mounting the returned app. Keep the global stylesheet import when
replacing the default entry point. Pass a custom client with `installQuery(app, { client })`. The
legacy Vue Devtools v6 panel has its own opt-in option, `enableDevtoolsV6Plugin`.

Wrap a feature service in `useQuery` with a stable query key and forward the query signal.

```ts
import { useQuery } from '@tanstack/vue-query'

import { exampleService } from '@/modules/example'

const item = useQuery({
  queryKey: ['example', 1],
  queryFn: ({ signal }) => exampleService.getItem(1, signal),
})
```

Queries are fresh for 30 seconds by default. Transient failures can retry once. Cancellations, parse
and request errors, and HTTP 4xx responses skip retries. Mutations have retries turned off.
`createAppQueryClient(config)` merges overrides with the starter defaults. A provider is required
for consumers, and a service still needs a real backend outside tests.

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
2. Call the existing API client from a feature service if it needs remote data. Accept a client
   where test isolation benefits from injection.
3. Compose the feature in a page and register any routes explicitly. Install optional integrations
   at the consuming entry point or layout and test the resulting behavior.

## Removing a Module

- **Example.** Remove `src/modules/example/` and its service tests, along with any application
  imports you added.
- **Query.** Remove the plugin installation, client configuration, and Query consumers. Remove the
  module and `@tanstack/vue-query` when unused.
- **Notifications.** Remove `AppToaster` and `notify` calls. Remove the module and `vue-sonner` when
  unused.

When removing an integration, update its unit and integration tests and the Playwright fixture that
imports it. Keep the core transport available to other services. Add further form, table, date, or
utility libraries when a feature needs them.
