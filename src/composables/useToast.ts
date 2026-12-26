// Short notices ("Saved.", "Deleted."), shown by the Toaster in the app's frame (vue-sonner, as
// shadcn-vue's Sonner draws it): `useToast().add({ title, description, color, icon })` returns the
// toast's id. They close by themselves after `duration` milliseconds (5 seconds; 0 keeps one until
// it's closed), and have a close button. `color` is a status (success, warning, error and info have
// their icons); `accent` is any CSS color instead, for the icon and the edge. `onClick` makes it
// clickable; `onClose` is called however it closes. 0.x's `position` is gone: the Toaster has one.
import { h, markRaw, ref, type Component } from 'vue'
import { toast as sonner } from 'vue-sonner'
import Icon from '../components/gears/Icon.vue'
import type { IconRef, StatusColor } from '../types'

export interface Toast {
  id: number
  title: string
  description?: string
  color?: StatusColor
  /** A CSS color (#d63939, rgb(…), var(--chart-2)) for the icon and the edge, instead of `color`. */
  accent?: string
  icon?: IconRef
  duration?: number
  onClick?: () => void
  onClose?: () => void
}

const toasts = ref<Toast[]>([])
let nextId = 1

// The toasts that can be clicked, by id, for the Toaster.
export const toastClicks = new Map<string, () => void>()

function closed(id: number) {
  const toast = toasts.value.find(t => t.id === id)
  if (!toast) return
  toasts.value = toasts.value.filter(t => t.id !== id)
  toastClicks.delete(`gears-toast-${id}`)
  toast.onClose?.()
}

const iconOf = (icon: IconRef): Component => typeof icon === 'string' ? markRaw({ render: () => h(Icon, { name: icon }) }) : markRaw(icon)

function add(toast: Omit<Toast, 'id'>) {
  const id = nextId++
  toasts.value = [...toasts.value, { ...toast, id }]
  if (toast.onClick) toastClicks.set(`gears-toast-${id}`, toast.onClick)
  const show = toast.color && ['success', 'warning', 'error', 'info'].includes(toast.color) && !toast.accent
    ? sonner[toast.color as 'success' | 'warning' | 'error' | 'info'] : sonner
  show(toast.title, {
    id,
    testId: `gears-toast-${id}`,
    description: toast.description,
    icon: toast.icon ? iconOf(toast.icon) : undefined,
    duration: toast.duration === 0 ? Infinity : toast.duration ?? 5000,
    class: [toast.onClick && 'cursor-pointer', toast.accent && 'gears-toast-accent', toast.color && `gears-toast-${toast.color}`].filter(Boolean).join(' '),
    style: toast.accent ? { '--toast-accent': toast.accent } : undefined,
    onDismiss: () => closed(id),
    onAutoClose: () => closed(id)
  })
  return id
}

/** Closes a toast. */
function remove(id: number) {
  sonner.dismiss(id)
  closed(id)
}

/** Closes every toast. */
function clear() {
  for (const t of [...toasts.value]) remove(t.id)
}

export function useToast() {
  return { toasts, add, remove, clear }
}
