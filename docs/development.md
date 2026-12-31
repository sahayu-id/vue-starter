# Development

## Requirements

Use Bun 1.4.5 and run `bun install --frozen-lockfile`. The
[Quality workflow](../.github/workflows/quality.yml) uses Node.js 24.24.0.
Playwright uses Chromium. Install it with `bun run test:e2e:browser` before running the browser suite.

[package.json](../package.json) limits Node.js support to
`^22.23.4 || ^24.16.0 || ^26.3.0`. The locked development toolchain includes jsdom,
npm-run-all2, and js-beautify, which declare `^22.22.2 || ^24.15.0 || >=26.0.0`.
Compatibility smoke tests cover the starter's three declared minimums. Earlier smoke tests on
Node 22.18.0 and 24.12.0 passed outside those dependencies' declared ranges. The full quality suite
uses the CI version.

## Local Development

Follow the [quick start](../README.md#quick-start). The default shell starts without a backend. Copy
[the example environment file](../.env.example) if you need overrides.

```sh
cp .env.example .env.local
```

The example points to `http://localhost:8000/api`. Change it to your backend or leave the API
variable unset to use the default path. Restart Vite after editing environment files.

## Configuration

[App configuration](../src/core/config/index.ts) reads and trims the browser-visible variables.
Empty values use defaults.

| Variable            | Default       | Purpose                                                                |
| ------------------- | ------------- | ---------------------------------------------------------------------- |
| `VITE_APP_NAME`     | `Vue Starter` | Application name in the shell and route titles.                        |
| `VITE_API_BASE_URL` | `/api`        | REST base URL. Supply an absolute HTTP(S) URL or a root-relative path. |

Startup validates the API base URL. Use a single leading slash for a root-relative path, or
supply an HTTP(S) URL with a host and without credentials. Encode spaces and literal percent
signs in paths as `%20` and `%25`.

Keep secrets out of `VITE_*` values. When adding a public variable, update `.env.example`, its type
in [env.d.ts](../env.d.ts), and the configuration reader. For production environment files and the
router base, see [Deployment](deployment.md#configuration).

## Development Conventions

Use strict TypeScript and `<script setup lang="ts">` in Vue single-file components. Use PascalCase
component names, the `@/` alias for imports across areas under `src/`, and relative imports within a
feature. Keep shared UI exports in [the UI entry point](../src/shared/components/ui/index.ts). Use a
Pinia setup store in `src/stores/` for state shared across the application.

Keep dependency updates focused, review changes to `bun.lock`, and preserve exact direct versions.
Reinstall with the frozen lockfile and run the quality checks on the CI runtime.
The direct `@vue/devtools-api` dependency satisfies a Pinia peer requirement.

## Testing

- [Unit tests](../tests/unit/) cover components, stores, routes, transport, and modules.
  [Integration tests](../tests/integration/) cover bootstrap, Query with the API, and Notifications
  with the theme. Both use Vitest with jsdom. Put narrow browser API stubs in
  [tests/setup.ts](../tests/setup.ts) and inject Fetch for transport tests.
- [Playwright tests](../e2e/) cover routing, keyboard focus, responsive layouts, themes, optional
  modules, and selected axe scans. The optional-module fixture activates Query and Notifications and
  intercepts API requests. The browser test server uses port `4173` and `E2E=true` to omit the Vue
  DevTools overlay.

## Quality Checks

```sh
bun run format:check
bun run lint
bun run test
bun run build
bun run test:e2e
```

The Quality workflow runs these checks in one Linux job with Chromium on pushes, pull requests,
and manual runs. The build includes type validation. Use `bun run typecheck` for a standalone check.
The workflow uploads the Playwright report on failure.

During dependency review, run `bun audit` for the full lockfile and `bun audit --prod` for the
production dependency graph. Updating js-beautify through Vue Test Utils resolved the five Glob and
minimatch findings in development tooling. On December 31, 2026, both audits reported zero findings.

## Troubleshooting

- For startup errors, check the supported Bun and Node.js versions and the format of
  `VITE_API_BASE_URL`. Restart the dev server after an environment change.
- If Chromium is missing, run `bun run test:e2e:browser`. The
  [Quality workflow](../.github/workflows/quality.yml) shows the setup command for missing browser
  system dependencies on CI.
- Stop any preview process on port `4173` before running browser tests. Local Playwright can reuse
  the process on that port, but the preview server lacks the E2E fixture.
- If a cancellation test hangs, make the mocked Fetch settle when its signal aborts and unmount
  components during cleanup.
