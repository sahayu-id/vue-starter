import { VueQueryPlugin, type QueryClient } from '@tanstack/vue-query'
import type { App } from 'vue'

import { createAppQueryClient } from './client'

export interface InstallQueryOptions {
  /** Use an existing client, for example one created with custom defaults. */
  client?: QueryClient
  /** Enable the legacy Vue Devtools v6 plugin panel. Disabled by default. */
  enableDevtoolsV6Plugin?: boolean
}

/**
 * Opt-in Vue Query installation. Call this once from your entry point when the
 * feature is enabled:
 *
 * ```ts
 * const queryClient = installQuery(app)
 * ```
 *
 * The returned client can be used outside components for prefetching or
 * invalidation. Nothing else in the starter imports this module.
 */
export function installQuery(app: App, options: InstallQueryOptions = {}): QueryClient {
  const client = options.client ?? createAppQueryClient()

  app.use(VueQueryPlugin, {
    queryClient: client,
    enableDevtoolsV6Plugin: options.enableDevtoolsV6Plugin ?? false,
  })

  return client
}
