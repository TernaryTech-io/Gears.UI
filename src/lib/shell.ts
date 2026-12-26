// What AppShell and AppLayout share with the pages inside them: a `fill` Page asks its frame to
// take the screen's height exactly, so the page's own panels scroll instead of the window. A frame
// inside another (an app's layout previewed in the Studio) knows it is, and leaves Ctrl+B to the
// outer one; and one in a ScaledFrame is told so, to size itself by the frame, not the window.
import { computed, inject, onBeforeUnmount, provide, ref, watch, type InjectionKey, type Ref } from 'vue'

interface ShellContext { fillers: Ref<number>; pads: boolean }

const key: InjectionKey<ShellContext> = Symbol('gears-shell')

/** For a frame: whether a page inside wants the height fixed, and whether it's inside another frame. */
export function provideShell(options: { pads?: boolean } = {}) {
  const outer = inject(key, undefined)
  const fillers = ref(0)
  provide(key, { fillers, pads: options.pads ?? false })
  return { fill: computed(() => fillers.value > 0), nested: !!outer, contained: inject(containedKey, false) }
}

const containedKey: InjectionKey<boolean> = Symbol('gears-contained')

/** Whether it's in a ScaledFrame. */
export function useContained() {
  return inject(containedKey, false)
}

/** For a ScaledFrame: the frames inside it size themselves by it. */
export function provideContained() {
  provide(containedKey, true)
}

/** For a page: whether its frame already pads and caps its content (AppLayout does; AppShell leaves it to the page). */
export function useShellPads() {
  return inject(key, undefined)?.pads ?? false
}

/** For a page: ask the frame to fix its height while `wanted` is true. */
export function useShellFill(wanted: () => boolean) {
  const shell = inject(key, undefined)
  if (!shell) return
  let asked = false
  const ask = (want: boolean) => {
    if (want === asked) return
    asked = want
    shell.fillers.value += want ? 1 : -1
  }
  watch(wanted, ask, { immediate: true })
  onBeforeUnmount(() => ask(false))
}
