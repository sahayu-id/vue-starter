import { toast, type ExternalToast } from 'vue-sonner'

export type NotifyMessage = Parameters<typeof toast.success>[0]
export type NotifyOptions = ExternalToast

/**
 * Thin facade over Vue Sonner. Call sites depend on this module instead of the
 * toast library, which keeps the notification surface small and replaceable.
 *
 * Toasts are rendered only when `<AppToaster />` is mounted somewhere in the
 * active tree. Nothing is mounted or registered globally by default.
 */
export const notify = {
  show(message: NotifyMessage, options?: NotifyOptions) {
    return toast(message, options)
  },

  success(message: NotifyMessage, options?: NotifyOptions) {
    return toast.success(message, options)
  },

  error(message: NotifyMessage, options?: NotifyOptions) {
    return toast.error(message, options)
  },

  info(message: NotifyMessage, options?: NotifyOptions) {
    return toast.info(message, options)
  },

  warning(message: NotifyMessage, options?: NotifyOptions) {
    return toast.warning(message, options)
  },

  message(message: NotifyMessage, options?: NotifyOptions) {
    return toast.message(message, options)
  },

  loading(message: NotifyMessage, options?: NotifyOptions) {
    return toast.loading(message, options)
  },

  promise<T>(
    promise: Promise<T> | (() => Promise<T>),
    messages?: Parameters<typeof toast.promise<T>>[1],
  ) {
    return toast.promise(promise, messages)
  },

  dismiss(id?: number | string) {
    return toast.dismiss(id)
  },
}
