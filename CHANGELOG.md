# Changelog

This file records notable changes using [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and
[Semantic Versioning](https://semver.org/).

## [Unreleased]

### Fixed

- Associate invalid fields with the displayed error message and restore the help association
  when the error clears.
- Improve text contrast for the light muted palette and hovered primary and destructive buttons.

### Security

- Update the development-only minimatch 11 dependency and its glob matcher to patched versions.
- Update js-beautify through Vue Test Utils to resolve the remaining development-only Glob and
  minimatch advisories.

### Changed

- Select Node.js 24.24.0 in the Quality workflow and use the existing build for type validation.
- Narrow the declared Node.js range to `^22.23.4 || ^24.16.0 || ^26.3.0`.
- Standardize the starter documentation around a quick start, contributor and agent instructions,
  and five focused guides.

- Refresh the release links and document the successful Quality workflow run.

### Removed

- Remove the built-in Fetch client, API error types, example service, and `VITE_API_BASE_URL`
  configuration. Projects using these exports need to supply their own API integration.
- Remove the API-specific Query retry helper. Queries retry once by default. Set a custom retry
  policy when behavior depends on project-specific errors.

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

[Unreleased]: https://github.com/sahayu-id/vue-starter/compare/v1.0.0...main
[1.0.0]: https://github.com/sahayu-id/vue-starter/releases/tag/v1.0.0
