# Deployment

## Overview

Vite builds a Vue single-page application for static hosting. The host serves `dist/index.html` for
client routes and serves the built assets as files. An API, when used, is deployed separately.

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
- The default API path `/api` resolves at the origin root even when the SPA is hosted under a
  prefix. Set `VITE_API_BASE_URL` explicitly for a different path or API origin. Configure a
  same-origin route or proxy, or allow the frontend origin on a cross-origin API.

## Deployment

1. Publish the contents of `dist/` at the configured mount path.
2. Serve real static files first, then rewrite client-side route requests to `index.html` at that
   mount. For a subpath deployment, scope the route rewrite to that prefix. Keep asset and API
   requests outside the SPA fallback.
3. Let the catch-all route render `NotFoundPage` for unknown client paths. Its HTTP status comes
   from the host’s fallback response, which commonly returns 200.

## Verification

- Load Home and refresh a client-side route directly on the host. Open an unknown client path and
  check that Vue renders the not-found page and title.
- Confirm that scripts, CSS, and the favicon load from the mount path.
- If a feature calls an API, check the request URL and response in the browser. Verify cross-origin
  requests against the deployed frontend origin.

## Troubleshooting

- A host 404 on refresh indicates a missing or incorrectly scoped SPA fallback.
- A blank page or missing asset can indicate a mismatch between the Vite base and host mount.
- An API response containing the SPA HTML indicates that the host’s fallback caught an API request.
  Check the API base and host rules. For a network error against a separate origin, inspect the
  request URL and the API’s CORS configuration.
