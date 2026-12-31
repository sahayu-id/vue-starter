# Vue Starter

A Vue single-page application starter by [sahayu-id](https://github.com/sahayu-id) for
general-purpose websites and apps.

## Overview

A client-rendered application shell provides routing, shared state, and reusable UI. It includes a
Fetch client for connecting feature code to a backend.

## Features

- Lazy-loaded routes, document titles, and a client-side not-found page.
- Semantic design tokens with light, dark, and system themes.
- Shared UI primitives and typed REST transport.
- Opt-in Query and Notifications modules.
- Unit, integration, browser, and automated accessibility checks.

## Tech Stack

Vue, Vite, TypeScript, Vue Router, Pinia, Tailwind CSS, Reka UI, Lucide, and Bun. Oxlint, ESLint,
Prettier, Vitest, and Playwright provide project checks.

## Requirements

Use Bun as the package manager. See [package.json](package.json) for the pinned Bun version and the
supported Node.js range.

## Quick Start

Use the GitHub template or clone it locally.

```sh
git clone https://github.com/sahayu-id/vue-starter.git
cd vue-starter
bun install --frozen-lockfile
bun run dev
```

Open the local URL printed by the development server. See
[Configuration](docs/development.md#configuration) to connect an API or change the application name.

## Available Scripts

| Command                    | Purpose                                       |
| -------------------------- | --------------------------------------------- |
| `bun run dev`              | Start the development server.                 |
| `bun run build`            | Type-check and build the SPA into `dist/`.    |
| `bun run preview`          | Serve the production build locally.           |
| `bun run typecheck`        | Run Vue-aware TypeScript checks.              |
| `bun run lint`             | Run Oxlint and ESLint.                        |
| `bun run lint:fix`         | Apply Oxlint and ESLint fixes.                |
| `bun run format`           | Apply Prettier formatting.                    |
| `bun run format:check`     | Check formatting without writing files.       |
| `bun run test`             | Run unit and integration tests once.          |
| `bun run test:watch`       | Run unit and integration tests in watch mode. |
| `bun run test:e2e:browser` | Install Playwright’s Chromium build.          |
| `bun run test:e2e`         | Run Playwright browser tests.                 |

See [package.json](package.json) for the build-only and individual lint scripts.

## Documentation

| Guide                                  | Covers                                                    |
| -------------------------------------- | --------------------------------------------------------- |
| [Architecture](docs/architecture.md)   | Project structure and where to put new code.              |
| [Development](docs/development.md)     | Local setup, configuration, tests, and quality checks.    |
| [Design System](docs/design-system.md) | Design tokens, UI components, theming, and accessibility. |
| [Modules](docs/modules.md)             | Built-in integrations and how to extend or remove them.   |
| [Deployment](docs/deployment.md)       | Production builds, hosting, and verification.             |

See [AGENTS.md](AGENTS.md) for coding agent instructions and [CHANGELOG.md](CHANGELOG.md) for
release history.

## Contributing

Follow the [contribution guide](CONTRIBUTING.md) when opening a pull request.

## License

[MIT](LICENSE). Copyright (c) 2026 sahayu-id.
