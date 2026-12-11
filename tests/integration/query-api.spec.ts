import { useQuery } from '@tanstack/vue-query'
import { flushPromises } from '@vue/test-utils'
import { createApp, defineComponent, h, type App, type Component } from 'vue'
import { afterEach, describe, expect, it, vi, type Mock } from 'vitest'

import { createApiClient, isApiError } from '@/core/api'
import { createAppQueryClient, installQuery } from '@/modules/query'

interface Item {
  id: number
  name: string
}

interface MountedQuery {
  app: App
  client: ReturnType<typeof createAppQueryClient>
  root: HTMLElement
}

const mountedApps: App[] = []

afterEach(() => {
  for (const app of mountedApps.splice(0)) {
    app.unmount()
  }

  document.body.replaceChildren()
})

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

function describeError(error: unknown): string {
  if (isApiError(error)) {
    return `error:${error.kind}:${error.status ?? 'none'}`
  }

  return `error:${error instanceof Error ? error.message : String(error)}`
}

function mountWithQuery(component: Component, retryDelay = 0): MountedQuery {
  const app = createApp(component)
  const client = installQuery(app, {
    client: createAppQueryClient({
      defaultOptions: {
        queries: { retryDelay, gcTime: 0 },
      },
    }),
  })
  const root = document.createElement('div')

  document.body.appendChild(root)
  app.mount(root)
  mountedApps.push(app)

  return { app, client, root }
}

function createItemsQuery(fetchMock: Mock<typeof fetch>, calls: AbortSignal[]): Component {
  const client = createApiClient({ baseUrl: '/api', fetch: fetchMock })

  return defineComponent({
    setup() {
      const query = useQuery({
        queryKey: ['items'],
        queryFn: ({ signal }) => {
          calls.push(signal)
          return client.get<Item[]>('/items', { signal })
        },
      })

      return () =>
        h(
          'div',
          { 'data-testid': 'query-state' },
          query.isPending.value
            ? 'loading'
            : query.isError.value
              ? describeError(query.error.value)
              : `data:${query.data.value?.map((item) => item.name).join(',')}`,
        )
    },
  })
}

describe('Query and API integration', () => {
  it('loads data through the existing Fetch client', async () => {
    const calls: AbortSignal[] = []
    const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(
      jsonResponse([
        { id: 1, name: 'Ada' },
        { id: 2, name: 'Grace' },
      ]),
    )
    const { root } = mountWithQuery(createItemsQuery(fetchMock, calls))

    await vi.waitFor(() => {
      expect(root.textContent).toBe('data:Ada,Grace')
    })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0]?.[0]).toBe('/api/items')
    expect(calls).toHaveLength(1)
    expect(calls[0]).toBeInstanceOf(AbortSignal)
  })

  it('does not retry a 4xx response and preserves the ApiError', async () => {
    const calls: AbortSignal[] = []
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockImplementation(() =>
        Promise.resolve(jsonResponse({ message: 'The payload is invalid.' }, 422)),
      )
    const { root } = mountWithQuery(createItemsQuery(fetchMock, calls))

    await vi.waitFor(() => {
      expect(root.textContent).toBe('error:http:422')
    })

    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('retries a transient 5xx response once', async () => {
    const calls: AbortSignal[] = []
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockImplementation(() =>
        Promise.resolve(jsonResponse({ message: 'Service unavailable.' }, 503)),
      )
    const { root } = mountWithQuery(createItemsQuery(fetchMock, calls))

    await vi.waitFor(() => {
      expect(root.textContent).toBe('error:http:503')
    })

    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('deduplicates components that request the same query', async () => {
    const calls: AbortSignal[] = []
    const fetchMock = vi.fn<typeof fetch>().mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          setTimeout(() => resolve(jsonResponse([{ id: 1, name: 'Ada' }])), 0)
        }),
    )
    const First = createItemsQuery(fetchMock, calls)
    const Second = createItemsQuery(fetchMock, calls)
    const Root = defineComponent({
      setup() {
        return () => h('div', [h(First), h(Second)])
      },
    })

    const { root } = mountWithQuery(Root)

    await vi.waitFor(() => {
      expect(root.textContent).toContain('data:Ada')
    })

    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(calls).toHaveLength(1)
  })

  it('aborts the in-flight request when the component unmounts', async () => {
    let receivedSignal: AbortSignal | undefined
    const fetchMock = vi.fn<typeof fetch>().mockImplementation((_input, init) => {
      receivedSignal = init?.signal ?? undefined

      return new Promise<Response>((_resolve, reject) => {
        receivedSignal?.addEventListener(
          'abort',
          () => reject(new DOMException('Aborted', 'AbortError')),
          { once: true },
        )
      })
    })
    const calls: AbortSignal[] = []
    const { app, root } = mountWithQuery(createItemsQuery(fetchMock, calls))

    await vi.waitFor(() => {
      expect(receivedSignal).toBeInstanceOf(AbortSignal)
    })
    expect(root.textContent).toBe('loading')

    const index = mountedApps.indexOf(app)

    if (index >= 0) {
      mountedApps.splice(index, 1)
    }

    app.unmount()
    await flushPromises()

    expect(receivedSignal?.aborted).toBe(true)
  })
})
