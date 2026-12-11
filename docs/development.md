# Development Guide

This guide covers the common extension tasks. Read [Architecture](architecture.md) first for the
responsibilities and dependency boundaries behind these examples.

## Before you start

```sh
bun install
bun run dev
```

Run the relevant checks while working:

```sh
bun run test:watch
bun run lint
bun run typecheck
```

Before review, run the full suite described in [Testing](testing.md#commands).

## Import aliases

`@/` resolves to `src/` in Vite, TypeScript, ESLint, and Vitest.

```ts
import { Button } from '@/shared/components/ui'
import { api } from '@/core/api'
import { useThemeStore } from '@/stores/theme'
```

Use the alias for cross-directory imports. Relative imports are appropriate inside a single module or
component directory. Do not add path aliases that bypass module public entry points unnecessarily.

## Add a page

Create a component under `src/pages/`:

```vue
<!-- src/pages/ReportsPage.vue -->
<script setup lang="ts">
import { Card } from '@/shared/components/ui'
</script>

<template>
  <section class="space-y-6">
    <h1 class="text-3xl font-semibold text-foreground">Reports</h1>
    <Card title="No reports yet" description="Reports will appear here when they are available." />
  </section>
</template>
```

Use semantic utilities such as `text-foreground`, `space-y-6`, and `bg-card`. Do not hard-code
palette colors. See [Theming](theming.md) and [Design system](design-system.md).

## Add a route

Register the page in `src/app/router/routes.ts`. A route inside the default layout inherits the
header, skip link, and footer:

```ts
{
  path: 'reports',
  name: 'reports',
  component: () => import('@/pages/ReportsPage.vue'),
  meta: { title: 'Reports' },
}
```

The route produces `Reports | Vue Starter` as the document title. Route names use kebab-case when
they contain multiple words. Keep the catch-all not-found route last.

A full-screen route that should not use the default layout is registered as a sibling of the layout
route instead of a child. Use that sparingly; most application pages belong inside the layout.

## Create a feature module

Feature code belongs under `src/modules/<feature>/`. A small module can look like this:

```text
src/modules/catalog/
├── api/
│   └── catalog.ts
├── components/
│   └── CatalogList.vue
├── index.ts
└── types.ts
```

Keep endpoint knowledge in the module. Inject the shared client so tests can replace Fetch:

```ts
// src/modules/catalog/api/catalog.ts
import { api, type ApiClient } from '@/core/api'

import type { CatalogItem } from '../types'

export function createCatalogService(client: ApiClient = api) {
  return {
    list(signal?: AbortSignal): Promise<CatalogItem[]> {
      return client.get<CatalogItem[]>('/catalog/items', { signal })
    },
  }
}

export const catalogService = createCatalogService()
```

Export the module's public surface from `index.ts`, not every internal file:

```ts
// src/modules/catalog/index.ts
export * from './api/catalog'
export * from './types'
```

Import it where needed:

```ts
import { catalogService } from '@/modules/catalog'
```

Feature modules may use Pinia stores for shared client state and, when activated, TanStack Vue Query
for server state. See [Modules](modules.md) and [Optional modules](optional-modules.md).

The existing `src/modules/example/` is an illustrative service only. It is not used by the
application shell.

## Add a Pinia store

Use the setup-store style:

```ts
// src/stores/counter.ts
import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useCounterStore = defineStore('counter', () => {
  const count = ref(0)

  function increment(): void {
    count.value += 1
  }

  return { count, increment }
})
```

Use it in a component:

```vue
<script setup lang="ts">
import { useCounterStore } from '@/stores/counter'

const counter = useCounterStore()
</script>

<template>
  <button type="button" @click="counter.increment">Count: {{ counter.count }}</button>
</template>
```

Prefer the shared `Button` component for real controls. Keep component-local state in the component;
add a store only when state must outlive the component tree. Do not create a store for cached server
responses when Query is active.

## Add a shared component

1. Check whether existing primitives compose into the new UI.
2. Use Reka UI for focus, keyboard navigation, or layering behavior.
3. Build the visual layer with semantic Tailwind utilities.
4. Place the component in `src/shared/components/ui/` and export it from `index.ts`.
5. Add a unit test under `tests/unit/components/` for important interaction behavior.
6. Document the API in [Design system](design-system.md).

```vue
<!-- src/shared/components/ui/Alert.vue -->
<script setup lang="ts">
withDefaults(defineProps<{ tone?: 'info' | 'warning' }>(), {
  tone: 'info',
})
</script>

<template>
  <div
    role="status"
    class="rounded-md border border-border bg-card p-3 text-sm text-card-foreground"
    :data-tone="tone"
  >
    <slot />
  </div>
</template>
```

```ts
// src/shared/components/ui/index.ts
export { default as Alert } from './Alert.vue'
```

Use `aria-label` on icon-only controls, keep focus rings visible, and verify the component with the
manual checklist in [Accessibility](accessibility.md).

## Naming and coding conventions

| Item                    | Convention                                              |
| ----------------------- | ------------------------------------------------------- |
| Components              | PascalCase files and exports, e.g. `UserCard.vue`.      |
| Pages                   | Suffix with `Page`, e.g. `SettingsPage.vue`.            |
| Composables             | `useSomething`, e.g. `useUserProfile`.                  |
| Pinia stores            | `useSomethingStore`, ID in kebab-case.                  |
| Routes                  | Named, kebab-case names such as `account-settings`.     |
| Feature modules         | Lowercase directory names, e.g. `src/modules/billing/`. |
| Types and interfaces    | PascalCase; prefer `interface` for object shapes.       |
| Functions and variables | camelCase.                                              |
| Constants               | `UPPER_SNAKE_CASE` when truly constant.                 |

Additional rules:

- Use `<script setup lang="ts">` and explicit return types for exported functions.
- Use `import type` for type-only imports.
- Keep public module exports explicit.
- Avoid `any`; prefer `unknown` and narrow with type guards.
- Use `ApiError` and `isApiError` for transport failures.
- Use semantic tokens instead of literal colors.
- Keep components accessible by default: labels, names, keyboard behavior, and focus states.
- Add comments for non-obvious decisions, not for self-explanatory code.

## Environment variables

Add a `VITE_*` variable only when it is public browser configuration. Update `.env.example`,
`env.d.ts`, and `src/core/config/index.ts` together. Never place secrets in a `VITE_*` value. See
[Configuration](configuration.md#environment).

## Verification

```sh
bun run format:check
bun run lint
bun run typecheck
bun run test
bun run build
bun run test:e2e
```

If you changed interaction, layout, theming, or accessibility behavior, run E2E as well. If you added
documentation links, verify them with the process in [Testing](testing.md#documentation-checks).
