import { useQuery } from '@tanstack/vue-query'
import { flushPromises } from '@vue/test-utils'
import { createApp, defineComponent, h, type App, type Component } from 'vue'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { createAppQueryClient, installQuery } from '@/modules/query'

type ItemsQuery = (signal: AbortSignal) => Promise<string[]>

const mountedApps = new Set<App>()

afterEach(() => {
  for (const app of mountedApps) {
    app.unmount()
  }

  mountedApps.clear()
  document.body.replaceChildren()
})

function mountWithQuery(component: Component) {
  const app = createApp(component)
  installQuery(app, {
    client: createAppQueryClient({
      defaultOptions: {
        queries: { retryDelay: 0, gcTime: 0 },
      },
    }),
  })
  const root = document.createElement('div')
  document.body.appendChild(root)
  app.mount(root)
  mountedApps.add(app)

  return { app, root }
}

function createItemsQuery(queryFn: ItemsQuery, retry?: false) {
  return defineComponent({
    setup() {
      const query = useQuery({
        queryKey: ['items'],
        queryFn: ({ signal }) => queryFn(signal),
        ...(retry === false ? { retry } : {}),
      })

      return () =>
        h(
          'div',
          query.isPending.value
            ? 'loading'
            : query.error.value
              ? `error:${query.error.value.message}`
              : `data:${query.data.value?.join(',')}`,
        )
    },
  })
}

describe('Query integration', () => {
  it('loads data and supplies a cancellation signal', async () => {
    const queryFn = vi.fn<ItemsQuery>().mockResolvedValue(['Ada', 'Grace'])
    const { root } = mountWithQuery(createItemsQuery(queryFn))

    await vi.waitFor(() => {
      expect(root.textContent).toBe('data:Ada,Grace')
    })

    expect(queryFn).toHaveBeenCalledTimes(1)
    expect(queryFn).toHaveBeenCalledWith(expect.any(AbortSignal))
  })

  it('surfaces a failure without retrying when the query opts out', async () => {
    const queryFn = vi.fn<ItemsQuery>().mockRejectedValue(new Error('Invalid item'))
    const { root } = mountWithQuery(createItemsQuery(queryFn, false))

    await vi.waitFor(() => {
      expect(root.textContent).toBe('error:Invalid item')
    })

    expect(queryFn).toHaveBeenCalledTimes(1)
  })

  it('retries a failed query once by default', async () => {
    const queryFn = vi.fn<ItemsQuery>().mockRejectedValue(new Error('Fixture unavailable'))
    const { root } = mountWithQuery(createItemsQuery(queryFn))

    await vi.waitFor(() => {
      expect(root.textContent).toBe('error:Fixture unavailable')
    })

    expect(queryFn).toHaveBeenCalledTimes(2)
  })

  it('deduplicates components that request the same query', async () => {
    const queryFn = vi.fn<ItemsQuery>().mockResolvedValue(['Ada'])
    const Items = createItemsQuery(queryFn)
    const Root = defineComponent({
      setup() {
        return () => h('div', [h(Items), h(Items)])
      },
    })
    const { root } = mountWithQuery(Root)

    await vi.waitFor(() => {
      expect(root.textContent).toBe('data:Adadata:Ada')
    })

    expect(queryFn).toHaveBeenCalledTimes(1)
  })

  it('aborts the in-flight query when the component unmounts', async () => {
    const queryFn = vi.fn<ItemsQuery>(
      (signal) =>
        new Promise<string[]>((_resolve, reject) => {
          signal.addEventListener('abort', () => reject(signal.reason), { once: true })
        }),
    )
    const { app, root } = mountWithQuery(createItemsQuery(queryFn))

    await vi.waitFor(() => expect(queryFn).toHaveBeenCalledTimes(1))
    const signal = queryFn.mock.calls[0]?.[0]
    expect(root.textContent).toBe('loading')

    mountedApps.delete(app)
    app.unmount()
    await flushPromises()

    expect(signal?.aborted).toBe(true)
  })
})
