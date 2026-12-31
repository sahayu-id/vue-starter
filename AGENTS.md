# Repository Guidelines

## Project Context

Vue Starter is a public starter template. It is a client-rendered Vue and TypeScript application.
Start with the [README](README.md).

## Core Principles

- Keep the default starter small, explicit, and easy to customize.
- Prefer native platform and framework features. Add dependencies for a concrete feature.
- Keep the application shell small and opt into integrations from their consumers.

## Architecture Rules

- Keep bootstrap and routing in `src/app/`, generic transport and configuration in `src/core/`, and
  endpoints with their feature in `src/modules/`.
- Export shared UI and module APIs from their existing `index.ts` files.
- Use Pinia for shared client state. Use the optional Query module for server caching when a feature
  needs it.

See [Architecture](docs/architecture.md) and [Modules](docs/modules.md) for placement and
integration rules.

## Development Conventions

Use strict TypeScript and Vue single-file components with `<script setup lang="ts">`. Use `@/` for
imports across areas, semantic Tailwind utilities, and existing Reka UI behavior for focus and
layering. Use Bun and the repository’s Prettier configuration.

## Validation

Run the relevant Vitest tests and use Playwright for browser flows, including keyboard use and
accessibility checks when interaction changes. See [Development](docs/development.md#quality-checks)
for the full checks. Report what you ran and any failures.

## Documentation Maintenance

Keep setup and script discovery in the README. Update the guide that owns a changed command,
setting, component, or module. Check relative links and record notable changes under Unreleased in
[CHANGELOG.md](CHANGELOG.md).

## Constraints

Keep Query and Notifications out of default bootstrap. Keep credentials and secrets out of public
`VITE_*` configuration.

Follow [CONTRIBUTING.md](CONTRIBUTING.md) for review conventions. Ask for authorization before
pushing or publishing.
