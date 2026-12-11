import { ApiError, createHttpError } from './errors'
import type {
  ApiClient,
  ApiClientOptions,
  ApiRequestOptions,
  ApiRequestOptionsWithoutBody,
  ApiResponseType,
  QueryParams,
} from './types'

const DEFAULT_TIMEOUT_MS = 15_000

function isBodyInit(value: unknown): value is BodyInit {
  return (
    typeof value === 'string' ||
    value instanceof FormData ||
    value instanceof Blob ||
    value instanceof URLSearchParams ||
    value instanceof ArrayBuffer ||
    ArrayBuffer.isView(value) ||
    (typeof ReadableStream !== 'undefined' && value instanceof ReadableStream)
  )
}

function serializeBody(body: unknown, headers: Headers): BodyInit | undefined {
  if (body === undefined || body === null) {
    return undefined
  }

  if (isBodyInit(body)) {
    return body
  }

  const serialized = JSON.stringify(body)

  if (serialized === undefined) {
    return undefined
  }

  if (!headers.has('content-type')) {
    headers.set('content-type', 'application/json')
  }

  return serialized
}

function mergeHeaders(...sources: (HeadersInit | undefined)[]): Headers {
  const headers = new Headers()

  for (const source of sources) {
    if (!source) {
      continue
    }

    new Headers(source).forEach((value, key) => {
      headers.set(key, value)
    })
  }

  return headers
}

function appendQueryParam(search: URLSearchParams, key: string, value: unknown): void {
  if (value === null || value === undefined) {
    return
  }

  search.append(key, String(value))
}

function addQueryParams(url: string, params: QueryParams | undefined): string {
  if (!params) {
    return url
  }

  const search = new URLSearchParams()

  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) {
      for (const item of value) {
        appendQueryParam(search, key, item)
      }
    } else {
      appendQueryParam(search, key, value)
    }
  }

  const query = search.toString()

  if (!query) {
    return url
  }

  const hashIndex = url.indexOf('#')
  const hash = hashIndex === -1 ? '' : url.slice(hashIndex)
  const base = hashIndex === -1 ? url : url.slice(0, hashIndex)
  const separator = base.includes('?') ? (base.endsWith('?') || base.endsWith('&') ? '' : '&') : '?'

  return `${base}${separator}${query}${hash}`
}

function buildUrl(baseUrl: string, path: string, params: QueryParams | undefined): string {
  const base = baseUrl.replace(/\/+$/, '')
  const relativePath = path.replace(/^\/+/, '')
  const url = /^https?:\/\//i.test(path)
    ? path
    : relativePath
      ? base
        ? `${base}/${relativePath}`
        : `/${relativePath}`
      : base

  return addQueryParams(url, params)
}

function resolveTimeout(value: number | undefined, fallback: number): number {
  const timeout = value ?? fallback
  return Number.isFinite(timeout) && timeout > 0 ? timeout : 0
}

async function parseSuccess<T>(
  response: Response,
  responseType: ApiResponseType,
  method: string,
  url: string,
): Promise<T> {
  if (
    responseType === 'none' ||
    method === 'HEAD' ||
    response.status === 204 ||
    response.status === 205
  ) {
    return undefined as T
  }

  if (responseType === 'arrayBuffer') {
    return (await response.arrayBuffer()) as T
  }

  if (responseType === 'blob') {
    return (await response.blob()) as T
  }

  if (responseType === 'text') {
    return (await response.text()) as T
  }

  const text = await response.text()

  if (!text.trim()) {
    return undefined as T
  }

  try {
    return JSON.parse(text) as T
  } catch (cause) {
    throw new ApiError({
      kind: 'parse',
      message: `Expected a JSON response from ${method} ${url}.`,
      status: response.status,
      statusText: response.statusText,
      details: text,
      cause,
      method,
      url,
    })
  }
}

