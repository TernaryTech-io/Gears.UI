<script setup lang="ts">
// Files shown one at a time (FileView) under a toolbar: the file's name and size, previous and
// next with a counter (and the arrow keys), Download, Share, any `actions`, and close (the button
// or Escape). v-model is the one shown: its index in `files`, null when closed. Over the whole
// window by default, with focus moved into it and back after; `inline` shows it in its box
// instead, always open, without close.
// Share shows for every file when `share` is true, or for those it says yes to when it's a
// function. It emits `share`, and opens the `panel` slot (v-model:panel) beside the file, inside
// the viewer, for the host's own sharing: Escape closes the panel first. Without the slot, the
// host does what it likes on `share`.
import { computed, nextTick, onBeforeUnmount, ref, useSlots, watch } from 'vue'
import { IconChevronLeft, IconChevronRight, IconDownload, IconShare, IconX } from '@tabler/icons-vue'
import { cn } from 'cn'
import { injectConfigProviderContext } from 'reka-ui'
import { Button } from '../ui/button'
import { Separator } from '../ui/separator'
import AnyIcon from './internal/AnyIcon.vue'
import FileView from './FileView.vue'
import { sizeText, viewerIcon, viewerKind } from '../../lib/viewers'
import type { ViewerFile } from '../../types'

// Put at the page's end, or in a ThemeScope's layer (Reka UI's teleportTo), so an app's theme reaches it.
const config = injectConfigProviderContext(null)
const teleportTo = computed(() => config?.teleportTo?.value ?? 'body')
const props = withDefaults(defineProps<{
  files: ViewerFile[]
  inline?: boolean
  share?: boolean | ((file: ViewerFile) => boolean)
  loop?: boolean
  // The inline viewer's height.
  height?: number | string
}>(), { loop: false, height: 640 })
const index = defineModel<number | null>({ default: null })
const panel = defineModel<boolean>('panel', { default: false })
const emit = defineEmits<{ share: [file: ViewerFile]; close: []; error: [file: ViewerFile, message: string] }>()
const slots = useSlots()

const at = computed(() => (props.inline ? Math.min(Math.max(index.value ?? 0, 0), props.files.length - 1) : index.value))
const open = computed(() => at.value != null && at.value >= 0 && at.value < props.files.length)
const file = computed(() => (open.value ? props.files[at.value!]! : null))
const many = computed(() => props.files.length > 1)
const canBack = computed(() => many.value && (props.loop || (at.value ?? 0) > 0))
const canOn = computed(() => many.value && (props.loop || (at.value ?? 0) < props.files.length - 1))
const downloadHref = computed(() => (!file.value || file.value.download === false ? null : file.value.download ?? file.value.src))
const cssHeight = computed(() => (typeof props.height === 'number' ? `${props.height}px` : props.height))
const canShare = computed(() => !!file.value && (typeof props.share === 'function' ? props.share(file.value) : !!props.share))
const panelShown = computed(() => panel.value && !!slots.panel)
function shareClicked() {
  if (!file.value) return
  emit('share', file.value)
  if (slots.panel) panel.value = !panel.value
}

function step(by: 1 | -1) {
  if (at.value == null || !many.value) return
  const next = at.value + by
  index.value = props.loop ? (next + props.files.length) % props.files.length : Math.min(Math.max(next, 0), props.files.length - 1)
}
function close() {
  if (props.inline) return
  index.value = null
  panel.value = false
  emit('close')
}

