# Contributing

Thanks for improving Vue Starter. This guide covers the local workflow, conventions, tests, and
dependency policy. The project is a reusable foundation, so changes should stay focused and keep the
default application shell small.

## Before you start

1. Install the prerequisites from [Installation](docs/installation.md#prerequisites).
2. Install dependencies with `bun install`.
3. Copy `.env.example` to `.env.local` if you need a non-default API URL.
4. Run `bun run dev` and confirm the application starts.

Bun is the only supported package manager. Do not add npm, pnpm, or yarn lockfiles.

## Development workflow

1. Read the relevant guide: [Architecture](docs/architecture.md), [Development](docs/development.md),
   or [Modules](docs/modules.md).
2. Keep the change scoped to one concern.
3. Add or update tests for behavior changes.
4. Update documentation when a public API, command, or convention changes.
5. Run the full quality suite before requesting review.

```sh
bun run format:check
bun run lint
bun run typecheck
bun run test
bun run build
bun run test:e2e
```

Use a clear, focused commit message. Conventional Commits are recommended but not enforced by tooling
in this repository.

## Code conventions

- Use TypeScript strict mode and avoid `any`.
- Use Vue single-file components with `<script setup lang="ts">`.
- Keep application state in Pinia setup stores.
- Put reusable UI primitives in `src/shared/components/ui/` and export them from `index.ts`.
- Keep feature-specific code under `src/modules/<feature>/`.
- Use the `@/` alias for imports from `src/`. See [Development](docs/development.md#import-aliases).
- Use semantic Tailwind utilities such as `bg-background` and `text-muted-foreground`, never raw
  palette values in components. See [Theming](docs/theming.md).
- Use Reka UI primitives when behavior involves focus, keyboard navigation, or layering.
- Prefer native browser APIs over new dependencies.
- Keep comments focused on non-obvious decisions.

Formatting is enforced by Prettier. Linting combines Oxlint and ESLint; run `bun run lint:fix` for
automatic fixes where possible.

## Tests and accessibility

- Unit and component tests live in `tests/unit/`.
- Cross-boundary behavior belongs in `tests/integration/`.
- Browser flows, responsive behavior, and accessibility scans belong in `e2e/`.
- New interactive components need a unit test for keyboard and focus behavior where applicable.
- Public pages and dialogs should remain covered by the axe checks in `e2e/a11y.spec.ts`.
- Review the manual checklist in [Accessibility](docs/accessibility.md) when changing interaction or
  color behavior.

See [Testing](docs/testing.md) for commands, fixtures, and troubleshooting.

## Dependency policy

- Add a dependency only for a concrete feature that is being implemented.
- Keep exact versions in `package.json`; do not use floating ranges.
- Update `bun.lock` with `bun install` and commit the lockfile with dependency changes.
- CI installs with `bun install --frozen-lockfile`, so a stale lockfile fails the pipeline.
- Optional modules use regular `dependencies` because source imports them directly when activated.
  See [Modules](docs/modules.md).
- Do not install deferred libraries until a feature needs them. See
  [Optional modules](docs/optional-modules.md).
- Do not put secrets in `VITE_*` variables. See [Configuration](docs/configuration.md#environment).

## CI and dependency health

The workflow in `.github/workflows/quality.yml` runs formatting, linting, typechecking, tests, build,
and E2E with the Bun version pinned in `package.json`. It has been verified on
[run 48887312794](https://github.com/sahayu-id/vue-starter/actions/runs/48887312794); see
[Configuration](docs/configuration.md#ci) for details.

`bun audit` currently reports four moderate advisories in development-only tooling, while
`bun audit --prod` reports no vulnerabilities. Do not run `bun audit fix` blindly; review and test
dependency changes deliberately. Details are in
[Configuration](docs/configuration.md#dependency-advisories).

## Pull request checklist

- [ ] The change is scoped and does not add future-phase functionality.
- [ ] Public behavior is covered by a unit, integration, or E2E test.
- [ ] Accessibility implications were reviewed.
- [ ] Documentation and examples match the implementation.
- [ ] `bun run format:check`, `lint`, `typecheck`, `test`, and `build` pass.
- [ ] E2E tests pass when browser or interaction behavior changed.
- [ ] No secrets, generated reports, or build output are included.
- [ ] No unrelated dependency upgrades or lockfile churn are included.

## License

By contributing, you agree that your contributions are licensed under the
[MIT License](LICENSE). Copyright (c) 2026 sahayu-id.
