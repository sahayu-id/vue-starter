import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import Button from '@/shared/components/ui/Button.vue'
import { buttonVariants } from '@/shared/components/ui/button'

describe('Button', () => {
  it('renders a native button and forwards clicks', async () => {
    const wrapper = mount(Button, {
      slots: { default: 'Save changes' },
    })

    expect(wrapper.element.tagName).toBe('BUTTON')
    expect(wrapper.text()).toBe('Save changes')

    await wrapper.trigger('click')

    expect(wrapper.emitted('click')).toHaveLength(1)
  })

  it('disables the button and exposes aria-busy while loading', () => {
    const wrapper = mount(Button, {
      props: { loading: true },
      slots: { default: 'Saving' },
    })

    expect(wrapper.attributes('disabled')).toBeDefined()
    expect(wrapper.attributes('aria-busy')).toBe('true')
    expect(wrapper.find('svg').exists()).toBe(true)
  })

  it('uses semantic token classes for variants', () => {
    expect(buttonVariants({ variant: 'primary' })).toContain('bg-primary')
    expect(buttonVariants({ variant: 'destructive' })).toContain('bg-destructive')
    expect(buttonVariants({ variant: 'outline' })).toContain('border-border')
  })
})
