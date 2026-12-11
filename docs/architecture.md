# Architecture

Vue Starter is a client-rendered single-page application. The application shell is intentionally
small: `src/main.ts` imports global styles, `src/app/bootstrap.ts` creates the Vue application, and
feature code is added through modules, pages, and shared primitives.

## High-level flow

```text
index.html
  └── src/main.ts
        └── src/app/bootstrap.ts
              ├── Pinia
              ├── Vue Router
              ├── Theme initialization
              ├── Global Vue error handler
              └── mount #app
                    └── src/App.vue
                          └── RouterView
                                └── DefaultLayout
                                      ├── header / navigation / ThemeToggle
                                      ├── page content
                                      └── footer
```

Optional modules are not part of this default flow. They are activated by an entry point or layout
that chooses to import them. See [Modules](modules.md) and
[Optional modules](optional-modules.md).

## Directory structure

```text
.github/workflows/     Continuous integration.
docs/                  Guides and reference documentation.
e2e/                   Playwright specs and test-only fixtures.
public/                Static files copied as-is.
src/
├── app/               Application composition, routing, and error reporting.
├── core/              Framework-independent infrastructure: config and REST transport.
├── layouts/           Page shells shared by routes.
├── modules/           Feature and optional modules.
├── pages/             Route-level screen components.
├── shared/            Reusable UI primitives.
├── stores/            Pinia stores for shared client state.
├── styles/            Tailwind entry point and design tokens.
├── App.vue            Root RouterView.
└── main.ts            Browser entry point.
tests/
├── integration/       Multi-boundary behavior.
├── unit/              Isolated stores, components, and services.
└── setup.ts           Vitest environment setup.
```

## Responsibilities

| Area       | Responsibility                                                                  | Must not own                                      |
| ---------- | ------------------------------------------------------------------------------- | ------------------------------------------------- |
| `app/`     | Bootstrap, route definitions, document titles, router errors, Vue error bridge. | Feature endpoints, domain UI, business state.     |
| `core/`    | Environment parsing and the Fetch-based API transport.                          | Pinia, router, Vue components, feature endpoints. |
| `shared/`  | Reusable, presentation-oriented UI primitives and variants.                     | Route definitions, feature workflows, API calls.  |
| `modules/` | Feature-specific services, components, state, and endpoints.                    | Cross-feature imports or global registration.     |
| `layouts/` | Page chrome, navigation, skip link, and shared page structure.                  | Feature-specific data fetching.                   |
| `pages/`   | Route-level composition of shared components and module behavior.               | Global transport or unrelated feature logic.      |
| `stores/`  | Shared client state that must outlive a single component.                       | Server cache or component-local state.            |
| `styles/`  | Primitive and semantic design tokens and Tailwind mapping.                      | Component-specific color decisions.               |

### Dependency boundaries

- `core` does not import Vue, Pinia, the router, pages, layouts, or modules.
- `shared` components do not import pages, layouts, or feature modules. `ThemeToggle` is the
  intentional store-bound exception because it is the shared theme control.
- Feature modules may import `core` and `shared`. Optional Query and notifications modules do not
  import each other.
- Stores may depend on `core`; they do not import pages or feature modules.
- Pages and layouts compose shared components, stores, and modules.
- `app` composes the root application and routing but does not contain feature logic.
- Prefer imports through a module's `index.ts` over reaching into its internals from another area.

## Bootstrap

`src/main.ts` is deliberately thin:

```ts
import '@/styles/main.css'

import { bootstrap } from '@/app/bootstrap'

bootstrap()
```

`createApplication(router?)` in `src/app/bootstrap.ts` performs the shared setup:

1. Creates the Vue application from `App.vue`.
2. Creates and installs Pinia.
3. Installs the supplied router or `createAppRouter()`.
4. Initializes the theme store so the document matches the persisted or system theme.
5. Registers `app.config.errorHandler`, which reports Vue errors through `reportError`.
6. Returns `{ app, pinia, router }` for tests or custom entry points.

`bootstrap()` calls `createApplication()` and mounts the app at `#app`. Tests use
`createApplication(customRouter)` to mount the same shell with a memory router.

## Routing

Routes live in `src/app/router/routes.ts`. The root route renders `DefaultLayout.vue`; its children
render `HomePage.vue` and the catch-all `NotFoundPage.vue`. All route components are lazy-loaded.

`src/app/router/index.ts`:

- Creates the router with `createWebHistory(import.meta.env.BASE_URL)`.
- Resets scroll position to the top after navigation.
- Reports router failures with the `router` context.
- Sets `document.title` from `route.meta.title` and `appConfig.appName` after each navigation.

To add a page, see [Development](development.md#add-a-page).

## State management

Pinia stores use the setup-store style:

- `src/stores/app.ts` exposes the configured application name.
- `src/stores/theme.ts` owns theme mode, resolved theme, persistence, DOM application, and system
  preference listeners.

Server state is not stored in Pinia by default. When TanStack Vue Query is activated, it owns
server-state caching and invalidation. Pinia remains for shared client state.

Theme behavior and customization are documented in [Theming](theming.md).

## Error handling

`src/app/errors.ts` exposes one function:

```ts
reportError(error, 'context')
```

It currently writes to `console.error` with a `[vue-starter]` prefix. The Vue error handler uses
`vue:<info>` contexts, and the router uses `router`. The API client throws normalized `ApiError`
values instead of reporting them itself, so callers decide how to present failures. See
[API integration](api-integration.md#errors).

`reportError` is the integration point for a future monitoring service. Do not add feature-specific
error UI to the transport layer.

## Optional modules

`src/app/bootstrap.ts` does not install TanStack Vue Query or mount `AppToaster`. The default bundle
therefore excludes both modules. Activation happens from `src/main.ts`, a layout, or a page, as shown
in [Optional modules](optional-modules.md).

The E2E fixture at `e2e/fixtures/optional-modules.html` activates both modules for browser tests. It
is not referenced by `index.html` and does not affect the production entry point.

## Testing topology

- Vitest runs unit and integration tests in jsdom and shares the Vite configuration.
- Playwright runs Chromium against a dedicated Vite dev server on port `4173`.
- `E2E=true` disables the Vue DevTools overlay so focus order and axe scans measure the application.
- API calls in browser tests are intercepted with `page.route`, so E2E is deterministic and does not
  require an external backend.

See [Testing](testing.md) for the commands and test conventions.

## Extension points

| Goal                    | Start here                                                           |
| ----------------------- | -------------------------------------------------------------------- |
| Add a screen            | [Development: Add a page](development.md#add-a-page)                 |
| Add a route             | [Development: Add a route](development.md#add-a-route)               |
| Add a feature module    | [Modules](modules.md)                                                |
| Add shared UI           | [Design system](design-system.md)                                    |
| Add a store             | [Development: Add a store](development.md#add-a-pinia-store)         |
| Enable server state     | [Optional modules: Query](optional-modules.md#query)                 |
| Enable toasts           | [Optional modules: Notifications](optional-modules.md#notifications) |
| Change tokens or themes | [Theming](theming.md)                                                |
| Call a REST API         | [API integration](api-integration.md)                                |

## Deliberate limitations

- No SSR or hydration; the app is a client-rendered SPA.
- No authentication module, data table layer, or form-validation layer.
- No runtime plugin registry, feature-flag system, or CLI.
- The API client has no interceptors, automatic retries, or token refresh. Use a module wrapper or
  Query's retry policy when needed.
