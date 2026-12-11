import { appConfig } from '@/core/config'

import { createApiClient } from './client'
import type { ApiRequestOptions } from './types'

export * from './client'
export * from './errors'
export * from './types'

export const api = createApiClient({ baseUrl: appConfig.apiBaseUrl })

export function apiRequest<T>(path: string, options?: ApiRequestOptions): Promise<T> {
  return api.request<T>(path, options)
}
