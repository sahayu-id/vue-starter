import { createPinia, setActivePinia } from 'pinia'
import { nextTick } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { THEME_STORAGE_KEY, useThemeStore } from '@/stores/theme'

interface MatchMediaController {
  setMatches: (matches: boolean) => void
}

function installMatchMedia(initialMatches: boolean): MatchMediaController {
  let matches = initialMatches
  const listeners = new Set<(event: MediaQueryListEvent) => void>()

  const mediaQuery = {
    get matches() {
      return matches
    },
    media: '(prefers-color-scheme: dark)',
    onchange: null,
    addEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => {
      listeners.add(listener)
    },
    removeEventListener: (_type: string, listener: (event: MediaQueryListEvent) => void) => {
      listeners.delete(listener)
    },
    addListener: vi.fn<() => void>(),
    removeListener: vi.fn<() => void>(),
    dispatchEvent: vi.fn<() => void>(),
  } as unknown as MediaQueryList

  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => mediaQuery),
  )

  return {
    setMatches(next) {
      matches = next
      const event = { matches: next } as MediaQueryListEvent
      listeners.forEach((listener) => listener(event))
    },
  }
}

beforeEach(() => {
  localStorage.clear()
  document.documentElement.classList.remove('dark')
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.style.colorScheme = ''
  setActivePinia(createPinia())
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('theme store', () => {
  it('defaults to system and applies the light system preference', () => {
    installMatchMedia(false)

    const theme = useThemeStore()

    expect(theme.mode).toBe('system')
    expect(theme.resolvedTheme).toBe('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(document.documentElement.dataset.theme).toBe('light')
  })

  it('applies the dark system preference', () => {
    installMatchMedia(true)

    const theme = useThemeStore()

    expect(theme.mode).toBe('system')
    expect(theme.resolvedTheme).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('persists explicit mode changes and updates the document', async () => {
    installMatchMedia(false)

    const theme = useThemeStore()
    theme.setMode('dark')

    expect(theme.mode).toBe('dark')
    expect(theme.resolvedTheme).toBe('dark')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')

    await nextTick()
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(document.documentElement.style.colorScheme).toBe('dark')

    theme.setMode('light')

    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')

    await nextTick()
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('restores an explicit preference from storage', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark')
    installMatchMedia(false)

    const theme = useThemeStore()

    expect(theme.mode).toBe('dark')
    expect(theme.resolvedTheme).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
  })

  it('ignores invalid stored values', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'sepia')
    installMatchMedia(false)

    const theme = useThemeStore()

    expect(theme.mode).toBe('system')
    expect(theme.resolvedTheme).toBe('light')
  })

  it('follows system changes only while mode is system', async () => {
    const media = installMatchMedia(false)

    const theme = useThemeStore()
    theme.initialize()

    media.setMatches(true)
    await nextTick()

    expect(theme.systemTheme).toBe('dark')
    expect(theme.resolvedTheme).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)

    theme.setMode('light')
    await nextTick()

    media.setMatches(false)
    await nextTick()

    expect(theme.resolvedTheme).toBe('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)

    theme.dispose()
  })
})
