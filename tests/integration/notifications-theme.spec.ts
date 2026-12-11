import { createPinia } from 'pinia'
import { createApp, h, nextTick } from 'vue'
import { toast } from 'vue-sonner'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { AppToaster, notify } from '@/modules/notifications'
import { useThemeStore } from '@/stores/theme'

afterEach(() => {
  toast.dismiss()
  document.body.replaceChildren()
  document.documentElement.classList.remove('dark')
  document.documentElement.removeAttribute('data-theme')
  document.documentElement.style.colorScheme = ''
  localStorage.clear()
})

describe('notifications and theme integration', () => {
  it('keeps Sonner in sync with the application theme without reading the store', async () => {
    const app = createApp({ render: () => h(AppToaster) })
    const pinia = createPinia()

    app.use(pinia)

    const theme = useThemeStore(pinia)
    theme.setMode('dark')
    await nextTick()

    const root = document.createElement('div')
    document.body.appendChild(root)
    app.mount(root)

    const toaster = document.querySelector('[data-sonner-toaster]')

    expect(toaster?.getAttribute('data-sonner-theme')).toBe('dark')
    expect(toaster?.getAttribute('style')).toContain('--normal-bg: var(--popover)')

    notify.success('Saved successfully', { duration: Infinity })
    await nextTick()
    await nextTick()

    expect(document.querySelector('[data-sonner-toast]')?.textContent).toContain(
      'Saved successfully',
    )

    theme.setMode('light')

    await vi.waitFor(() => {
      expect(toaster?.getAttribute('data-sonner-theme')).toBe('light')
    })

    app.unmount()
  })
})
