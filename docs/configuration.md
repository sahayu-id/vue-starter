# Configuration

This guide covers environment configuration, dependency and lockfile policy, CI, known advisories,
and current limitations.

## Environment

Vite exposes variables prefixed with `VITE_` to browser code. They are public. Never store backend
secrets, private keys, or credentials in them.

### Files

| File           | Purpose                                      | Committed |
| -------------- | -------------------------------------------- | --------- |
| `.env.example` | Documented defaults copied into local setup. | Yes       |
| `.env.local`   | Local overrides.                             | No        |
| `.env`         | General local environment file, if used.     | No        |

```sh
cp .env.example .env.local
```

Restart the dev server after changing environment files.

### Variables

| Variable            | Default       | Validation                                                 |
| ------------------- | ------------- | ---------------------------------------------------------- |
| `VITE_APP_NAME`     | `Vue Starter` | Trimmed; empty values use the default.                     |
| `VITE_API_BASE_URL` | `/api`        | Must be an absolute `http(s)` URL or a root-relative path. |

```env
VITE_APP_NAME=Vue Starter
VITE_API_BASE_URL=http://localhost:8000/api
```

`VITE_API_BASE_URL` is validated when `src/core/config/index.ts` loads. Invalid values throw during
startup rather than failing later on the first request. An empty or whitespace-only value falls back
to `/api`.

When adding a public variable:

1. Add it to `.env.example`.
2. Add its type to `env.d.ts`.
3. Read and validate it in `src/core/config/index.ts`.
4. Document it here and in the relevant guide.

### Deployment base path

The router uses `import.meta.env.BASE_URL`, so a deployment under a subpath requires Vite's `base`
configuration. Keep static asset paths and the router base consistent. The default is `/`.

## Dependency policy

- Bun is the only supported package manager. Do not add npm, pnpm, or yarn lockfiles.
- `packageManager` pins `bun@1.4.5`; `engines` declares Bun `>=1.4.5` and Node
  `^22.18.0 || >=24.12.0`.
- Direct dependency versions are exact, not floating ranges.
- `bun.lock` is the single lockfile and must be committed with dependency changes.
- CI installs with `bun install --frozen-lockfile`. A stale lockfile fails the pipeline.
- Optional modules use regular `dependencies` because activated source imports them directly.
  Optionality comes from the module boundary, not package metadata.
- Deferred libraries are documented but not installed until a feature needs them. See
  [Optional modules](optional-modules.md#deferred-modules).
- `@vue/devtools-api` is a direct dependency because Pinia 4 is ESM-only and expects it.

### Updating dependencies

```sh
bun update <package>
bun install
bun run format:check
bun run lint
bun run typecheck
bun run test
bun run build
bun run test:e2e
```

Review lockfile changes and release notes. Do not combine unrelated upgrades with feature work. Do
not run `bun audit fix` or `bun audit fix --latest` blindly; both can change dependency ranges and
require testing.

## CI

`.github/workflows/quality.yml` runs on pushes, pull requests, and manual dispatch.

Pipeline steps:

1. Check out the repository with `actions/checkout@v7`.
2. Set up Bun with `oven-sh/setup-bun@v2`, reading the version from `package.json`.
3. Install with `bun install --frozen-lockfile`.
4. Run `format:check`, `lint`, `typecheck`, `test`, and `build`.
5. Install Chromium with `bunx playwright install --with-deps chromium`.
6. Run `bun run test:e2e`.
7. Upload the Playwright report when the job fails.

The workflow uses read-only repository permissions and cancels superseded runs on the same ref. It
has been verified on
[run 48887312794](https://github.com/sahayu-id/vue-starter/actions/runs/48887312794), which passed
with 63 unit and integration tests and 19 E2E tests. Verify subsequent workflow changes with a new
run.

## Dependency advisories

As of 2026-12-11, `bun audit` reports **four moderate advisories**. All are in development-only
tooling. `bun audit --prod` reports **no vulnerabilities**.

| Package                                       | Affected paths                                                           | Advisories                               |
| --------------------------------------------- | ------------------------------------------------------------------------ | ---------------------------------------- |
| `glob@13.0.7`                                 | `@vue/test-utils` → `js-beautify` → `glob`                               | GHSA-qxr8-q827-836c, GHSA-c6wh-w8c3-cv3g |
| `minimatch@10.2.6` (Bun also lists `11.0.12`) | ESLint/TypeScript tooling and `@vue/test-utils` → `js-beautify` → `glob` | GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4 |

These four unique advisories affect test and lint tooling, not the production bundle. The current
policy is to wait for compatible upstream releases and review them deliberately. Do not claim the
repository has no vulnerabilities; state the dev-only scope and the clean production audit
accurately.

`bun audit fix` and `bun audit fix --latest --dry-run` currently fix **0 of 4** advisories.
`glob@13.0.7` would need `14.0.6`, but `js-beautify@2.0.3` requires `^13.0.6`.
`minimatch@10.2.6` would need `11.0.8`, but `editorconfig@3.0.2` requires `~10.2.4` and
`glob@13.0.7` requires `^10.2.2`. Overrides would cross ranges declared by those transitive
dependencies and are not applied. Bun also lists `minimatch@11.0.12`, which is outside both published
vulnerable ranges; the actionable vulnerable instance is `10.2.6`.

## Known limitations

- Authentication is not implemented.
- Data tables and form validation are deferred; see [Optional modules](optional-modules.md).
- No SSR, hydration, or server-side routing.
- No runtime plugin registry, feature-flag system, or CLI.
- The API client has no interceptors, automatic retries, token refresh, or request deduplication.
  Query can provide retries and caching when activated.
- Playwright covers Chromium only.
- Four moderate development dependency advisories remain unresolved.
- The starter ships no backend, database, or deployment configuration.
- No coverage threshold, performance budget, or production monitoring is configured.
- The UI and documentation are English-only.

## Maintenance checklist

Before a release or a large dependency change:

- [ ] Run the full local quality suite from [Testing](testing.md#commands).
- [ ] Verify `bun install --frozen-lockfile` changes nothing.
- [ ] Review `bun audit` and `bun audit --prod` separately.
- [ ] Confirm the production build excludes optional modules and E2E fixtures.
- [ ] Run the documented quick start from [Installation](installation.md).
- [ ] Re-check documentation links, commands, and version claims.
- [ ] Verify the GitHub Actions workflow after changes to the CI configuration.
