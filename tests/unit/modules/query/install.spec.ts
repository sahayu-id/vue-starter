import { useQuery, useQueryClient } from '@tanstack/vue-query'
import { flushPromises } from '@vue/test-utils'
import { createApp, defineComponent, h, type App } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'

import { createAppQueryClient, installQuery } from '@/modules/query'

const mountedApps: App[] = []

function mountWithQuery(component: ReturnType<typeof defineComponent>): HTMLElement {
  const app = createApp(component)
  const root = document.createElement('div')

  document.body.appendChild(root)
  installQuery(app, { client: createAppQueryClient() })
  app.mount(root)
  mountedApps.push(app)

  return root
}

afterEach(() => {
  for (const app of mountedApps.splice(0)) {
    app.unmount()
  }

  document.body.replaceChildren()
})

describe('installQuery', () => {
  it('provides a working query client to descendant components', async () => {
    let providedClient: unknown
    let receivedSignal: AbortSignal | undefined

    const TestComponent = defineComponent({
      setup() {
        const queryClient = useQueryClient()
        const query = useQuery({
          queryKey: ['greeting'],
          queryFn: ({ signal }) => {
            providedClient = queryClient
            receivedSignal = signal
            return Promise.resolve('hello')
          },
        })

        return () =>
          h('div', [
            query.isPending.value ? 'loading' : '',
            query.isError.value ? `error:${query.error.value?.message}` : '',
            query.data.value ?? '',
          ])
      },
    })

    const root = mountWithQuery(TestComponent)

    await flushPromises()

    expect(root.textContent).toContain('hello')
    expect(providedClient).toBeInstanceOf(Object)
    expect(receivedSignal).toBeInstanceOf(AbortSignal)
  })
})
