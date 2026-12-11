import { describe, expect, it } from 'vitest'

import { ApiError } from '@/core/api'
import { createAppQueryClient, shouldRetryQuery } from '@/modules/query'

describe('createAppQueryClient', () => {
  it('applies starter defaults', () => {
    const client = createAppQueryClient()
    const defaults = client.getDefaultOptions()

    expect(defaults.queries?.staleTime).toBe(30_000)
    expect(defaults.queries?.retry).toBe(shouldRetryQuery)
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
    expect(queries?.retry).toBe(shouldRetryQuery)
  })
})

describe('shouldRetryQuery', () => {
  it('allows one retry for network and server errors', () => {
    expect(shouldRetryQuery(0, new ApiError({ kind: 'network', message: 'offline' }))).toBe(true)
    expect(shouldRetryQuery(1, new ApiError({ kind: 'network', message: 'offline' }))).toBe(false)
    expect(shouldRetryQuery(0, new ApiError({ kind: 'timeout', message: 'slow' }))).toBe(true)
    expect(
      shouldRetryQuery(0, new ApiError({ kind: 'http', status: 503, message: 'unavailable' })),
    ).toBe(true)
  })

  it('does not retry client errors or cancellations', () => {
    expect(
      shouldRetryQuery(0, new ApiError({ kind: 'http', status: 422, message: 'invalid' })),
    ).toBe(false)
    expect(shouldRetryQuery(0, new ApiError({ kind: 'aborted', message: 'canceled' }))).toBe(false)
    expect(shouldRetryQuery(0, new ApiError({ kind: 'parse', message: 'invalid json' }))).toBe(
      false,
    )
    expect(shouldRetryQuery(0, new ApiError({ kind: 'request', message: 'bad body' }))).toBe(false)
  })

  it('retries unknown errors once', () => {
    expect(shouldRetryQuery(0, new Error('boom'))).toBe(true)
    expect(shouldRetryQuery(1, new Error('boom'))).toBe(false)
  })
})
