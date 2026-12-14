# Testing

The starter uses three test layers: Vitest for isolated unit tests, Vitest for cross-boundary
integration tests, and Playwright for browser behavior and accessibility.

## Strategy

| Layer       | Tool                  | Location             | Use for                                                        |
| ----------- | --------------------- | -------------------- | -------------------------------------------------------------- |
| Unit        | Vitest + jsdom        | `tests/unit/`        | Stores, components, router setup, API transport, module logic. |
| Integration | Vitest + jsdom        | `tests/integration/` | Bootstrap, Query + API, notifications + theme.                 |
| Browser     | Playwright + Chromium | `e2e/`               | Routing, focus, layout, persistence, optional modules, axe.    |

Do not duplicate a unit assertion in an integration or E2E test unless the boundary itself is the
behavior being verified.

## Commands

```sh
bun run test              # Unit and integration tests once.
bun run test:watch        # Watch mode.
bun run test:e2e:browser  # Install the pinned Chromium build.
bun run test:e2e          # Playwright on Chromium.
```

Before review, also run:

```sh
bun run format:check
bun run lint
bun run typecheck
bun run build
```

## Unit tests

Unit tests live in `tests/unit/` and run in jsdom. They cover:

- Theme store defaults, persistence, invalid storage, and live system changes.
- Router creation, titles, and not-found behavior.
- UI component loading, disabled states, field wiring, keyboard activation, and dialog behavior.
- API transport success, errors, timeouts, cancellation, headers, bodies, and URL handling.
- Example service and optional-module behavior.

`tests/setup.ts` provides the environment pieces jsdom lacks:

- An in-memory `localStorage`, because opaque-origin jsdom has no Web Storage.
- A no-op `scrollTo` for Vue Router.
- Minimal `ResizeObserver` and pointer-capture stubs used by Reka UI.
- A `scrollIntoView` stub when missing.
- A cleanup hook that resets theme attributes and storage after each test.

Keep tests deterministic. Prefer accessible queries and roles in component tests, and assert
user-visible behavior rather than internal implementation details.

### Mocking Fetch

The API client accepts a Fetch implementation:

```ts
const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
  new Response(JSON.stringify({ id: 1, name: 'Ada' }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  }),
)

const client = createApiClient({ baseUrl: '/api', fetch: fetchMock })
```

Use `vi.fn<typeof fetch>()` rather than reassigning global Fetch. This keeps each test isolated and
lets you inspect calls.

## Integration tests

- `tests/integration/bootstrap.spec.ts` mounts the real application shell with a memory router,
  verifies persisted theme application, routing/title behavior, the Vue error boundary, and that
  optional modules are absent by default.
- `tests/integration/query-api.spec.ts` exercises Query through the real API client, including
  deduplication, 4xx no-retry, 5xx retry, and cancellation on unmount.
- `tests/integration/notifications-theme.spec.ts` verifies that Sonner follows the resolved document
  theme without importing the Pinia theme store.

Integration tests may mount real components and stores. Prefer a custom router or injected client
over global mocks when the boundary supports it.

## Browser tests

Playwright runs Chromium against a Vite dev server on port `4173`:

```ts
webServer: {
  command: `bun run dev -- --port ${PORT} --strictPort`,
  url: baseURL,
  reuseExistingServer: !process.env.CI,
  env: { E2E: 'true' },
}
```

Key behavior:

- `E2E=true` disables the Vue DevTools overlay so focus order and axe scans reflect the application.
- `VITE_APP_NAME` and `VITE_API_BASE_URL` are set for deterministic assertions.
- Only Chromium is configured.
- Local runs reuse an existing server on port `4173`; CI starts a fresh one.
- CI enables two retries; local runs do not retry.
- Traces are captured on first retry and screenshots only on failure.

E2E specs cover:

- Startup, home, not-found, navigation, document titles, and console errors.
- Skip link and focusable main content.
- Theme switching, persistence, system preference, and visible focus.
- Dialog semantics, focus trapping, Escape handling, and focus restoration.
- Responsive layout at 375px and 320px.
- Toasts, reduced motion, theme synchronization, and API behavior.
- axe WCAG 2.x A/AA scans on home, not-found, dialog, and toast states.

### Test-only fixture

`e2e/fixtures/optional-modules.html` activates Query and mounts `AppToaster`. It is served by Vite for
Playwright only and is not referenced by `index.html`, so optional modules do not enter the production
bundle. The fixture exposes controls and status text for the optional-module specs.

### Intercepted API

Browser tests do not call a real backend. Use `page.route` to fulfill or abort requests:

```ts
await page.route('**/api/items/1', async (route) => {
  await route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ id: 1, name: 'Ada' }),
  })
})
```

Assert request counts when retry behavior matters. Use Playwright's polling assertions instead of
fixed sleeps.

## Accessibility checks

`e2e/a11y.spec.ts` runs axe with the tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, and `wcag22aa`.
It checks light and dark home pages, the not-found page, an open dialog, and a toast.

Automated scans do not prove full conformance. See [Accessibility](accessibility.md) for the manual
checklist.

## CI

`.github/workflows/quality.yml` runs:

1. Frozen dependency installation with the Bun version from `package.json`.
2. `format:check`, `lint`, `typecheck`, `test`, and `build`.
3. Chromium installation with system dependencies.
4. `test:e2e`.
5. Playwright report upload on failure.

The workflow has been verified on
[run 48887312794](https://github.com/sahayu-id/vue-starter/actions/runs/48887312794), which passed
with 63 unit and integration tests and 19 E2E tests.

## Troubleshooting

### Playwright cannot launch Chromium

```sh
bun run test:e2e:browser
bunx playwright install --with-deps chromium
```

### E2E fails when preview is running

Playwright reuses an existing server on port `4173` locally. `bun run preview` also defaults to that
port but does not include the E2E fixture. Stop preview before E2E, or run preview on another port.

### A test hangs after an unmount

Ensure mocked Fetch requests reject or resolve when their signal aborts. The integration suite uses
this pattern to verify cancellation. Also call `app.unmount()` and clean the document body after
mounted tests.

### jsdom lacks a browser API

Add a narrow stub in `tests/setup.ts` only when the component or library needs it. Avoid stubbing
behavior that the test is supposed to verify.

## Documentation checks

Prettier formats Markdown with the rest of the repository:

```sh
bun run format:check
```

Relative links and heading anchors are reviewed when documentation changes. There is no dedicated
Markdown link checker or Markdown linter configured. When adding a section that is linked elsewhere,
keep the heading text and anchor in sync.
