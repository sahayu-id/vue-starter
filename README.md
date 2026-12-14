# Vue Starter

A reusable Vue 3 + Vite + TypeScript foundation for modern single-page applications. It provides a
small, opinionated application shell with routing, state, token-driven theming, accessible UI
primitives, a native Fetch REST client, optional server-state and notification modules, and a
quality pipeline that runs the same checks locally and in CI.

## Features

- Vue Router with lazy-loaded routes and document titles.
- Pinia setup stores for shared client state.
- Token-driven Tailwind CSS v4 design system with light, dark, and system themes.
- Accessible UI primitives built on Reka UI, including dialogs, fields, and selection controls.
- Native Fetch API client with JSON/FormData handling, timeouts, cancellation, and normalized
  errors.
- Opt-in TanStack Vue Query and Vue Sonner modules that are not part of the default bundle.
- Vitest unit and integration tests plus Playwright browser and accessibility tests.
- Oxlint, ESLint, Prettier, strict TypeScript, and a GitHub Actions quality workflow.

## Technology

- Vue 3.5, Vite 8, and TypeScript 6 in strict mode.
- Vue Router 5 and Pinia 4.
- Tailwind CSS 4 and Reka UI 2.
- TanStack Vue Query 5 and Vue Sonner 2 as optional modules.
- Vitest 4, Vue Test Utils, Playwright 1.65, and axe-core.

Exact versions are pinned in [`package.json`](package.json) and `bun.lock`.

## Prerequisites

- **Bun** `1.4.5` or newer. Bun is the only supported package manager.
- **Node.js** `^22.18.0 || >=24.12.0`.
- **Chromium** for Playwright, installed once with `bun run test:e2e:browser`.

Do not use npm, pnpm, or yarn. The repository keeps a single `bun.lock` file.

## Quick start

Create a repository from the template, or clone the public repository:

```sh
git clone https://github.com/sahayu-id/vue-starter.git
cd vue-starter
bun install
cp .env.example .env.local
bun run dev
```

The development server runs at `http://localhost:5173` by default. Set `VITE_API_BASE_URL` in
`.env.local` when the API is not available at `/api`. See
[Installation](docs/installation.md) and [Configuration](docs/configuration.md).

## Scripts

| Command                    | Purpose                                       |
| -------------------------- | --------------------------------------------- |
| `bun run dev`              | Start the Vite development server.            |
| `bun run build`            | Type-check and build for production.          |
| `bun run preview`          | Preview the production build locally.         |
| `bun run typecheck`        | Run Vue-aware TypeScript checking.            |
| `bun run lint`             | Run Oxlint and ESLint without modifying code. |
| `bun run lint:fix`         | Apply Oxlint and ESLint fixes.                |
| `bun run format`           | Format the repository with Prettier.          |
| `bun run format:check`     | Check formatting without changing files.      |
| `bun run test`             | Run unit and integration tests once.          |
| `bun run test:watch`       | Run unit and integration tests in watch mode. |
| `bun run test:e2e`         | Run Playwright E2E tests in Chromium.         |
| `bun run test:e2e:browser` | Install the pinned Playwright Chromium build. |

## Documentation

| Guide                                        | Covers                                                             |
| -------------------------------------------- | ------------------------------------------------------------------ |
| [Installation](docs/installation.md)         | Setup, environment, development, build, and troubleshooting.       |
| [Architecture](docs/architecture.md)         | Structure, boundaries, bootstrap, routing, and state.              |
| [Development](docs/development.md)           | Pages, routes, stores, components, conventions, and aliases.       |
| [Modules](docs/modules.md)                   | Feature modules and the optional-module model.                     |
| [Theming](docs/theming.md)                   | Tokens, theme modes, persistence, and customization.               |
| [Design system](docs/design-system.md)       | Component APIs, usage, and conventions.                            |
| [API integration](docs/api-integration.md)   | REST requests, errors, authentication boundary, and services.      |
| [Optional modules](docs/optional-modules.md) | Query, notifications, activation, removal, and deferred libraries. |
| [Testing](docs/testing.md)                   | Unit, integration, Playwright, axe, and CI test flow.              |
| [Accessibility](docs/accessibility.md)       | Implemented behavior, automated checks, and manual review.         |
| [Configuration](docs/configuration.md)       | Environment, dependencies, lockfile, CI, and limitations.          |
| [Contributing](CONTRIBUTING.md)              | Workflow, conventions, dependency policy, and pull requests.       |

## Project status

[v1.0.0](https://github.com/sahayu-id/vue-starter/releases/tag/v1.0.0) is the first stable release.
The starter is feature-complete for the documented v1 scope.

Not included in the starter: authentication, data tables, form validation, SSR, and a runtime
plugin registry. Four moderate advisories remain in development-only tooling; production
dependencies currently audit clean. The GitHub Actions `Quality` workflow has run successfully on
GitHub: [run 48887312794](https://github.com/sahayu-id/vue-starter/actions/runs/48887312794) passed
formatting, linting, type checking, unit and integration tests, build, and 19 end-to-end tests. See
[Configuration](docs/configuration.md#known-limitations) for details.

## License

Released under the [MIT License](LICENSE). Copyright (c) 2026 sahayu-id.
