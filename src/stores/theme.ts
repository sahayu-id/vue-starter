import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'

export type ThemeMode = 'light' | 'dark' | 'system'
export type ResolvedTheme = 'light' | 'dark'

export const THEME_STORAGE_KEY = 'vue-starter-theme'
export const SYSTEM_THEME_QUERY = '(prefers-color-scheme: dark)'

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === 'light' || value === 'dark' || value === 'system'
}

function readStoredMode(): ThemeMode {
  if (typeof localStorage === 'undefined') {
    return 'system'
  }

  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    return isThemeMode(stored) ? stored : 'system'
  } catch {
    return 'system'
  }
}

function readSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'light'
  }

  return window.matchMedia(SYSTEM_THEME_QUERY).matches ? 'dark' : 'light'
}

function persistMode(mode: ThemeMode): void {
  if (typeof localStorage === 'undefined') {
    return
  }

  try {
    localStorage.setItem(THEME_STORAGE_KEY, mode)
  } catch {
    // Storage may be unavailable in private or restricted contexts.
  }
}

function applyTheme(theme: ResolvedTheme): void {
  if (typeof document === 'undefined') {
    return
  }

  const root = document.documentElement
  root.classList.toggle('dark', theme === 'dark')
  root.dataset.theme = theme
  root.style.colorScheme = theme
}

export const useThemeStore = defineStore('theme', () => {
  const mode = ref<ThemeMode>(readStoredMode())
  const systemTheme = ref<ResolvedTheme>(readSystemTheme())
  const resolvedTheme = computed<ResolvedTheme>(() =>
    mode.value === 'system' ? systemTheme.value : mode.value,
  )

  let mediaQuery: MediaQueryList | undefined
  let mediaListener: ((event: MediaQueryListEvent) => void) | undefined

  watch(resolvedTheme, (theme) => applyTheme(theme), { immediate: true })

  function setMode(next: ThemeMode): void {
    mode.value = next
    persistMode(next)
  }

  function initialize(): void {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return
    }

    if (mediaQuery) {
      return
    }

    mediaQuery = window.matchMedia(SYSTEM_THEME_QUERY)
    systemTheme.value = mediaQuery.matches ? 'dark' : 'light'

    mediaListener = (event) => {
      systemTheme.value = event.matches ? 'dark' : 'light'
    }

    mediaQuery.addEventListener('change', mediaListener)
  }

  function dispose(): void {
    if (mediaQuery && mediaListener) {
      mediaQuery.removeEventListener('change', mediaListener)
    }

    mediaQuery = undefined
    mediaListener = undefined
  }

  return {
    mode,
    systemTheme,
    resolvedTheme,
    setMode,
    initialize,
    dispose,
  }
})
