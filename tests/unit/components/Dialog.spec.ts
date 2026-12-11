import { flushPromises, mount } from '@vue/test-utils'
import { h, nextTick } from 'vue'
import { afterEach, describe, expect, it } from 'vitest'

import Dialog from '@/shared/components/ui/Dialog.vue'

function mountDialog() {
  return mount(Dialog, {
    props: {
      title: 'Example dialog',
      description: 'A short description.',
    },
    slots: {
      trigger: () => h('button', { type: 'button' }, 'Open dialog'),
      default: () => h('p', 'Dialog body'),
      footer: () => h('button', { type: 'button' }, 'Confirm'),
    },
    attachTo: document.body,
  })
}

afterEach(() => {
  document.body.innerHTML = ''
})

describe('Dialog', () => {
  it('opens from its trigger and closes with Escape', async () => {
    const wrapper = mountDialog()

    await wrapper.get('button').trigger('click')
    await flushPromises()

    const dialog = document.body.querySelector<HTMLElement>('[role="dialog"]')
    expect(dialog).not.toBeNull()
    expect(dialog?.textContent).toContain('Example dialog')
    expect(dialog?.textContent).toContain('Dialog body')

    dialog?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    await nextTick()
    await flushPromises()

    expect(document.body.querySelector('[role="dialog"]')).toBeNull()
    wrapper.unmount()
  })

  it('closes with the close button', async () => {
    const wrapper = mountDialog()

    await wrapper.get('button').trigger('click')
    await flushPromises()

    const closeButton = document.body.querySelector<HTMLElement>('[aria-label="Close"]')
    expect(closeButton).not.toBeNull()

    closeButton?.click()
    await nextTick()
    await flushPromises()

    expect(document.body.querySelector('[role="dialog"]')).toBeNull()
    wrapper.unmount()
  })
})
