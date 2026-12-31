import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { describe, expect, it } from 'vitest'

import { Field, Input } from '@/shared/components/ui'

describe('Field', () => {
  it('connects the label and description to the control', () => {
    const wrapper = mount(Field, {
      props: {
        label: 'Email address',
        description: 'We never share your email.',
        required: true,
      },
      slots: {
        default: ({
          id,
          describedBy,
          invalid,
          required,
        }: {
          id: string
          describedBy?: string
          invalid: boolean
          required: boolean
        }) =>
          h(Input, {
            id,
            'aria-describedby': describedBy,
            invalid,
            required,
          }),
      },
    })

    const input = wrapper.get('input')
    const label = wrapper.get('label')

    expect(label.attributes('for')).toBe(input.attributes('id'))
    expect(label.text()).toContain('Email address')
    const description = wrapper.get('p')
    expect(input.attributes('aria-describedby')).toBe(description.attributes('id'))
    expect(description.text()).toBe('We never share your email.')
    expect(input.attributes('aria-invalid')).toBeUndefined()
    expect(input.attributes('required')).toBeDefined()
  })

  it('describes the control with only the rendered message as validation changes', async () => {
    const wrapper = mount(Field, {
      props: { label: 'Email address', id: 'email' },
      slots: {
        default: ({
          id,
          describedBy,
          invalid,
        }: {
          id: string
          describedBy?: string
          invalid: boolean
        }) => h(Input, { id, 'aria-describedby': describedBy, invalid }),
      },
    })
    const input = wrapper.get('input')

    expect(wrapper.get('label').attributes('for')).toBe('email')
    expect(input.attributes('id')).toBe('email')
    expect(input.attributes('aria-describedby')).toBeUndefined()
    expect(input.attributes('aria-invalid')).toBeUndefined()

    await wrapper.setProps({ error: 'Enter a valid email address.' })
    expect(wrapper.get('#email-error[role="alert"]').text()).toBe('Enter a valid email address.')
    expect(input.attributes('aria-describedby')).toBe('email-error')
    expect(input.attributes('aria-invalid')).toBe('true')

    await wrapper.setProps({ description: 'We never share your email.' })
    expect(wrapper.find('#email-description').exists()).toBe(false)
    expect(input.attributes('aria-describedby')).toBe('email-error')
    expect(input.attributes('aria-invalid')).toBe('true')

    await wrapper.setProps({ error: undefined })
    expect(wrapper.find('#email-error').exists()).toBe(false)
    expect(wrapper.get('#email-description').text()).toBe('We never share your email.')
    expect(input.attributes('aria-describedby')).toBe('email-description')
    expect(input.attributes('aria-invalid')).toBeUndefined()
    expect(wrapper.get('label').attributes('for')).toBe(input.attributes('id'))
  })
})
