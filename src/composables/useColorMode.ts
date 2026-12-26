// The color theme: light, dark or the system's. Sets the `dark` or `light` class on <html> (the
// theme's tokens and the `dark:` variant follow it) and remembers the choice in localStorage, under
// the key Gears UI 0.x used, so a saved choice carries over (the browser may refuse; best effort).
import { computed, ref, watchEffect } from 'vue'

export type ColorMode = 'light' | 'dark' | 'system'

const storageKey = 'gears-color-mode'
const media = typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)') : null

function stored(): ColorMode {
  try {
    const value = localStorage.getItem(storageKey)
    if (value === 'light' || value === 'dark' || value === 'system') return value
  } catch { /* storage blocked */ }
  return 'system'
}

const preference = ref<ColorMode>(stored())
const systemDark = ref(media?.matches ?? false)
media?.addEventListener('change', e => { systemDark.value = e.matches })

const resolved = computed<'light' | 'dark'>(() =>
  preference.value === 'system' ? (systemDark.value ? 'dark' : 'light') : preference.value)

let applied = false

export function useColorMode() {
  if (!applied && typeof document !== 'undefined') {
    applied = true
    watchEffect(() => {
      const html = document.documentElement
      html.classList.toggle('dark', resolved.value === 'dark')
      html.classList.toggle('light', resolved.value === 'light')
      html.style.colorScheme = resolved.value
      try { localStorage.setItem(storageKey, preference.value) } catch { /* storage blocked */ }
    })
  }
  return {
    preference,
    resolved,
    isDark: computed(() => resolved.value === 'dark'),
    toggle: () => { preference.value = resolved.value === 'dark' ? 'light' : 'dark' }
  }
}
