import { afterEach, describe, expect, it, vi } from 'vitest'

import { createApiClient } from '@/core/api/client'
import { ApiError, isApiError } from '@/core/api/errors'

function jsonResponse(data: unknown, status = 200, statusText = 'OK'): Response {
  return new Response(JSON.stringify(data), {
    status,
    statusText,
    headers: { 'content-type': 'application/json' },
  })
}

function headersOf(init: RequestInit | undefined): Headers {
  return new Headers(init?.headers)
}

function abortableFetch(): typeof fetch {
  return vi.fn<typeof fetch>((_input, init) => {
    return new Promise<Response>((_resolve, reject) => {
      const signal = init?.signal

      if (!signal) {
        reject(new Error('Expected an AbortSignal on the request.'))
        return
      }

      const abort = () => reject(signal.reason ?? new DOMException('Aborted', 'AbortError'))

      if (signal.aborted) {
        abort()
        return
      }

      signal.addEventListener('abort', abort, { once: true })
    })
  })
}

afterEach(() => {
  vi.useRealTimers()
})

describe('createApiClient', () => {
  it('parses a successful JSON response and builds the URL', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      jsonResponse({
        id: 1,
        name: 'Ada',
      }),
    )
    const client = createApiClient({
      baseUrl: 'https://api.example.com/v1',
      fetch: fetchMock,
    })

    const result = await client.get<{ id: number; name: string }>('/users/1')

    expect(result).toEqual({ id: 1, name: 'Ada' })

    const call = fetchMock.mock.calls[0]
    expect(call?.[0]).toBe('https://api.example.com/v1/users/1')
    expect(call?.[1]?.method).toBe('GET')
  })

  it('normalizes trailing slashes in the base URL', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ ok: true }))
    const client = createApiClient({ baseUrl: 'https://api.example.com/v1/', fetch: fetchMock })

    await client.get('/health')

    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://api.example.com/v1/health')
  })

  it('supports root-relative base URLs', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ ok: true }))
    const client = createApiClient({ baseUrl: '/api/', fetch: fetchMock })

    await client.get('/health')

    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/health')
  })

  it('serializes query parameters and skips empty values', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ ok: true }))
    const client = createApiClient({ baseUrl: '/api', fetch: fetchMock })

    await client.get('/search', {
      params: {
        q: 'vue starter',
        page: 2,
        active: true,
        tags: ['vue', 'typescript'],
        empty: '',
        skipNull: null,
        skipUndefined: undefined,
      },
    })

    expect(fetchMock.mock.calls[0]?.[0]).toBe(
      '/api/search?q=vue+starter&page=2&active=true&tags=vue&tags=typescript&empty=',
    )
  })

  it('appends parameters to an existing query string', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ ok: true }))
    const client = createApiClient({ baseUrl: '/api', fetch: fetchMock })

    await client.get('/users?role=admin', { params: { page: 1 } })

    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/users?role=admin&page=1')
  })

  it('uses an absolute path without the configured base URL', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ ok: true }))
    const client = createApiClient({ baseUrl: '/api', fetch: fetchMock })

    await client.get('https://other.example.com/ping')

    expect(fetchMock.mock.calls[0]?.[0]).toBe('https://other.example.com/ping')
  })

  it('serializes JSON bodies, preserves headers, and merges defaults', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ id: 2 }))
    const client = createApiClient({
      baseUrl: '/api',
      fetch: fetchMock,
      headers: { 'x-client': 'vue-starter' },
      credentials: 'same-origin',
    })

    await client.post(
      '/users',
      { name: 'Ada' },
      {
        headers: { 'X-Trace-Id': 'trace-1', Accept: 'application/json' },
        credentials: 'include',
        cache: 'no-store',
      },
    )

    const init = fetchMock.mock.calls[0]?.[1]
    const headers = headersOf(init)

    expect(init?.method).toBe('POST')
    expect(init?.body).toBe('{"name":"Ada"}')
    expect(init?.credentials).toBe('include')
    expect(init?.cache).toBe('no-store')
    expect(headers.get('content-type')).toBe('application/json')
    expect(headers.get('x-client')).toBe('vue-starter')
    expect(headers.get('x-trace-id')).toBe('trace-1')
    expect(headers.get('accept')).toBe('application/json')
  })

  it('passes FormData through without setting a JSON content type', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse({ ok: true }))
    const client = createApiClient({ baseUrl: '/api', fetch: fetchMock })
    const formData = new FormData()
    formData.append('name', 'Ada')

    await client.post('/upload', formData)

    const init = fetchMock.mock.calls[0]?.[1]

    expect(init?.body).toBe(formData)
    expect(headersOf(init).has('content-type')).toBe(false)
  })

  it('returns undefined for empty successful responses', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 204 }))
      .mockResolvedValueOnce(new Response('', { status: 200 }))
    const client = createApiClient({ baseUrl: '/api', fetch: fetchMock })

    await expect(client.delete('/users/1')).resolves.toBeUndefined()
    await expect(client.get('/empty')).resolves.toBeUndefined()
  })

  it('returns text when responseType is text', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response('plain text', { status: 200 }))
    const client = createApiClient({ baseUrl: '/api', fetch: fetchMock })

    await expect(client.get<string>('/text', { responseType: 'text' })).resolves.toBe('plain text')
  })

  it('normalizes a non-JSON success response as a parse error', async () => {
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        new Response('not json', { status: 200, headers: { 'content-type': 'text/plain' } }),
      )
    const client = createApiClient({ baseUrl: '/api', fetch: fetchMock })

    const error = await client.get('/invalid').catch((reason: unknown) => reason)

    expect(isApiError(error)).toBe(true)
    expect(error).toBeInstanceOf(ApiError)

    if (!isApiError(error)) {
      throw new Error('Expected an ApiError')
    }

    expect(error.kind).toBe('parse')
    expect(error.status).toBe(200)
    expect(error.details).toBe('not json')
    expect(error.cause).toBeInstanceOf(SyntaxError)
  })

  it('normalizes an HTTP error with a JSON body', async () => {
    const body = { message: 'Validation failed', code: 'VALIDATION', errors: ['email'] }
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse(body, 422, 'Unprocessable Entity'))
    const client = createApiClient({ baseUrl: '/api', fetch: fetchMock })

    const error = await client.post('/users', {}).catch((reason: unknown) => reason)

    if (!isApiError(error)) {
      throw new Error('Expected an ApiError')
    }

    expect(error.kind).toBe('http')
    expect(error.status).toBe(422)
    expect(error.statusText).toBe('Unprocessable Entity')
    expect(error.message).toBe('Validation failed')
    expect(error.code).toBe('VALIDATION')
    expect(error.details).toEqual(body)
    expect(error.method).toBe('POST')
    expect(error.url).toBe('/api/users')
  })

  it('normalizes an HTTP error with a non-JSON body', async () => {
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      new Response('<html>Server error</html>', {
        status: 500,
        statusText: 'Internal Server Error',
        headers: { 'content-type': 'text/html' },
      }),
    )
    const client = createApiClient({ baseUrl: '/api', fetch: fetchMock })

    const error = await client.get('/broken').catch((reason: unknown) => reason)

    if (!isApiError(error)) {
      throw new Error('Expected an ApiError')
    }

    expect(error.kind).toBe('http')
    expect(error.status).toBe(500)
    expect(error.message).toBe('HTTP 500 Internal Server Error')
    expect(error.details).toBe('<html>Server error</html>')
  })

  it('normalizes network failures', async () => {
    const cause = new TypeError('Failed to fetch')
    const fetchMock = vi.fn<typeof fetch>().mockRejectedValue(cause)
    const client = createApiClient({ baseUrl: '/api', fetch: fetchMock })

    const error = await client.get('/network').catch((reason: unknown) => reason)

    if (!isApiError(error)) {
      throw new Error('Expected an ApiError')
    }

    expect(error.kind).toBe('network')
    expect(error.message).toBe('Network request failed.')
    expect(error.cause).toBe(cause)
  })

  it('normalizes request construction failures', async () => {
    const fetchMock = vi.fn<typeof fetch>()
    const client = createApiClient({ baseUrl: '/api', fetch: fetchMock })
    const circular: Record<string, unknown> = {}
    circular.self = circular

    const error = await client.post('/circular', circular).catch((reason: unknown) => reason)

    if (!isApiError(error)) {
      throw new Error('Expected an ApiError')
    }

    expect(error.kind).toBe('request')
    expect(error.message).toBe('The request could not be created.')
    expect(error.cause).toBeInstanceOf(TypeError)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('aborts requests after the configured timeout', async () => {
    vi.useFakeTimers()

    const client = createApiClient({
      baseUrl: '/api',
      fetch: abortableFetch(),
      timeoutMs: 1000,
    })
    const errorPromise = client.get('/slow').catch((reason: unknown) => reason)

    await vi.advanceTimersByTimeAsync(1000)

    const error = await errorPromise

    if (!isApiError(error)) {
      throw new Error('Expected an ApiError')
    }

    expect(error.kind).toBe('timeout')
    expect(error.message).toBe('Request timed out after 1000ms.')
  })

  it('supports caller cancellation through AbortSignal', async () => {
    const controller = new AbortController()
    const client = createApiClient({
      baseUrl: '/api',
      fetch: abortableFetch(),
      timeoutMs: 0,
    })
    const errorPromise = client
      .get('/slow', { signal: controller.signal })
      .catch((reason: unknown) => reason)

    controller.abort()

    const error = await errorPromise

    if (!isApiError(error)) {
      throw new Error('Expected an ApiError')
    }

    expect(error.kind).toBe('aborted')
    expect(error.message).toBe('Request was canceled.')
  })
})
