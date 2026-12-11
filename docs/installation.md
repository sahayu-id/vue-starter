# Installation

This guide takes a new checkout from prerequisites to a running development server and a verified
production build. For environment and dependency policy details, see
[Configuration](configuration.md).

## Get the source

Create a repository from the template, or clone the intended public repository:

```sh
git clone https://github.com/sahayu-id/vue-starter.git
cd vue-starter
```

## Prerequisites

| Tool     | Requirement               | Why                                               |
| -------- | ------------------------- | ------------------------------------------------- |
| Bun      | `1.4.5` or newer          | Package manager and script runner.                |
| Node.js  | `^22.18.0 \|\| >=24.12.0` | Tooling compatibility declared in `package.json`. |
| Chromium | Installed by Playwright   | Browser tests and accessibility scans.            |

Bun is the only supported package manager. Do not create npm, pnpm, or yarn lockfiles.

### Install Bun

Use the official installer for your platform, then verify the version:

```sh
curl -fsSL https://bun.sh/install | bash
bun --version
```

Bun should report `1.4.5` or newer. The repository pins `bun@1.4.5` through the `packageManager`
field, and CI reads that field when setting up Bun. See the official Bun documentation for Windows
and other installation options.

Verify Node.js as well:

```sh
node --version
```

## Install dependencies

From the repository root:

```sh
bun install
```

For a clean, reproducible install that must not change the lockfile, use:

```sh
bun install --frozen-lockfile
```

CI uses the frozen form. If it fails, the committed `bun.lock` is out of date and should be updated
deliberately with `bun install`.

## Configure the environment

```sh
cp .env.example .env.local
```

`.env.local` is ignored by Git. The starter reads two variables:

```env
VITE_APP_NAME=Vue Starter
VITE_API_BASE_URL=http://localhost:8000/api
```

`VITE_API_BASE_URL` may be an absolute `http(s)` URL or a root-relative path such as `/api`. Invalid
values fail fast when `src/core/config/index.ts` loads. Both variables are public browser data; never
place backend secrets in `VITE_*` values. See
[Configuration](configuration.md#environment) for defaults and validation rules.

## Start the development server

```sh
bun run dev
```

Vite starts at `http://localhost:5173` by default. If the port is occupied, Vite selects the next
available port unless `--strictPort` is passed.

## Production build and preview

```sh
bun run build
bun run preview
```

`bun run build` runs `vue-tsc --build` and `vite build` in parallel. Output is written to `dist/`.
`bun run preview` serves that build at `http://localhost:4173` by default.

The production build does not include the optional Query or notifications modules, nor the E2E
fixture under `e2e/fixtures/`. Those are only loaded by the test-only fixture page.

## Install the Playwright browser

Install Chromium once per machine or CI image:

```sh
bun run test:e2e:browser
```

On a fresh Linux CI image, Playwright may also need system libraries:

```sh
bunx playwright install --with-deps chromium
```

Then run the browser suite:

```sh
bun run test:e2e
```

Playwright starts its own Vite dev server on port `4173` and intercepts API requests, so no backend
is required. See [Testing](testing.md).

## Troubleshooting

### `bun install --frozen-lockfile` fails

The lockfile does not match `package.json`. Run `bun install` locally, review the lockfile diff, and
commit the update. Do not delete `bun.lock`.

### Node or Bun version is unsupported

Check `node --version` and `bun --version` against [Prerequisites](#prerequisites). Upgrade Bun with
`bun upgrade`; use your Node version manager for Node.

### API configuration fails at startup

`VITE_API_BASE_URL` must start with `/` or with `http://` or `https://`. Empty values fall back to
`/api`. Remove quotes or malformed values from `.env.local` and restart the dev server after changing
environment files.

### Port 5173 is already in use

Stop the other process or run Vite with another port:

```sh
bun run dev -- --port 5174
```

### Playwright cannot find Chromium

Run `bun run test:e2e:browser`. If the browser exists but system libraries are missing, run
`bunx playwright install --with-deps chromium`.

### E2E fails while `bun run preview` is running

Playwright uses port `4173` and reuses an existing local server. A preview server on that port does
not include the E2E fixture page. Stop the preview server before running `bun run test:e2e`, or use a
different preview port for manual checks:

```sh
bun run preview -- --port 4174
```

### A source change is not reflected

Restart the dev server after changing environment files or Vite configuration. For dependency or
cache issues, stop the server, run `bun install`, and start it again.

## Next steps

- Read [Architecture](architecture.md) to understand the application shell.
- Read [Development](development.md) before adding pages or modules.
- Read [Testing](testing.md) before adding tests.
