import { createMemoryHistory } from 'vue-router'
import { describe, expect, it } from 'vitest'

import { createAppRouter } from '@/app/router'

describe('app router', () => {
  it('resolves named routes with titles', () => {
    const router = createAppRouter(createMemoryHistory())

    expect(router.resolve('/').name).toBe('home')
    expect(router.resolve('/').meta.title).toBe('Home')
    expect(router.resolve('/missing').name).toBe('not-found')
    expect(router.resolve('/missing').meta.title).toBe('Page not found')
  })

  it('lazy-loads route-level components', () => {
    const router = createAppRouter(createMemoryHistory())
    const home = router.getRoutes().find((route) => route.name === 'home')
    const notFound = router.getRoutes().find((route) => route.name === 'not-found')

    expect(typeof home?.components?.default).toBe('function')
    expect(typeof notFound?.components?.default).toBe('function')
  })

  it('updates the document title from route metadata', async () => {
    const router = createAppRouter(createMemoryHistory())

    await router.push('/missing')
    await router.isReady()

    expect(document.title).toBe('Page not found | Vue Starter')
  })
})
