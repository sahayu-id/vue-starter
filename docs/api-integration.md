# API Integration

The core API layer is a small, backend-agnostic wrapper around native Fetch. It owns URL
construction, request serialization, timeout and cancellation behavior, response parsing, and error
normalization. It does not know about application features.

Related guides: [Architecture](architecture.md), [Modules](modules.md),
[Optional modules](optional-modules.md#query), and [Configuration](configuration.md#environment).

## Boundaries

- `src/core/api/` contains transport infrastructure only. Do not add business endpoints here.
- Feature services live with their feature, such as `src/modules/example/api/exampleService.ts`
  or a future `src/modules/catalog/api/catalog.ts`.
- The client does not import Pinia or any store. Server state belongs to the caller or to an
  optional data-fetching layer.
- Errors are thrown, not swallowed. Report them at the boundary that understands the user impact.

## Configuration

The base URL comes from `VITE_API_BASE_URL` and is validated when `src/core/config/index.ts` is
loaded. See [Configuration](configuration.md#environment) for the full environment contract.

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

Rules:

- An absolute `http(s)` URL or a root-relative path such as `/api` is accepted.
- Invalid values fail fast during startup.
- The default is `/api` when the variable is unset or empty.
- `VITE_*` values are public. Never put secrets, private keys, or backend credentials in them.

The shared client is created once in `src/core/api/index.ts`:

```ts
import { api, apiRequest } from '@/core/api'

const users = await api.get<User[]>('/users')
const user = await apiRequest<User>('/users/1')
```

`api` is an object with `request`, `get`, `post`, `put`, `patch`, and `delete`. `apiRequest` is a
thin function for callers that prefer the single-function form.

## Requests

### Query parameters

```ts
await api.get<Paginated<User>>('/users', {
  params: {
    page: 2,
    search: 'ada',
    active: true,
    tags: ['admin', 'editor'],
    optional: undefined,
  },
})
// /api/users?page=2&search=ada&active=true&tags=admin&tags=editor
```

Null and undefined values are skipped. Arrays append one parameter per value. Existing query
strings are preserved. A path that starts with `http://` or `https://` bypasses the configured base
URL.

### JSON bodies

Plain objects and arrays are serialized with `JSON.stringify`. A JSON content type is added only
when the caller did not provide one.

```ts
const created = await api.post<User>('/users', {
  name: 'Ada Lovelace',
  role: 'admin',
})
```

### FormData and other bodies

`FormData`, `Blob`, `ArrayBuffer`, typed arrays, `URLSearchParams`, `ReadableStream`, and strings
are passed through unchanged. The client never sets a JSON content type for `FormData`, so the
browser can generate the multipart boundary.

```ts
const form = new FormData()
form.append('avatar', file)

await api.post<UploadResult>('/users/1/avatar', form)
```

### Headers and request options

Defaults supplied to `createApiClient` are merged with per-request headers. Per-request values win,
and caller headers are preserved.

```ts
const api = createApiClient({
  baseUrl: '/api',
  headers: { 'x-client': 'vue-starter' },
  credentials: 'same-origin',
})

await api.get<Account>('/account', {
  headers: {
    'x-request-id': crypto.randomUUID(),
    accept: 'application/json',
  },
  cache: 'no-store',
})
```

Any standard `RequestInit` option is accepted except `body`, `method`, and `signal`, which have
dedicated, typed handling.

### Response types

JSON is the default. Use `responseType` for other payloads.

```ts
const file = await api.get<Blob>('/reports/1.pdf', { responseType: 'blob' })
const csv = await api.get<string>('/reports/1.csv', { responseType: 'text' })
const buffer = await api.get<ArrayBuffer>('/reports/1.bin', { responseType: 'arrayBuffer' })
await api.delete('/sessions/current', { responseType: 'none' })
```

- `204`, `205`, `HEAD` responses, and `responseType: 'none'` resolve to `undefined`.
- An empty successful body with the default JSON response type also resolves to `undefined`.
- A non-empty body that is not valid JSON throws a parse error. Use `responseType: 'text'` for
  plain-text endpoints.

## Timeouts and cancellation

The default timeout is 15 seconds. Override it per client or per request. A value of `0` disables
the timeout.

```ts
const api = createApiClient({ baseUrl: '/api', timeoutMs: 10_000 })

const controller = new AbortController()
const request = api.get<SearchResult>('/search', {
  params: { q: 'vue' },
  signal: controller.signal,
  timeoutMs: 5_000,
})

controller.abort()
```

The client merges the caller signal with its internal timeout signal, so either one cancels the
request. Timeouts and caller cancellations are reported as different error kinds.

## Errors

Every failure is normalized to `ApiError`.

| `kind`    | Meaning                                                          |
| --------- | ---------------------------------------------------------------- |
| `http`    | The server returned a non-2xx response.                          |
| `network` | Fetch rejected without an HTTP response (DNS, offline, CORS).    |
| `timeout` | The client timeout elapsed.                                      |
| `aborted` | The caller aborted the request with an `AbortSignal`.            |
| `parse`   | A successful response could not be parsed as the requested type. |
| `request` | The request could not be constructed (for example, bad body).    |

Common fields:

```ts
interface ApiError {
  kind: 'http' | 'network' | 'timeout' | 'aborted' | 'parse' | 'request'
  message: string
  status?: number
  statusText?: string
  code?: string
  details?: unknown
  method?: string
  url?: string
  cause?: unknown
}
```

For HTTP errors, `details` contains the parsed JSON body when possible, otherwise the raw text.
`message` uses the body's `message`, `error`, or `detail` field when it is a short plain string,
then falls back to `HTTP <status> <statusText>`. `code` reads `code` or `errorCode`, including the
common `{ error: { code } }` shape. The client does not assume a universal response envelope.

```ts
import { isApiError } from '@/core/api'
import { reportError } from '@/app/errors'

try {
  await api.post('/users', payload)
} catch (error) {
  if (isApiError(error)) {
    if (error.kind === 'aborted') {
      return
    }

    if (error.kind === 'http' && error.status === 422) {
      showValidationErrors(error.details)
      return
    }
  }

  reportError(error, 'api:create-user')
}
```

Do not log expected cancellations as failures. Do not silently replace an error with an empty
result; callers need to distinguish "no data" from "request failed".

## Authentication boundary

Authentication is not included in the starter. The client remains compatible with the common
approaches:

- **Secure cookies:** pass `credentials: 'include'` when the backend and deployment require it.
  The client never reads or writes cookies.
- **Bearer tokens:** add an `Authorization` header per request or through client defaults. The
  client never assumes a token location or persistence strategy.
- **Future auth module:** wrap the client or provide default headers from `src/modules/auth/` once
  that module exists. Do not store tokens in `localStorage` by default.

Avoid putting auth redirects, refresh flows, or login endpoints into `src/core/api/`.

## Feature service example

Keep endpoint knowledge in the feature that owns it. The starter includes a minimal, removable
example in `src/modules/example/`:

```ts
// src/modules/example/api/exampleService.ts
import { api, type ApiClient } from '@/core/api'
import type { ExampleItem, UpdateExampleItemInput } from '../types'

export function createExampleService(client: ApiClient = api) {
  return {
    getItem(id: number, signal?: AbortSignal): Promise<ExampleItem> {
      return client.get<ExampleItem>(`/example/items/${id}`, { signal })
    },

    updateItem(
      id: number,
      input: UpdateExampleItemInput,
      signal?: AbortSignal,
    ): Promise<ExampleItem> {
      return client.patch<ExampleItem>(`/example/items/${id}`, input, { signal })
    },
  }
}

export const exampleService = createExampleService()
```

`/example/items` is a placeholder for a real backend endpoint. The service is not used by the
application shell; it demonstrates the extension pattern and is covered by tests. Real features
should live under their own module, for example `src/modules/catalog/`.

A service test injects a client created with a mocked Fetch implementation:

```ts
import { createApiClient } from '@/core/api/client'
import { createExampleService } from '@/modules/example/api/exampleService'

const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
  new Response(JSON.stringify({ id: 1, title: 'Example', completed: false }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  }),
)

const service = createExampleService(createApiClient({ baseUrl: '/api', fetch: fetchMock }))

await expect(service.getItem(1)).resolves.toEqual({
  id: 1,
  title: 'Example',
  completed: false,
})
```

## Testing the client directly

`createApiClient` accepts a `fetch` implementation, which makes transport tests deterministic:

```ts
const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
  new Response(JSON.stringify({ id: 1 }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  }),
)

const client = createApiClient({ baseUrl: '/api', fetch: fetchMock })
const user = await client.get<{ id: number }>('/users/1')
```

The test suite covers JSON success, empty responses, text responses, parse failures, HTTP errors with
JSON and non-JSON bodies, network failures, timeouts, caller cancellation, headers, FormData, and
base URL handling. See [Testing](testing.md) for commands and the integration coverage around Query.

## Limitations

- One base URL per client. Create another client for a second API.
- No automatic retries, interceptors, token refresh, or request deduplication. Add these in a
  feature wrapper or a later module only when a concrete need exists.
- The client expects standard browser Fetch and `Response` implementations.
- JSON parsing happens after the full body is read. Streaming JSON is not supported.
- The default timeout is 15 seconds; long-running uploads or downloads should override it.
