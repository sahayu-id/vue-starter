import { afterEach, describe, expect, it, vi } from 'vitest'
import { toast } from 'vue-sonner'

import { notify } from '@/modules/notifications'

afterEach(() => {
  vi.restoreAllMocks()
  toast.dismiss()
})

describe('notify', () => {
  it('delegates typed toasts to Vue Sonner', () => {
    const success = vi.spyOn(toast, 'success').mockReturnValue('toast-1')
    const error = vi.spyOn(toast, 'error').mockReturnValue('toast-2')

    expect(notify.success('Saved', { description: 'Profile updated' })).toBe('toast-1')
    expect(success).toHaveBeenCalledWith('Saved', { description: 'Profile updated' })

    expect(notify.error('Failed')).toBe('toast-2')
    expect(error).toHaveBeenCalledWith('Failed', undefined)
  })

  it('delegates promise toasts and dismissal', async () => {
    const unwrap = vi.fn<() => Promise<number>>(() => Promise.resolve(1))
    const promiseToast = vi
      .spyOn(toast, 'promise')
      .mockReturnValue({ unwrap } as unknown as ReturnType<typeof toast.promise>)
    const dismiss = vi.spyOn(toast, 'dismiss').mockReturnValue(undefined)

    const messages = { loading: 'Saving', success: 'Saved', error: 'Failed' }
    const result = notify.promise(Promise.resolve(1), messages)

    expect(promiseToast).toHaveBeenCalledWith(expect.any(Promise), messages)

    if (!result) {
      throw new Error('Expected notify.promise to return a toast controller')
    }

    await expect(result.unwrap()).resolves.toBe(1)

    notify.dismiss('toast-1')
    expect(dismiss).toHaveBeenCalledWith('toast-1')
  })
})
