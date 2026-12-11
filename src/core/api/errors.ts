export type ApiErrorKind = 'http' | 'network' | 'timeout' | 'aborted' | 'parse' | 'request'

export interface ApiErrorOptions {
  kind: ApiErrorKind
  message: string
  status?: number
  statusText?: string
  code?: string
  details?: unknown
  method?: string
  url?: string
  cause?: unknown
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number
  readonly statusText?: string
  readonly code?: string
  readonly details?: unknown
  readonly method?: string
  readonly url?: string

  constructor(options: ApiErrorOptions) {
    super(options.message, options.cause === undefined ? undefined : { cause: options.cause })

    this.name = 'ApiError'
    this.kind = options.kind
    this.status = options.status
    this.statusText = options.statusText
    this.code = options.code
    this.details = options.details
    this.method = options.method
    this.url = options.url
  }
}

export function isApiError(value: unknown): value is ApiError {
  return value instanceof ApiError
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isDisplayableMessage(value: string): boolean {
  return value.length <= 200 && !value.trimStart().startsWith('<')
}

function readMessage(value: unknown, depth = 0): string | undefined {
  if (typeof value === 'string') {
    const message = value.trim()
    return message && isDisplayableMessage(message) ? message : undefined
  }

  if (depth >= 2 || !isRecord(value)) {
    return undefined
  }

  for (const key of ['message', 'error', 'detail'] as const) {
    const message = readMessage(value[key], depth + 1)

    if (message) {
      return message
    }
  }

  return undefined
}

function readCode(value: unknown): string | undefined {
  if (!isRecord(value)) {
    return undefined
  }

  const code = value.code ?? value.errorCode

  if (typeof code === 'string' && code.trim()) {
    return code.trim()
  }

  if (typeof code === 'number') {
    return String(code)
  }

  return isRecord(value.error) ? readCode(value.error) : undefined
}

function parseErrorDetails(bodyText: string): unknown {
  const text = bodyText.trim()

  if (!text) {
    return undefined
  }

  try {
    return JSON.parse(text) as unknown
  } catch {
    return bodyText
  }
}

export function createHttpError(
  response: Response,
  bodyText: string,
  method: string,
  url: string,
): ApiError {
  const details = parseErrorDetails(bodyText)
  const fallback = response.statusText.trim()
    ? `HTTP ${response.status} ${response.statusText}`
    : `HTTP ${response.status}`

  return new ApiError({
    kind: 'http',
    message: readMessage(details) ?? fallback,
    status: response.status,
    statusText: response.statusText,
    code: readCode(details),
    details,
    method,
    url,
  })
}
