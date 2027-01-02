# Deployment

## Overview

Vite builds a Vue single-page application for static hosting. The host serves `dist/index.html` for
client routes and serves the built assets as files.

## Production Build

Use the [project requirements](development.md#requirements), set the production configuration, and
run:

```sh
bun install --frozen-lockfile
bun run build
bun run preview
```

The build type-checks and writes the bundle to `dist/`. Preview checks the built bundle locally.
Test host rules on the deployed site.

## Configuration

- Leave Vite’s `base` unset for a root deployment. For `https://example.com/starter/`, set
  `base: '/starter/'` in [vite.config.ts](../vite.config.ts). The router uses
  `import.meta.env.BASE_URL` for history mode, so the same prefix controls routing and built asset
  URLs.
- Supply [public environment variables](development.md#configuration) in the build environment or
  `.env.production` before building. Vite embeds the values at build time. Rebuild when they change.

## Deployment

1. Publish the contents of `dist/` at the configured mount path.
2. Serve real static files first, then rewrite client-side route requests to `index.html` at that
   mount. For a subpath deployment, scope the route rewrite to that prefix. Keep asset requests
   outside the SPA fallback.
3. Let the catch-all route render `NotFoundPage` for unknown client paths. Its HTTP status comes
   from the host’s fallback response, which commonly returns 200.

## Verification

- Load Home and refresh a client-side route directly on the host. Open an unknown client path and
  check that Vue renders the not-found page and title.
- Confirm that scripts, CSS, and the favicon load from the mount path.

## Troubleshooting

- A host 404 on refresh indicates a missing or incorrectly scoped SPA fallback.
- A blank page or missing asset can indicate a mismatch between the Vite base and host mount.
