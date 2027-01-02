import { QueryClient, type QueryClientConfig } from '@tanstack/vue-query'

const DEFAULT_STALE_TIME_MS = 30_000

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
        retry: 1,
        ...config.defaultOptions?.queries,
      },
      mutations: {
        retry: false,
        ...config.defaultOptions?.mutations,
      },
    },
  })
}
