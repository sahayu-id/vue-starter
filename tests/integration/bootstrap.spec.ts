import { flushPromises } from '@vue/test-utils'
import { createMemoryHistory } from 'vue-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { App } from 'vue'

import { createApplication } from '@/app/bootstrap'
import { createAppRouter } from '@/app/router'
import { THEME_STORAGE_KEY } from '@/stores/theme'

let app: App | undefined

afterEach(() => {
  app?.unmount()
  app = undefined
  document.body.replaceChildren()
  document.documentElement.classList.remove('dark')
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.style.colorScheme = ''
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('application integration', () => {
  it('boots the shell with persisted theme state and a working router', async () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark')

    const router = createAppRouter(createMemoryHistory())
    await router.push('/')
    await router.isReady()

    const context = createApplication(router)
    app = context.app

    const root = document.createElement('div')
    document.body.appendChild(root)
    app.mount(root)
    await flushPromises()

    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(root.querySelector('h1')?.textContent).toContain(
      'Semantic foundations, accessible primitives.',
    )

    await router.push('/missing-page')
    await flushPromises()

    expect(root.querySelector('h1')?.textContent).toBe('Page not found')
    expect(document.title).toBe('Page not found | Vue Starter')
  })

  it('reports Vue errors through the shared error boundary', async () => {
    const router = createAppRouter(createMemoryHistory())
    await router.push('/')
    await router.isReady()

    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const context = createApplication(router)
    app = context.app

    const failure = new Error('integration failure')
    context.app.config.errorHandler?.(failure, null, 'integration-test')

    expect(errorSpy).toHaveBeenCalledWith('[vue-starter] vue:integration-test', failure)
  })

  it('does not mount optional modules by default', async () => {
    const router = createAppRouter(createMemoryHistory())
    await router.push('/')
    await router.isReady()

    const context = createApplication(router)
    app = context.app

    const root = document.createElement('div')
    document.body.appendChild(root)
    app.mount(root)
    await flushPromises()

    expect(document.querySelector('[data-sonner-toaster]')).toBeNull()
    expect(document.querySelector('[data-sonner-toast]')).toBeNull()
  })
})
