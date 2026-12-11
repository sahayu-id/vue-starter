# Optional Modules

The starter is designed to work without any optional module. It ships two optional modules —
server-state management and toast notifications — but neither is registered by the application
shell. The other evaluated libraries are documented as opt-in additions.

For the general module model, see [Modules](modules.md). For testing commands, see
[Testing](testing.md).

## Principles

- **Optional by default.** Importing or removing a module does not require changes to `core`,
  `shared`, or unrelated features.
- **No global registration.** `src/app/bootstrap.ts` does not install optional modules. Activation
  happens at the entry point or layout that chooses to use them.
- **No cross-module coupling.** Query does not import notifications, notifications do not import
  query, and neither imports a business module.
- **Core stays independent.** `src/core/api/` remains the transport layer. Query uses it; it does
  not replace it.
- **Small public surface.** Each module exposes only what call sites need and can be removed with a
  directory deletion plus `bun remove`.

## Candidate evaluation

| Library            | Status      | Why                                                                  |
| ------------------ | ----------- | -------------------------------------------------------------------- |
| TanStack Vue Query | Implemented | Adds request caching, deduplication, retries, and invalidation.      |
| Vue Sonner         | Implemented | Accessible toast queue, animations, promises, and swipe dismissal.   |
| VeeValidate + Zod  | Deferred    | VeeValidate 4 supports Zod 3 only; Zod 4 would be pinned back.       |
| VueUse             | Deferred    | Most needs are native; add it only for a concrete composable.        |
| date-fns           | Deferred    | `Intl.DateTimeFormat` covers common formatting without a dependency. |
| TanStack Vue Table | Deferred    | Valuable for complex tables, but no table screen exists yet.         |

## Dependency strategy

Implemented modules use regular `dependencies`.

- The application source imports them directly, so they are required at build time.
- `optionalDependencies` still install by default and still fail the build when the package is
  missing, so they do not make a source-level import optional.
- `peerDependencies` describe requirements for libraries, not applications. Consumers of this
  starter would have to install them manually for no benefit.

Deferred modules use **documented opt-in installation**. No package is installed until a feature
needs it. This keeps the starter's dependency footprint honest and avoids locking in a version that
may not fit the next feature.

No runtime plugin registry, feature-flag system, or CLI is used. A module is enabled by importing it
where it is needed.

---

## Query

**Package:** `@tanstack/vue-query@5.108.7` (regular dependency)

Vue Query manages server state: cached responses, request deduplication, background refetches,
retries, mutations, and invalidation. Pinia remains for shared client state; the two solve different
problems.

### Activation

Call `installQuery` once before mounting. This example replaces the one-line `bootstrap()` call in
`src/main.ts`; `src/app/bootstrap.ts` itself is untouched.

```ts
// src/main.ts
import '@/styles/main.css'

import { createApplication } from '@/app/bootstrap'
import { installQuery } from '@/modules/query'

const { app } = createApplication()
const queryClient = installQuery(app)

app.mount('#app')
```

`installQuery` returns the `QueryClient`. Keep the reference if you need to prefetch or invalidate
outside components. Pass a custom client when you need different defaults:

```ts
import { createAppQueryClient } from '@/modules/query'

const queryClient = installQuery(app, {
  client: createAppQueryClient({
    defaultOptions: {
      queries: { staleTime: 60_000 },
    },
  }),
})
```

`installQuery` also accepts `enableDevtoolsV6Plugin: true` for the legacy Vue Devtools v6 panel; it
is disabled by default. Activation must happen before `app.mount('#app')`.

### Defaults

- Queries are fresh for 30 seconds.
- One retry is allowed for network errors, timeouts, 5xx responses, and unknown errors.
- Cancellations, parse errors, request construction errors, and 4xx responses are not retried.
- Mutations do not retry.

`shouldRetryQuery` is exported if a feature wants to compose or inspect the policy.

### Usage with the existing API client

The query function receives an `AbortSignal`. Pass it to the existing Fetch client so navigation and
component unmounts cancel in-flight requests.

```ts
import { useQuery, useQueryClient } from '@tanstack/vue-query'

import { api } from '@/core/api'
import type { ExampleItem } from '@/modules/example/types'

const queryClient = useQueryClient()

const items = useQuery({
  queryKey: ['example', 'items'],
  queryFn: ({ signal }) => api.get<ExampleItem[]>('/example/items', { signal }),
})

async function refreshItems() {
  await queryClient.invalidateQueries({ queryKey: ['example', 'items'] })
}
```

Keep query keys and endpoint knowledge in the feature that owns them. Do not add feature endpoints
to `src/modules/query/`.

### Removal

1. Remove the `installQuery(app)` line from the entry point.
2. Delete `src/modules/query/`.
3. Run `bun remove @tanstack/vue-query`.

Nothing in `core`, `shared`, or the layouts references the module.

---

## Notifications

**Package:** `vue-sonner@2.0.9` (regular dependency)

Vue Sonner provides a small toast state machine, accessible markup, promise-aware toasts, and
dismiss animations. The module wraps it in a stable facade and maps its palette to the starter's
semantic tokens.

### Activation

Mount `<AppToaster />` once in the layout or page tree that should display toasts. It is not mounted
automatically.

