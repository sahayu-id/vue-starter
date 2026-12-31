# Architecture

## Overview

Vue Starter is a client-rendered single-page application. Vite builds the HTML entry point and
client assets. Vue Router selects the page, and Pinia holds shared client state.

## Project Structure

| Path                                        | Responsibility                                                          |
| ------------------------------------------- | ----------------------------------------------------------------------- |
| `src/main.ts`, `src/app/`                   | Browser entry point, bootstrap, route composition, and error reporting. |
| `src/App.vue`, `src/layouts/`, `src/pages/` | Root router view, shared page shells, and route-level screens.          |
| `src/core/`                                 | Environment configuration and framework-independent Fetch transport.    |
| `src/modules/`                              | Feature-local services and optional integrations.                       |
| `src/shared/components/ui/`                 | Reusable UI primitives and variants.                                    |
| `src/stores/`, `src/styles/`                | Shared Pinia state and the Tailwind entry point, tokens, and themes.    |
| `public/`, `tests/`, `e2e/`                 | Static files, Vitest tests, and Playwright specs and fixtures.          |

## Architectural Principles

- Keep the application shell small and opt into integrations where a feature needs them.
- Keep endpoint and domain knowledge with the owning feature. Reuse generic UI and transport.
- Keep component state local until it needs to be shared. Use Pinia for shared client state and
  optional Query for server caching.

## Application Structure

`index.html` loads [src/main.ts](../src/main.ts), which imports global styles and calls
`bootstrap()`. [createApplication()](../src/app/bootstrap.ts) installs Pinia and the router,
initializes the theme store, and sets the global Vue error handler before mounting `App.vue` at
`#app`. Tests can pass a memory router and mount the returned app themselves.

[Route definitions](../src/app/router/routes.ts) lazy-load `DefaultLayout` and its Home and
catch-all children. The layout supplies navigation, a skip link, the main landmark, and a footer.
The router resets scroll to the top, sets the document title from route metadata and application
name, and reports navigation errors. `reportError()` logs context to the console. The API transport
throws errors so callers can decide how to present them.

Add a screen to `src/pages/` and a lazy route with a name and `meta.title` before the catch-all.
Compose the screen from shared UI and the relevant module’s public exports. Add links with
`RouterLink` where needed.

## Dependency Rules

- Keep `core` independent of Vue, the router, stores, and features.
- Keep shared UI presentation-oriented. `ThemeToggle` uses the shared theme store as part of its
  role in the shell.
- Modules can depend on core infrastructure and shared UI. Expose a public `index.ts` and avoid
  coupling feature internals. Query and Notifications are independent.
- Pages and layouts compose shared UI, stores, and feature exports. Keep feature orchestration in
  pages or modules and global wiring in `src/app/`.

## Design Decisions

- History-mode routing gives pages normal browser URLs. The host serves the SPA entry point on
  direct navigation to a client route. See [Deployment](deployment.md).
- The Fetch transport is part of the core. Query and Notifications use explicit imports and
  activation so the default app can omit them. See [Modules](modules.md).
- The starter covers the client application. Add a backend, authentication, or specialized features
  when the application needs them.
