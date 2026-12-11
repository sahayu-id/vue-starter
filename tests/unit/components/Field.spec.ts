import { mount } from '@vue/test-utils'
import { h } from 'vue'
import { describe, expect, it } from 'vitest'

import Field from '@/shared/components/ui/Field.vue'
import Input from '@/shared/components/ui/Input.vue'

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
    expect(input.attributes('aria-describedby')).toContain('description')
    expect(input.attributes('aria-invalid')).toBeUndefined()
    expect(input.attributes('required')).toBeDefined()
  })

  it('announces validation errors and marks the control invalid', () => {
    const wrapper = mount(Field, {
      props: {
        label: 'Email address',
        description: 'We never share your email.',
        error: 'Enter a valid email address.',
      },
      slots: {
        default: ({
          id,
          describedBy,
          invalid,
        }: {
          id: string
          describedBy?: string
          invalid: boolean
        }) =>
          h(Input, {
            id,
            'aria-describedby': describedBy,
            invalid,
          }),
      },
    })

    const input = wrapper.get('input')

    expect(wrapper.get('[role="alert"]').text()).toBe('Enter a valid email address.')
    expect(input.attributes('aria-invalid')).toBe('true')
    expect(input.attributes('aria-describedby')).toContain('error')
  })
})
