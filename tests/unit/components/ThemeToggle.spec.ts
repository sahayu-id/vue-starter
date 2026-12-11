import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import ThemeToggle from '@/shared/components/ui/ThemeToggle.vue'
import { THEME_STORAGE_KEY, useThemeStore } from '@/stores/theme'

function stubMatchMedia() {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({
      matches: false,
      media: '(prefers-color-scheme: dark)',
      onchange: null,
      addEventListener: vi.fn<() => void>(),
      removeEventListener: vi.fn<() => void>(),
      addListener: vi.fn<() => void>(),
      removeListener: vi.fn<() => void>(),
      dispatchEvent: vi.fn<() => void>(),
    })),
  )
}

let wrapper: VueWrapper | undefined

beforeEach(() => {
  localStorage.clear()
  stubMatchMedia()
  setActivePinia(createPinia())
})

afterEach(() => {
  wrapper?.unmount()
  wrapper = undefined
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
})

describe('ThemeToggle', () => {
  it('selects and persists a theme from the dropdown', async () => {
    const pinia = createPinia()
    setActivePinia(pinia)

    wrapper = mount(ThemeToggle, {
      global: { plugins: [pinia] },
      attachTo: document.body,
    })

    await wrapper.get('button').trigger('click')
    await flushPromises()

    const items = Array.from(document.body.querySelectorAll<HTMLElement>('[role="menuitemradio"]'))

    expect(items).toHaveLength(3)
    expect(items.map((item) => item.textContent?.trim())).toEqual(['Light', 'Dark', 'System'])

    items[1]?.click()
    await nextTick()
    await flushPromises()

    const theme = useThemeStore(pinia)
    expect(theme.mode).toBe('dark')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })
})