```vue
<!-- src/layouts/DefaultLayout.vue -->
<script setup lang="ts">
import { AppToaster } from '@/modules/notifications'
</script>

<template>
  <div>
    <slot />

    <AppToaster />
  </div>
</template>
```

Then call `notify` from any component, composable, or service:

```ts
import { notify } from '@/modules/notifications'

notify.success('Profile saved')
notify.error('Could not save changes', { description: 'Check your connection and try again.' })
notify.info('Export is ready', { action: { label: 'Download', onClick: download } })
```

Promise toasts update from loading to success or error automatically:

```ts
notify.promise(saveProfile(), {
  loading: 'Saving profile…',
  success: 'Profile saved',
  error: 'Could not save profile',
})
```

The facade also exposes `show`, `warning`, `message`, `loading`, and `dismiss`:

```ts
notify.show('Neutral message')
notify.warning('Storage is almost full')
notify.loading('Preparing export…')
notify.dismiss(toastId)
```

### Theming

`AppToaster` maps Sonner's CSS variables to `--popover`, `--border`, `--success`, `--destructive`,
and the other semantic roles. Its default `theme` is `system`; it observes the document's `dark`
class and `data-theme` attribute so Sonner's internal light/dark details follow the application
without importing the theme store. By default toasts use the semantic popover surface with
type-colored icons. Pass `richColors` to opt into fully colored success, info, warning, and error
backgrounds; those use the same mapped semantic variables.

Pass normal `ToasterProps` to customize position, duration, rich colors, or toast classes:

```vue
<AppToaster position="bottom-right" :duration="5000" rich-colors />
```

Custom toast classes are appended to the module defaults instead of replacing them, so semantic
typography survives feature-level overrides.

### Removal

1. Remove `<AppToaster />` and its import.
2. Replace `notify.*` call sites with another solution or remove them.
3. Delete `src/modules/notifications/`.
4. Run `bun remove vue-sonner`.

No global plugin, provider, or CSS import outside the module is required.

---

## Deferred modules

The recipes below are intentionally not installed. Run the command when the feature exists, keep the
code in a feature module, and remove the package if the feature is removed.

### VeeValidate + Zod

**Why deferred:** `@vee-validate/zod@4.15.1` declares a peer dependency on Zod `^3.24.0`. The current
Zod release is 4.x, and VeeValidate 5 is still beta. Installing forms now would pin the starter to
Zod 3.

```sh
bun add vee-validate@4.15.1 @vee-validate/zod@4.15.1 zod@3.25.76
```

Use it only for forms that need schema validation. Simple forms can stay on native constraints and
the existing `Field` component.

```ts
// src/modules/forms/validation.ts
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'

export const profileSchema = toTypedSchema(
  z.object({
    name: z.string().min(1, 'Name is required'),
    email: z.string().email('Enter a valid email'),
  }),
)
```

```vue
<script setup lang="ts">
import { useForm } from 'vee-validate'

import { profileSchema } from '@/modules/forms/validation'

const { defineField, errors, handleSubmit } = useForm({
  validationSchema: profileSchema,
})

const [name, nameProps] = defineField('name')
const [email, emailProps] = defineField('email')
</script>
```

Do not add a global validation plugin or force every form through VeeValidate.

### VueUse

**Why deferred:** Vue, the browser, and the existing stores already cover the common cases.
`matchMedia`, `localStorage`, `ResizeObserver`, and event listeners do not need a library. Add VueUse
when a specific composable removes real code.

```sh
bun add @vueuse/core@15.1.0
```

Prefer importing a single composable and keeping it inside the feature that uses it. Do not re-export
the entire VueUse surface from `shared`.

### date-fns

**Why deferred:** `Intl.DateTimeFormat` handles display formatting in the user's locale. Add
date-fns only for arithmetic, parsing, or time-zone-adjacent work that native APIs make awkward.

```sh
bun add date-fns@4.4.0
```

Keep business calendar rules in the feature, not in `core` or `shared`.

### TanStack Vue Table

**Why deferred:** It is a strong headless table engine, but it adds a column model, sorting,
filtering, and state management that only pay off with a real table screen.

```sh
bun add @tanstack/vue-table@9.3.1
```

Keep table state and column definitions in the feature. Render rows with shared primitives or
feature components; do not let the library dictate the visual design.

---

## Testing

```sh
bun run test
```

Unit tests cover:

- Query client defaults, override merging, and retry policy.
- `installQuery` providing a client to `useQuery`/`useQueryClient`, including the abort signal.
- `notify` delegation for typed, promise, and dismiss calls.
- `AppToaster` rendering a toast and preserving custom classes and position.

Integration tests in `tests/integration/query-api.spec.ts` exercise caching, deduplication, retry
decisions, and cancellation through the real API client. `tests/integration/notifications-theme.spec.ts`
verifies that toasts follow the resolved DOM theme without importing the Pinia theme store.

Playwright covers the modules through `e2e/fixtures/optional-modules.html`. The fixture installs
Query and mounts `AppToaster`, while requests are intercepted by the browser test. It is not part of
the application build, so the default bootstrap continues to ship without either module.

```sh
bun run test
bun run test:e2e
```

The rest of the test suite continues to run without either module installed as a plugin. See
[Testing](testing.md) for the full command and CI flow.
