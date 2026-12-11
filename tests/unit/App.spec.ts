import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createMemoryHistory } from 'vue-router'
import { describe, expect, it } from 'vitest'

import App from '@/App.vue'
import { createAppRouter } from '@/app/router'

async function mountApplication(path = '/') {
  const router = createAppRouter(createMemoryHistory())

  await router.push(path)
  await router.isReady()

  const wrapper = mount(App, {
    global: {
      plugins: [createPinia(), router],
    },
  })

  await flushPromises()

  return { router, wrapper }
}

describe('App', () => {
  it('renders the home page', async () => {
    const { wrapper } = await mountApplication()

    expect(wrapper.get('h1').text()).toBe('Semantic foundations, accessible primitives.')
    expect(wrapper.text()).toContain('Quality & Integration')
  })

  it('renders the not-found page for unknown routes', async () => {
    const { wrapper } = await mountApplication('/missing-page')

    expect(wrapper.get('h1').text()).toBe('Page not found')
    expect(wrapper.text()).toContain('404')
  })

  it('navigates from home to the not-found page', async () => {
    const { router, wrapper } = await mountApplication()

    await router.push('/still-missing')
    await flushPromises()

    expect(wrapper.get('h1').text()).toBe('Page not found')
  })
})
