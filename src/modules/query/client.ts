import { QueryClient, type QueryClientConfig } from '@tanstack/vue-query'

import { isApiError } from '@/core/api'

const DEFAULT_STALE_TIME_MS = 30_000
const DEFAULT_RETRY_COUNT = 1

/**
 * Retries transient failures once, but never retries cancellations, parse
 * errors, request construction errors, or client-side HTTP errors. Server
 * errors (5xx) and network/timeout failures remain retryable.
 */
export function shouldRetryQuery(failureCount: number, error: unknown): boolean {
  if (isApiError(error)) {
    if (error.kind === 'aborted' || error.kind === 'parse' || error.kind === 'request') {
      return false
    }

    if (
      error.kind === 'http' &&
      error.status !== undefined &&
      error.status >= 400 &&
      error.status < 500
    ) {
      return false
    }
  }

  return failureCount < DEFAULT_RETRY_COUNT
}

/**
 * Creates a QueryClient with starter defaults. Pass a config to override any
 * of them; nested `defaultOptions` are merged instead of replaced.
 */
export function createAppQueryClient(config: QueryClientConfig = {}): QueryClient {
  return new QueryClient({
    ...config,
    defaultOptions: {
      ...config.defaultOptions,
      queries: {
        staleTime: DEFAULT_STALE_TIME_MS,
        retry: shouldRetryQuery,
        ...config.defaultOptions?.queries,
      },
      mutations: {
        retry: false,
        ...config.defaultOptions?.mutations,
      },
    },
  })
}
