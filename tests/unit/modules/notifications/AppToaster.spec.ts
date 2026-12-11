import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { nextTick } from 'vue'
import { toast } from 'vue-sonner'

import { AppToaster, notify } from '@/modules/notifications'

afterEach(() => {
  toast.dismiss()
  document.body.replaceChildren()
})

describe('AppToaster', () => {
  it('renders notifications and applies semantic theme tokens', async () => {
    const wrapper = mount(AppToaster, { attachTo: document.body })

    notify.success('Saved successfully', { duration: Infinity })
    await nextTick()
    await nextTick()

    const toastElement = document.querySelector('[data-sonner-toast]')

    expect(toastElement).not.toBeNull()
    expect(toastElement?.textContent).toContain('Saved successfully')

    const toaster = document.querySelector('[data-sonner-toaster]')

    expect(toaster?.classList.contains('app-toaster')).toBe(true)
    expect(toaster?.getAttribute('data-sonner-theme')).toBe('light')
    expect(toaster?.getAttribute('style')).toContain('--normal-bg: var(--popover)')

    wrapper.unmount()
  })

  it('passes custom toast options through', async () => {
    const wrapper = mount(AppToaster, {
      props: {
        toastOptions: {
          classes: { title: 'custom-title' },
        },
        position: 'top-center',
      },
      attachTo: document.body,
    })

    await nextTick()

    const toaster = document.querySelector('[data-sonner-toaster]')

    expect(toaster?.getAttribute('data-x-position')).toBe('center')
    expect(toaster?.getAttribute('data-y-position')).toBe('top')

    notify.info('Heads up', { duration: Infinity })
    await nextTick()
    await nextTick()

    const title = document.querySelector('[data-sonner-toast] [data-title]')

    expect(title?.classList.contains('custom-title')).toBe(true)
    expect(title?.classList.contains('text-sm')).toBe(true)

    wrapper.unmount()
  })
})