/** Keys that belong to what's in the file (a page number, a player), or to the panel, are left to them. */
function typing(target: EventTarget | null) {
  return target instanceof HTMLElement
    && (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT', 'VIDEO', 'AUDIO'].includes(target.tagName) || !!target.closest('[data-slot=file-viewer-panel]'))
}
function key(event: KeyboardEvent) {
  if (!open.value || event.altKey || event.ctrlKey || event.metaKey) return
  if (event.key === 'Escape' && panelShown.value) panel.value = false
  else if (event.key === 'Escape' && !props.inline) close()
  else if (event.key === 'ArrowRight' && !typing(event.target) && canOn.value) step(1)
  else if (event.key === 'ArrowLeft' && !typing(event.target) && canBack.value) step(-1)
  else return
  event.preventDefault()
}

const dialog = ref<HTMLElement>()
let before: Element | null = null
let overflow = ''
watch(() => open.value && !props.inline, async now => {
  if (now) {
    before = document.activeElement
    overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', key)
    await nextTick()
    dialog.value?.focus()
  } else {
    document.removeEventListener('keydown', key)
    document.body.style.overflow = overflow
    if (before instanceof HTMLElement) before.focus()
    before = null
  }
}, { immediate: true })
onBeforeUnmount(() => {
  document.removeEventListener('keydown', key)
  if (before) document.body.style.overflow = overflow
})
</script>

<template>
  <Teleport :to="teleportTo" :disabled="inline">
    <div v-if="open && file" ref="dialog" data-slot="file-viewer" :role="inline ? 'region' : 'dialog'" :aria-modal="inline ? undefined : 'true'"
      :aria-label="file.name" tabindex="-1" :style="inline ? { height: cssHeight } : undefined"
      :class="cn('flex flex-col bg-muted text-foreground outline-none', inline ? 'relative overflow-hidden rounded-xl border' : 'fixed inset-0 z-50 animate-in fade-in-0 duration-150')"
      @keydown="inline ? key($event) : undefined">
      <div class="flex flex-none items-center gap-3 border-b bg-background py-2 ps-4 pe-3">
        <AnyIcon :icon="viewerIcon(viewerKind(file))" class="size-5 flex-none text-muted-foreground" />
        <div class="min-w-0 flex-auto">
          <p class="truncate font-medium" :title="file.name">{{ file.name }}</p>
          <p v-if="file.size != null || many" class="flex gap-3 text-[0.8125rem] text-muted-foreground">
            <span v-if="file.size != null">{{ sizeText(file.size) }}</span>
            <span v-if="many" class="tabular-nums">{{ at! + 1 }} of {{ files.length }}</span>
          </p>
        </div>
        <div class="flex flex-none items-center gap-1">
          <template v-if="many">
            <Button variant="ghost" size="icon" :disabled="!canBack" aria-label="Previous file" title="Previous (←)" @click="step(-1)"><IconChevronLeft /></Button>
            <Button variant="ghost" size="icon" :disabled="!canOn" aria-label="Next file" title="Next (→)" @click="step(1)"><IconChevronRight /></Button>
            <Separator orientation="vertical" class="mx-1 data-[orientation=vertical]:h-6" />
          </template>
          <slot name="actions" :file="file" />
          <Button v-if="canShare" :variant="panelShown ? 'secondary' : 'ghost'" :aria-pressed="slots.panel ? panelShown : undefined" @click="shareClicked">
            <IconShare /><span class="max-sm:sr-only">Share</span>
          </Button>
          <Button v-if="downloadHref" as="a" variant="ghost" :href="downloadHref" :download="file.name"><IconDownload /><span class="max-sm:sr-only">Download</span></Button>
          <Button v-if="!inline" variant="ghost" size="icon" aria-label="Close" title="Close (Esc)" @click="close"><IconX /></Button>
        </div>
      </div>
      <div class="relative flex min-h-0 flex-auto">
        <FileView :key="file.id ?? `${at}:${file.src}`" :file="file" height="auto" class="min-w-0 flex-auto" @error="m => emit('error', file!, m)" />
        <aside v-if="panelShown" data-slot="file-viewer-panel" :aria-label="`Share ${file.name}`"
          class="w-96 max-w-full flex-none overflow-auto overscroll-contain border-l bg-background max-md:absolute max-md:inset-y-0 max-md:end-0 max-md:w-[min(24rem,100%)] max-md:shadow-2xl">
          <slot name="panel" :file="file" :close="() => (panel = false)" />
        </aside>
      </div>
    </div>
  </Teleport>
</template>
