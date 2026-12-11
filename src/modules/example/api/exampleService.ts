import { api, type ApiClient } from '@/core/api'

import type { ExampleItem, UpdateExampleItemInput } from '../types'

export interface ExampleService {
  getItem: (id: number, signal?: AbortSignal) => Promise<ExampleItem>
  updateItem: (
    id: number,
    input: UpdateExampleItemInput,
    signal?: AbortSignal,
  ) => Promise<ExampleItem>
}

/**
 * Illustrative feature service. Replace `/example/items` with a real endpoint
 * and move this module into the feature that owns it.
 */
export function createExampleService(client: ApiClient = api): ExampleService {
  return {
    getItem(id, signal) {
      return client.get<ExampleItem>(`/example/items/${id}`, { signal })
    },

    updateItem(id, input, signal) {
      return client.patch<ExampleItem>(`/example/items/${id}`, input, { signal })
    },
  }
}

export const exampleService = createExampleService()
