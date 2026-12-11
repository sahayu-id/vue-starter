import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import Checkbox from '@/shared/components/ui/Checkbox.vue'
import Switch from '@/shared/components/ui/Switch.vue'

describe('Switch', () => {
  it('toggles with pointer and keyboard input', async () => {
    const wrapper = mount(Switch, {
      props: { label: 'Notifications' },
    })
    const control = wrapper.get('[role="switch"]')

    // Rendered as a native button, so browsers also activate it with Space.
    expect(control.element.tagName).toBe('BUTTON')
    expect(control.attributes('aria-checked')).toBe('false')

    await control.trigger('click')
    expect(control.attributes('aria-checked')).toBe('true')

    await control.trigger('keydown', { key: ' ' })
    expect(control.attributes('aria-checked')).toBe('false')

    expect(wrapper.text()).toContain('Notifications')
  })

  it('does not toggle while disabled', async () => {
    const wrapper = mount(Switch, {
      props: { label: 'Notifications', disabled: true },
    })
    const control = wrapper.get('[role="switch"]')

    await control.trigger('click')

    expect(control.attributes('aria-checked')).toBe('false')
    expect(control.attributes('data-disabled')).toBeDefined()
  })
})

describe('Checkbox', () => {
  it('toggles with pointer and keyboard input', async () => {
    const wrapper = mount(Checkbox, {
      props: { label: 'Accept terms' },
    })
    const control = wrapper.get('[role="checkbox"]')

    // Rendered as a native button, so browsers also activate it with Space.
    expect(control.element.tagName).toBe('BUTTON')
    expect(control.attributes('aria-checked')).toBe('false')

    await control.trigger('click')
    expect(control.attributes('aria-checked')).toBe('true')

    await control.trigger('keydown', { key: ' ' })
    expect(control.attributes('aria-checked')).toBe('false')

    expect(wrapper.text()).toContain('Accept terms')
  })

  it('does not toggle while disabled', async () => {
    const wrapper = mount(Checkbox, {
      props: { label: 'Accept terms', disabled: true },
    })
    const control = wrapper.get('[role="checkbox"]')

    await control.trigger('click')

    expect(control.attributes('aria-checked')).toBe('false')
    expect(control.attributes('data-disabled')).toBeDefined()
  })
})
