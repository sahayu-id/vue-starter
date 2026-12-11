import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'

import { appConfig } from '@/core/config'
import { useAppStore } from '@/stores/app'

describe('app store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
  })

  it('exposes the configured application name', () => {
    const store = useAppStore()

    expect(store.appName).toBe(appConfig.appName)
  })
})
