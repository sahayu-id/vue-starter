# Contributing

## Getting Started

Follow the [quick start](README.md#quick-start) and confirm the starter runs locally. Use Bun and
keep `bun.lock` with any dependency change. Keep direct dependency versions exact and review
lockfile changes.

## Contribution Workflow

1. Keep each change focused on one concern.
2. Follow the [architecture](docs/architecture.md) and
   [development conventions](docs/development.md#development-conventions) for the code you touch.
3. Update tests for behavior changes. For UI changes, check keyboard use, responsive layouts, and
   both themes using the [design system guide](docs/design-system.md#accessibility).
4. Update the relevant guide when behavior, configuration, or a public interface changes.

## Quality Checks

Run formatting, lint, type checking, unit and integration tests, and a production build before
opening a pull request. Run Playwright for changes to browser or interaction behavior. The
[Quality workflow](.github/workflows/quality.yml) also runs Chromium tests.

See [Development](docs/development.md#quality-checks) for the commands.

## Commit Guidelines

Use a clear, focused commit subject. Conventional Commits are recommended.

## Pull Requests

Explain what changed and why, list the checks you ran, and link related issues when available.
Review accessibility implications for visible or interactive changes. Keep generated output and
unrelated changes out of the diff.

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).