export function createApiClient(options: ApiClientOptions): ApiClient {
  const baseUrl = options.baseUrl.trim()

  if (!baseUrl) {
    throw new Error('API base URL must not be empty.')
  }

  const fetchImpl = options.fetch ?? globalThis.fetch

  if (typeof fetchImpl !== 'function') {
    throw new Error('The Fetch API is not available in this environment.')
  }

  const defaultTimeout = resolveTimeout(options.timeoutMs, DEFAULT_TIMEOUT_MS)

  async function request<T>(path: string, requestOptions: ApiRequestOptions = {}): Promise<T> {
    const {
      params,
      timeoutMs,
      signal,
      responseType = 'json',
      body,
      headers,
      method = 'GET',
      credentials = options.credentials,
      ...init
    } = requestOptions

    const url = buildUrl(baseUrl, path, params)
    const controller = new AbortController()
    const timeout = resolveTimeout(timeoutMs, defaultTimeout)
    let timedOut = false
    let fetchStarted = false

    const abortFromCaller = () => controller.abort(signal?.reason)

    if (signal) {
      if (signal.aborted) {
        abortFromCaller()
      } else {
        signal.addEventListener('abort', abortFromCaller, { once: true })
      }
    }

    const timeoutId =
      timeout > 0
        ? setTimeout(() => {
            timedOut = true
            controller.abort(
              new DOMException(`Request timed out after ${timeout}ms.`, 'TimeoutError'),
            )
          }, timeout)
        : undefined

    try {
      const requestHeaders = mergeHeaders(options.headers, headers)
      const requestBody = serializeBody(body, requestHeaders)

      fetchStarted = true

      const response = await fetchImpl(url, {
        ...init,
        method,
        headers: requestHeaders,
        body: requestBody,
        signal: controller.signal,
        ...(credentials === undefined ? {} : { credentials }),
      })

      if (!response.ok) {
        const bodyText = await response.text()
        throw createHttpError(response, bodyText, method, url)
      }

      return await parseSuccess<T>(response, responseType, method, url)
    } catch (error) {
      if (error instanceof ApiError) {
        throw error
      }

      if (timedOut) {
        throw new ApiError({
          kind: 'timeout',
          message: `Request timed out after ${timeout}ms.`,
          cause: controller.signal.reason ?? error,
          method,
          url,
        })
      }

      if (signal?.aborted || controller.signal.aborted) {
        throw new ApiError({
          kind: 'aborted',
          message: 'Request was canceled.',
          cause: signal?.reason ?? controller.signal.reason ?? error,
          method,
          url,
        })
      }

      if (!fetchStarted) {
        throw new ApiError({
          kind: 'request',
          message: 'The request could not be created.',
          cause: error,
          method,
          url,
        })
      }

      throw new ApiError({
        kind: 'network',
        message: 'Network request failed.',
        cause: error,
        method,
        url,
      })
    } finally {
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId)
      }

      signal?.removeEventListener('abort', abortFromCaller)
    }
  }

  return {
    request,
    get: <T>(path: string, requestOptions?: ApiRequestOptionsWithoutBody) =>
      request<T>(path, { ...requestOptions, method: 'GET' }),
    delete: <T>(path: string, requestOptions?: ApiRequestOptionsWithoutBody) =>
      request<T>(path, { ...requestOptions, method: 'DELETE' }),
    post: <T>(path: string, body?: unknown, requestOptions?: ApiRequestOptionsWithoutBody) =>
      request<T>(path, { ...requestOptions, method: 'POST', body }),
    put: <T>(path: string, body?: unknown, requestOptions?: ApiRequestOptionsWithoutBody) =>
      request<T>(path, { ...requestOptions, method: 'PUT', body }),
    patch: <T>(path: string, body?: unknown, requestOptions?: ApiRequestOptionsWithoutBody) =>
      request<T>(path, { ...requestOptions, method: 'PATCH', body }),
  }
}
