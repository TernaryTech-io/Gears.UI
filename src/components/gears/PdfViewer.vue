<script setup lang="ts">
// A PDF, drawn by PDF.js (loaded on first use): its pages one under another, each drawn when it
// scrolls into view, at a zoom that fits the width (default), fits a whole page, or a percent.
// The toolbar has the page (v-model:page; typing one goes there), previous and next, zoom, and
// download and open in a new tab. A PDF that can't be read says so, with a link to download it.
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import type { PDFDocumentProxy, PDFPageProxy, RenderTask } from 'pdfjs-dist'
import { IconChevronDown, IconChevronUp, IconDownload, IconExternalLink, IconFileAlert, IconZoomIn, IconZoomOut } from '@tabler/icons-vue'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { NativeSelect, NativeSelectOption } from '../ui/native-select'
import { Spinner } from '../ui/spinner'
import { loadPdfJs } from '../../lib/pdf'

export type PdfZoom = 'width' | 'page' | number

const props = withDefaults(defineProps<{
  src: string
  // Fit the width, fit a page, or a percent (100 is the PDF's own size).
  zoom?: PdfZoom
  toolbar?: boolean
  download?: boolean
  // The downloaded file's name; by default the address's last part.
  fileName?: string
  height?: number | string
  label?: string
}>(), { zoom: 'width', toolbar: true, download: true, height: 480, label: 'PDF document' })

const page = defineModel<number>('page', { default: 1 })
const emit = defineEmits<{ load: [info: { pages: number }]; error: [message: string] }>()

const scroller = ref<HTMLElement>()
const doc = shallowRef<PDFDocumentProxy | null>(null)
const pages = shallowRef<PDFPageProxy[]>([])
const loading = ref(true)
const problem = ref('')
const zoom = ref<PdfZoom>(props.zoom)
const scale = ref(1)
watch(() => props.zoom, z => { zoom.value = z })

