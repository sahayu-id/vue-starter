import { describe, expect, it } from 'vitest'

import { createAppQueryClient } from '@/modules/query'

describe('createAppQueryClient', () => {
  it('applies starter defaults', () => {
    const client = createAppQueryClient()
    const defaults = client.getDefaultOptions()

    expect(defaults.queries?.staleTime).toBe(30_000)
    expect(defaults.queries?.retry).toBe(1)
    expect(defaults.mutations?.retry).toBe(false)
  })

  it('keeps caller overrides while preserving other defaults', () => {
    const client = createAppQueryClient({
      defaultOptions: {
        queries: { staleTime: 1_000, gcTime: 5_000 },
      },
    })
    const queries = client.getDefaultOptions().queries

    expect(queries?.staleTime).toBe(1_000)
    expect(queries?.gcTime).toBe(5_000)
    expect(queries?.retry).toBe(1)
  })
})
