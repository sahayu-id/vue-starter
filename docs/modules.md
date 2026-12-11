# Modules

A module is a self-contained slice of functionality under `src/modules/`. The starter distinguishes
two kinds of modules:

- **Feature modules** implement application behavior such as a catalog, account, or reports area.
- **Optional modules** are shipped integrations that are not activated by the default bootstrap.

Both use the same directory convention. Neither requires a runtime registry, feature flags, or CLI.

## Principles

- **Self-contained.** Keep endpoints, types, components, and module state together.
- **Explicit activation.** Import a module where it is used. Nothing is discovered automatically.
- **One-way dependencies.** Modules may import `core`, `shared`, and stores; they do not import pages
  or layouts, and optional modules do not import each other.
- **Small public surface.** Export only what callers need through `index.ts`.
- **Removable.** Deleting a module directory and its activation line should not break unrelated
  code.

## Feature module layout

```text
src/modules/catalog/
├── api/
│   └── catalog.ts
├── components/
│   └── CatalogList.vue
├── index.ts
└── types.ts
```

A module may also contain a store, composables, or route definitions when those concerns belong to
the feature. Module service tests live under `tests/unit/modules/<feature>/`. Keep shared,
presentation-only primitives in `src/shared/components/ui/` instead.

## Service pattern

Keep transport calls behind a feature service. Inject the client so tests can supply a deterministic
Fetch implementation:

```ts
// src/modules/catalog/api/catalog.ts
import { api, type ApiClient } from '@/core/api'

import type { CatalogItem, UpdateCatalogItemInput } from '../types'

export interface CatalogService {
  list: (signal?: AbortSignal) => Promise<CatalogItem[]>
  update: (id: number, input: UpdateCatalogItemInput, signal?: AbortSignal) => Promise<CatalogItem>
}

export function createCatalogService(client: ApiClient = api): CatalogService {
  return {
    list(signal) {
      return client.get<CatalogItem[]>('/catalog/items', { signal })
    },

    update(id, input, signal) {
      return client.patch<CatalogItem>(`/catalog/items/${id}`, input, { signal })
    },
  }
}

export const catalogService = createCatalogService()
```

The service owns endpoint knowledge. `src/core/api/` remains generic transport. See
[API integration](api-integration.md) for request options and error handling.

## Public entry point

Export the module surface from `index.ts`:

```ts
// src/modules/catalog/index.ts
export * from './api/catalog'
export * from './types'
```

Import from the module root:

```ts
import { catalogService } from '@/modules/catalog'
```

Avoid importing another module's internal file directly. If a type or function is needed elsewhere,
make it part of that module's public entry point deliberately.

## Server state with Query

When TanStack Vue Query is active, keep query keys and query functions in the feature that owns the
data. The module can expose query options or composables; do not add feature endpoints to
`src/modules/query/`.

```ts
import { useQuery } from '@tanstack/vue-query'

import { api } from '@/core/api'
import type { CatalogItem } from '../types'

export function useCatalogItems() {
  return useQuery({
    queryKey: ['catalog', 'items'],
    queryFn: ({ signal }) => api.get<CatalogItem[]>('/catalog/items', { signal }),
  })
}
```

Activation and retry behavior are documented in [Optional modules](optional-modules.md#query).

## Optional modules

The starter includes two optional integrations. Neither is installed or mounted by
`src/app/bootstrap.ts`:

| Module        | Location                     | Activation                                  |
| ------------- | ---------------------------- | ------------------------------------------- |
| Query         | `src/modules/query/`         | Call `installQuery(app)` before mounting.   |
| Notifications | `src/modules/notifications/` | Mount `<AppToaster />` and call `notify.*`. |

The production bundle contains neither module unless a future entry point imports them. The
Playwright fixture activates both only for browser tests.

Detailed activation, defaults, removal commands, and deferred library recipes are in
[Optional modules](optional-modules.md).

## Creating a module

1. Create `src/modules/<feature>/` with `api/`, `types.ts`, and an `index.ts` as needed.
2. Add a service that accepts `ApiClient` for testability.
3. Add feature components under the module, using shared primitives and semantic tokens.
4. Add unit tests for services and module-specific behavior.
5. Import the module from the page, layout, or entry point that owns the feature.
6. Update documentation when the module becomes part of the starter's public surface.

The illustrative `src/modules/example/` follows this pattern and is not used by the application
shell.

## Removing a module

### Feature module

1. Remove imports and route registration from pages, layouts, or the entry point.
2. Delete `src/modules/<feature>/`.
3. Remove feature-specific tests and documentation links.
4. Remove dependencies that exist only for that module with `bun remove <package>`.

### Optional Query module

1. Remove `installQuery(app)` from the entry point.
2. Delete `src/modules/query/`.
3. Run `bun remove @tanstack/vue-query`.

### Optional notifications module

1. Remove `<AppToaster />` and its import.
2. Replace or remove `notify.*` call sites.
3. Delete `src/modules/notifications/`.
4. Run `bun remove vue-sonner`.

Nothing in `core`, `shared`, or the default layout depends on either optional module.

## Dependency policy

Modules that are part of the source use regular `dependencies`, not `optionalDependencies` or
`peerDependencies`. The package is required at build time when a module is imported; optionality is
provided by the module boundary and activation point, not by npm metadata.

Deferred libraries are not installed until a feature needs them. See
[Configuration](configuration.md#dependency-policy) for the lockfile and CI rules.