const cssHeight = computed(() => (typeof props.height === 'number' ? `${props.height}px` : props.height))
const name = computed(() => props.fileName || decodeURIComponent(props.src.split(/[?#]/)[0]!.split('/').pop() || 'document.pdf'))
const count = computed(() => pages.value.length)

// ---- Loading ----
let loadingTask: { destroy: () => Promise<void> } | null = null
async function open() {
  close()
  loading.value = true
  problem.value = ''
  try {
    const pdfjs = await loadPdfJs()
    // Errors only: PDF.js warns about each flaw in a file, which isn't for the person reading it.
    const task = pdfjs.getDocument({ url: props.src, verbosity: pdfjs.VerbosityLevel.ERRORS })
    loadingTask = task
    const opened = await task.promise
    doc.value = opened
    pages.value = await Promise.all(Array.from({ length: opened.numPages }, (_, i) => opened.getPage(i + 1)))
    fit()
    loading.value = false
    emit('load', { pages: opened.numPages })
    await nextTick()
    observe()
    if (page.value > 1) goTo(page.value)
  } catch (e) {
    loading.value = false
    problem.value = e instanceof Error && /password/i.test(e.message) ? 'This PDF needs a password.' : 'This PDF couldn\'t be shown.'
    emit('error', e instanceof Error ? e.message : problem.value)
  }
}
function close() {
  for (const task of tasks.values()) task.cancel()
  tasks.clear()
  drawn.clear()
  observer?.disconnect()
  void loadingTask?.destroy()
  loadingTask = null
  doc.value = null
  pages.value = []
}

// ---- Zoom ----
const sizes = computed(() => pages.value.map(p => p.getViewport({ scale: scale.value })))
/** The zoom as a scale: a fit works it out from the box and the first page. */
function fit() {
  const first = pages.value[0]
  const box = scroller.value
  if (!first || !box) return
  const natural = first.getViewport({ scale: 1 })
  const width = (box.clientWidth - 32) / natural.width
  const whole = Math.min(width, (box.clientHeight - 32) / natural.height)
  scale.value = Math.max(0.1, zoom.value === 'width' ? width : zoom.value === 'page' ? whole : zoom.value / 100)
}
watch(zoom, () => { fit(); redraw() })
const steps = [50, 75, 100, 125, 150, 200, 300]
function zoomBy(direction: 1 | -1) {
  const now = Math.round(scale.value * 100)
  const next = direction > 0 ? steps.find(s => s > now) ?? 400 : [...steps].reverse().find(s => s < now) ?? 25
  zoom.value = next
}
const zoomItems = [{ label: 'Fit width', value: 'width' }, { label: 'Fit page', value: 'page' }, ...steps.map(s => ({ label: `${s}%`, value: String(s) }))]
const zoomChoice = computed({
  get: () => (typeof zoom.value === 'number' ? String(zoom.value) : zoom.value),
  set: (v: string) => { zoom.value = v === 'width' || v === 'page' ? v : Number(v) }
})
const zoomShown = computed(() => (typeof zoom.value === 'number' || !zoomItems.some(z => z.value === zoomChoice.value) ? `${Math.round(scale.value * 100)}%` : ''))

// ---- Drawing pages as they come into view ----
const canvases = ref<HTMLCanvasElement[]>([])
const tasks = new Map<number, RenderTask>()
const drawn = new Map<number, number>()
let observer: IntersectionObserver | null = null
function observe() {
  observer?.disconnect()
  observer = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) void draw(Number((e.target as HTMLElement).dataset.page))
  }, { root: scroller.value, rootMargin: '400px 0px' })
  scroller.value?.querySelectorAll('[data-page]').forEach(el => observer!.observe(el))
}
async function draw(index: number) {
  const p = pages.value[index]
  const canvas = canvases.value[index]
  if (!p || !canvas || drawn.get(index) === scale.value) return
  tasks.get(index)?.cancel()
  const ratio = window.devicePixelRatio || 1
  const viewport = p.getViewport({ scale: scale.value * ratio })
  canvas.width = Math.floor(viewport.width)
  canvas.height = Math.floor(viewport.height)
  const task = p.render({ canvas, viewport })
  tasks.set(index, task)
  try {
    await task.promise
    drawn.set(index, scale.value)
  } catch {
    // Cancelled by a newer drawing.
  } finally {
    if (tasks.get(index) === task) tasks.delete(index)
  }
}
function redraw() {
  drawn.clear()
  void nextTick(() => observe())
}

// ---- Pages ----
function goTo(n: number) {
  const target = Math.min(Math.max(1, Math.round(n) || 1), Math.max(1, count.value))
  page.value = target
  const el = scroller.value?.querySelector<HTMLElement>(`[data-page="${target - 1}"]`)
  if (el && scroller.value) scroller.value.scrollTop = el.offsetTop - 12
}
// The page shown is the one nearest the top as it scrolls.
function scrolled() {
  const box = scroller.value
  if (!box) return
  const els = [...box.querySelectorAll<HTMLElement>('[data-page]')]
  const top = box.scrollTop + box.clientHeight * 0.25
  let current = 1
  for (const el of els) if (el.offsetTop <= top) current = Number(el.dataset.page) + 1
  if (current !== page.value) page.value = current
}
const typed = ref('')
watch(page, p => { typed.value = String(p) }, { immediate: true })
watch(page, p => {
  const box = scroller.value
  const el = box?.querySelector<HTMLElement>(`[data-page="${p - 1}"]`)
  if (!box || !el) return
  // Changed from outside (not by scrolling): go there.
  if (el.offsetTop > box.scrollTop + box.clientHeight * 0.25 || el.offsetTop + el.offsetHeight < box.scrollTop) box.scrollTop = el.offsetTop - 12
})

function downloadFile() {
  const a = document.createElement('a')
  a.href = props.src
  a.download = name.value
  document.body.appendChild(a)
  a.click()
  a.remove()
}

let sized: ResizeObserver | null = null
onMounted(() => {
  void open()
  sized = new ResizeObserver(() => {
    if (zoom.value === 'width' || zoom.value === 'page') {
      const before = scale.value
      fit()
      if (Math.abs(before - scale.value) > 0.01) redraw()
    }
  })
  if (scroller.value) sized.observe(scroller.value)
})
watch(() => props.src, () => void open())
onBeforeUnmount(() => {
  sized?.disconnect()
  close()
})

defineExpose({ setPage: goTo, download: downloadFile })
</script>

<template>
  <div data-slot="pdf-viewer" role="document" :aria-label="label" class="@container flex flex-col overflow-hidden rounded-xl border bg-card"
    :style="{ height: cssHeight }">
    <div v-if="toolbar" class="flex items-center gap-1 border-b px-2 py-1.5">
      <Button variant="ghost" size="icon-sm" :disabled="page <= 1 || !count" aria-label="Previous page" @click="goTo(page - 1)"><IconChevronUp /></Button>
      <Button variant="ghost" size="icon-sm" :disabled="page >= count || !count" aria-label="Next page" @click="goTo(page + 1)"><IconChevronDown /></Button>
      <label class="ms-1 inline-flex items-center gap-1.5">
        <Input v-model="typed" class="h-8 w-13 text-center" inputmode="numeric" aria-label="Page" :disabled="!count"
          @keydown.enter="goTo(Number(typed))" @blur="goTo(Number(typed))" />
        <span class="text-sm whitespace-nowrap text-muted-foreground">of {{ count || '…' }}</span>
      </label>
      <span class="ms-auto" />
      <!-- A narrow viewer drops its zoom choice, then its zoom buttons, so the page and download stay. -->
      <Button variant="ghost" size="icon-sm" class="hidden @[340px]:inline-flex" :disabled="!count" aria-label="Zoom out" @click="zoomBy(-1)"><IconZoomOut /></Button>
      <NativeSelect v-model="zoomChoice" size="sm" class="hidden w-28 @[440px]:block" aria-label="Zoom" :disabled="!count">
        <NativeSelectOption v-if="zoomShown" :value="zoomChoice" hidden>{{ zoomShown }}</NativeSelectOption>
        <NativeSelectOption v-for="z in zoomItems" :key="z.value" :value="z.value">{{ z.label }}</NativeSelectOption>
      </NativeSelect>
      <Button variant="ghost" size="icon-sm" class="hidden @[340px]:inline-flex" :disabled="!count" aria-label="Zoom in" @click="zoomBy(1)"><IconZoomIn /></Button>
      <template v-if="download">
        <Button variant="ghost" size="icon-sm" aria-label="Download" title="Download" @click="downloadFile"><IconDownload /></Button>
        <Button as="a" variant="ghost" size="icon-sm" :href="src" target="_blank" rel="noopener" aria-label="Open in a new tab" title="Open in a new tab">
          <IconExternalLink />
        </Button>
      </template>
    </div>
    <div ref="scroller" class="relative min-h-0 flex-1 overflow-auto bg-muted p-[16px]" @scroll.passive="scrolled">
      <div v-if="loading" class="absolute inset-0 flex items-center justify-center gap-2 text-sm text-muted-foreground"><Spinner />Loading the PDF…</div>
      <div v-else-if="problem" class="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm text-muted-foreground">
        <IconFileAlert class="size-6" />
        <span>{{ problem }}</span>
        <a v-if="download" :href="src" :download="name" class="text-primary underline underline-offset-4">Download it</a>
      </div>
      <template v-else>
        <div v-for="(size, i) in sizes" :key="i" class="mx-auto mb-[12px] bg-white shadow-sm ring-1 ring-black/5" :data-page="i"
          :style="{ width: `${size.width}px`, height: `${size.height}px` }">
          <canvas :ref="el => { canvases[i] = el as HTMLCanvasElement }" class="block" :style="{ width: `${size.width}px`, height: `${size.height}px` }"
            :aria-label="`Page ${i + 1}`" role="img" />
        </div>
      </template>
    </div>
  </div>
</template>
