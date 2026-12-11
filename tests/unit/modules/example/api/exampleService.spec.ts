import { describe, expect, it, vi } from 'vitest'

import { createApiClient } from '@/core/api/client'
import { createExampleService } from '@/modules/example/api/exampleService'

function jsonResponse(data: unknown): Response {
  return new Response(JSON.stringify(data), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })
}

describe('example service', () => {
  it('reads an item through the core client', async () => {
    const item = { id: 1, title: 'Review API client', completed: false }
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(item))
    const service = createExampleService(createApiClient({ baseUrl: '/api', fetch: fetchMock }))

    await expect(service.getItem(1)).resolves.toEqual(item)

    const call = fetchMock.mock.calls[0]
    expect(call?.[0]).toBe('/api/example/items/1')
    expect(call?.[1]?.method).toBe('GET')
  })

  it('updates an item with a JSON patch', async () => {
    const updated = { id: 1, title: 'Review API client', completed: true }
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(updated))
    const service = createExampleService(createApiClient({ baseUrl: '/api', fetch: fetchMock }))

    await expect(service.updateItem(1, { completed: true })).resolves.toEqual(updated)

    const init = fetchMock.mock.calls[0]?.[1]
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/example/items/1')
    expect(init?.method).toBe('PATCH')
    expect(init?.body).toBe('{"completed":true}')
  })
})
