<script setup lang="ts">
// Shows the toasts added with useToast() (or vue-sonner's toast()): shadcn-vue's Sonner, with close
// buttons, at one place for the app (`position`, the bottom right by default). Put one in the app's
// frame. Its light or dark follows the page's `dark` class, however the app sets it.
import { ref } from 'vue'
import { useMutationObserver } from '@vueuse/core'
import { Toaster as Sonner } from '../ui/sonner'
import { toastClicks } from '../../composables/useToast'

withDefaults(defineProps<{
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center'
}>(), { position: 'bottom-right' })

const html = typeof document !== 'undefined' ? document.documentElement : null
const dark = ref(html?.classList.contains('dark') ?? false)
useMutationObserver(html, () => { dark.value = html!.classList.contains('dark') }, { attributes: true, attributeFilter: ['class'] })

// A click on a toast that has onClick, but not on its close button.
function click(event: MouseEvent) {
  const target = event.target as HTMLElement
  if (target.closest('[data-close-button]')) return
  const id = target.closest('[data-testid^="gears-toast-"]')?.getAttribute('data-testid')
  if (id) toastClicks.get(id)?.()
}
</script>

<template>
  <div class="contents" @click="click">
    <Sonner :position="position" :theme="dark ? 'dark' : 'light'" close-button />
  </div>
</template>
