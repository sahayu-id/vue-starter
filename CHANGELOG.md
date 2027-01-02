# Changelog

This file records notable changes using [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [2.0.0] - 2027-01-02

### Removed

- Remove the built-in Fetch client and all `src/core/api/` exports, including
  `api`, `apiRequest`, `createApiClient`, API errors, and request types.
  `VITE_API_BASE_URL` and the Example module are also removed. Supply your own
  HTTP transport, backend configuration, and feature services.

### Changed

- Require Node.js `^22.23.4 || ^24.16.0 || ^26.3.0` (breaking). This drops
  Node.js 22.18.0 through 22.23.3, 24.12.0 through 24.15.x, 26.0.0 through 26.2.x,
  and the previously admitted 25.x and 27+ majors.
- Remove `shouldRetryQuery` (breaking). The optional Query module now retries any
  failed query once by default without inspecting transport errors. Set
  `defaultOptions.queries.retry` on `createAppQueryClient` to `false` or to a
  callback `(failureCount, error) => boolean` for a project-specific policy.
  Query options can override the default for an individual query. Mutation
  retries remain disabled by default.
- Pin the Quality workflow to Node.js 24.24.0 and Bun 1.4.5 with a frozen
  installation. The build includes type validation. Chromium checks remain
  part of Quality.
- Consolidate setup in the README and detailed guidance in the five guides under
  `docs/`.

### Fixed

- Associate invalid fields with the displayed error and restore the help
  association when the error clears.
- Improve text contrast for the light muted palette and hovered primary and
  destructive buttons.

### Security

- Update development-only minimatch and its glob matcher. Resolve the remaining
  development-only Glob and minimatch advisories through Vue Test Utils by
  updating its js-beautify resolution to 2.1.0.

## [1.0.0] - 2026-12-11

Initial stable release of the Vue single-page application starter.

### Added

- Vue, Vite, strict TypeScript, Vue Router, and Pinia with a Bun workflow.
- Tailwind CSS design tokens, light, dark, and system themes, and reusable Reka UI primitives with
  Lucide icons.
- Typed Fetch transport and an example service.
- Opt-in TanStack Vue Query and Vue Sonner integrations.
- Unit, integration, browser, and accessibility tests, plus a GitHub Actions Quality workflow.

### Fixed

- Improve notification description contrast and add light and dark toast accessibility checks.

### Known Limitations

- Browser tests cover Chromium. The
  [release verification run](https://github.com/sahayu-id/vue-starter/actions/runs/48887312794)
  passed 63 unit and integration tests and 19 browser tests.
- The original dependency audit recorded advisories in development-only tooling. See
  [Quality Checks](docs/development.md#quality-checks) for the current audit commands.

[Unreleased]: https://github.com/sahayu-id/vue-starter/compare/v2.0.0...main
[2.0.0]: https://github.com/sahayu-id/vue-starter/compare/v1.0.0...v2.0.0
[1.0.0]: https://github.com/sahayu-id/vue-starter/releases/tag/v1.0.0
