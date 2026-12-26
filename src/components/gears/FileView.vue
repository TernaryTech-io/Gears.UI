<script setup lang="ts">
// One file, shown in its box: images, audio and video by the browser; PDFs by PdfViewer; Word by
// docx-preview; Excel by ExcelJS, a sheet at a time; Markdown by markdown-it (no HTML from the
// file); CSV as a table; text and code as text. Each library loads the first time it's needed. A
// file with no way to show it, or larger than its kind reads into the page, offers its download.
// FileViewer puts it in a frame with a toolbar; use this alone to show a file inside a page.
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue'
import { IconAlertTriangle, IconDownload, IconMusic } from '@tabler/icons-vue'
import { Button } from '../ui/button'
import { Spinner } from '../ui/spinner'
import AnyIcon from './internal/AnyIcon.vue'
import CodeView from './CodeView.vue'
import PdfViewer from './PdfViewer.vue'
import {
  codeLanguageOf, loadDocxPreview, loadExcelJs, loadMarkdown, parseCsv, readFile, sizeText, viewerColumns, viewerIcon, viewerKind,
  sheetCellText, ViewerReadError, viewerLimits, viewerRows, type ViewerCell, type ViewerSheet
} from '../../lib/viewers'
import type { ViewerFile } from '../../types'

const props = withDefaults(defineProps<{ file: ViewerFile; height?: number | string }>(), { height: '100%' })
const emit = defineEmits<{ load: []; error: [message: string] }>()

const kind = computed(() => viewerKind(props.file))
const limit = computed(() => viewerLimits[kind.value])
const tooLarge = computed(() => limit.value != null && props.file.size != null && props.file.size > limit.value)
const cssHeight = computed(() => (typeof props.height === 'number' ? `${props.height}px` : props.height))
const downloadHref = computed(() => (props.file.download === false ? null : props.file.download ?? props.file.src))

const loading = ref(false)
const problem = ref('')
const text = ref('')
const html = ref('')
const table = shallowRef<{ rows: string[][]; more: boolean } | null>(null)
const sheets = shallowRef<ViewerSheet[]>([])
const sheet = ref(0)
const docx = ref<HTMLElement>()
const docxStyles = ref<HTMLElement>()
const docxBox = ref<HTMLElement>()
// A Word page is drawn at its own width; in a narrower box it's zoomed to fit.
const docxZoom = ref(1)
function fitDocx() {
  const page = docx.value?.querySelector<HTMLElement>('section.gears-docx')
  const box = docxBox.value
  if (!page || !box || !box.clientWidth) return
  docxZoom.value = Math.min(1, (box.clientWidth - 24) / page.offsetWidth)
}
const resized = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(fitDocx)
watch(docxBox, (box, old) => { if (old) resized?.unobserve(old); if (box) resized?.observe(box) })
onBeforeUnmount(() => resized?.disconnect())
const tooLargeRead = ref(false)

// Each file is read once; a newer file (or a close) drops an older read's result.
let reading = 0
async function show() {
  const at = ++reading
  problem.value = ''
  text.value = ''
  html.value = ''
  table.value = null
  sheets.value = []
  sheet.value = 0
  tooLargeRead.value = false
  if (docx.value) docx.value.innerHTML = ''
  if (docxStyles.value) docxStyles.value.innerHTML = ''
  if (['image', 'video', 'audio', 'pdf', 'none'].includes(kind.value) || tooLarge.value) return
  loading.value = true
  try {
    const blob = await readFile(props.file)
    if (at !== reading) return
    if (limit.value != null && blob.size > limit.value) { tooLargeRead.value = true; return }
    switch (kind.value) {
      case 'text': text.value = await blob.text(); break
      case 'markdown': html.value = (await loadMarkdown()).render(await blob.text()); break
      case 'csv': table.value = parseCsv(await blob.text(), props.file.name); break
      case 'xlsx': sheets.value = await readSheets(await blob.arrayBuffer()); break
      case 'docx': {
        const { renderAsync } = await loadDocxPreview()
        if (at !== reading) return
        loading.value = false
        await nextTick()
        await renderAsync(blob, docx.value!, docxStyles.value!, { className: 'gears-docx', inWrapper: true, ignoreLastRenderedPageBreak: true, useBase64URL: true })
        fitDocx()
        break
      }
    }
    if (at === reading) emit('load')
  } catch (e) {
    if (at !== reading) return
    problem.value = e instanceof ViewerReadError ? e.message : `${props.file.name} couldn't be shown.`
    emit('error', e instanceof Error ? e.message : problem.value)
  } finally {
    if (at === reading) loading.value = false
  }
}
watch(() => props.file, show, { immediate: true })

async function readSheets(buffer: ArrayBuffer): Promise<ViewerSheet[]> {
  const ExcelJS = await loadExcelJs()
  const book = new ExcelJS.Workbook()
  await book.xlsx.load(buffer)
  return book.worksheets.filter(s => s.state !== 'hidden' && s.state !== 'veryHidden').map(s => {
    const columns = Math.min(s.columnCount, viewerColumns)
    const rows: ViewerCell[][] = []
    const last = Math.min(s.rowCount, viewerRows)
    for (let r = 1; r <= last; r++) {
      const row = s.getRow(r)
      rows.push(Array.from({ length: columns }, (_, c) => {
        const cell = row.getCell(c + 1)
        return sheetCellText(cell.value, cell.numFmt)
      }))
    }
    return { name: s.name, rows, more: s.rowCount > viewerRows || s.columnCount > viewerColumns }
  })
}
/** A sheet's column letters: A … Z, AA …. */
function columnName(index: number) {
  let name = ''
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) name = String.fromCharCode(65 + ((n - 1) % 26)) + name
  return name
}

const shownSheet = computed(() => sheets.value[sheet.value])
const mediaFailed = () => { problem.value = `${props.file.name} couldn't be played here.`; emit('error', problem.value) }
const imageFailed = () => { problem.value = `${props.file.name} couldn't be shown.`; emit('error', problem.value) }
</script>

<template>
  <div data-slot="file-view" :data-kind="kind" class="relative flex min-h-48 flex-col overflow-hidden bg-muted *:min-h-0 *:flex-auto" :style="{ height: cssHeight }">
    <!-- Nothing to show it with, too large, or failed: the download. -->
    <div v-if="kind === 'none' || tooLarge || tooLargeRead || problem" class="flex items-center justify-center p-6">
      <div class="flex max-w-md flex-col items-center gap-1 text-center">
        <IconAlertTriangle v-if="problem" class="mb-2 size-12 text-muted-foreground" stroke-width="1.5" />
        <AnyIcon v-else :icon="viewerIcon(kind)" class="mb-2 size-12 text-muted-foreground" stroke-width="1.5" />
        <p class="font-medium break-all">{{ file.name }}</p>
        <p class="text-sm text-muted-foreground">
          <template v-if="problem">{{ problem }}</template>
          <template v-else-if="tooLarge || tooLargeRead">It's too large to show here{{ file.size != null ? ` (${sizeText(file.size)})` : '' }}.</template>
          <template v-else>There's no preview for this kind of file{{ file.size != null ? ` (${sizeText(file.size)})` : '' }}.</template>
        </p>
        <Button v-if="downloadHref" as="a" :href="downloadHref" :download="file.name" class="mt-2"><IconDownload />Download</Button>
      </div>
    </div>

    <div v-else-if="loading" class="flex items-center justify-center gap-2 p-6 text-sm text-muted-foreground" role="status"><Spinner />Loading the file…</div>

    <div v-else-if="kind === 'image'" class="flex items-center justify-center overflow-auto p-4">
      <img :src="file.src" :alt="file.name" class="max-h-full max-w-full object-contain [background:repeating-conic-gradient(rgb(127_127_127/0.12)_0_25%,transparent_0_50%)_0_0/16px_16px]"
        @load="emit('load')" @error="imageFailed">
    </div>

    <div v-else-if="kind === 'video'" class="flex items-center justify-center p-6">
      <video :src="file.src" controls preload="metadata" :aria-label="file.name" class="max-h-full max-w-full bg-black" @loadedmetadata="emit('load')" @error="mediaFailed" />
    </div>

    <div v-else-if="kind === 'audio'" class="flex items-center justify-center p-6">
      <div class="flex max-w-md flex-col items-center gap-1 text-center">
        <IconMusic class="mb-2 size-12 text-muted-foreground" stroke-width="1.5" />
        <p class="mb-2 font-medium break-all">{{ file.name }}</p>
        <audio :src="file.src" controls preload="metadata" :aria-label="file.name" class="w-[min(28rem,80vw)]" @loadedmetadata="emit('load')" @error="mediaFailed" />
      </div>
    </div>

    <PdfViewer v-else-if="kind === 'pdf'" :src="file.src" :file-name="file.name" :download="false" height="100%" :label="file.name"
      class="rounded-none border-0" @load="emit('load')" @error="m => emit('error', m)" />

    <div v-else-if="kind === 'text'" class="overflow-auto overscroll-contain bg-background">
      <CodeView :code="text" :language="codeLanguageOf(file.name)" :wrap="false" line-numbers class="min-h-full rounded-none border-0" />
    </div>

    <div v-else-if="kind === 'markdown'" class="overflow-auto overscroll-contain">
      <!-- markdown-it, with the file's own HTML turned off. -->
      <!-- eslint-disable-next-line vue/no-v-html -->
      <article class="gears-rich-content mx-auto min-h-full max-w-3xl bg-background px-6 py-8 text-sm" v-html="html" />
    </div>

    <div v-else-if="kind === 'csv' && table" class="overflow-auto overscroll-contain">
      <table class="gears-file-table">
        <thead v-if="table.rows.length"><tr><th v-for="(cell, c) in table.rows[0]" :key="c">{{ cell }}</th></tr></thead>
        <tbody><tr v-for="(row, r) in table.rows.slice(1)" :key="r" class="even:bg-muted/40"><td v-for="(cell, c) in row" :key="c">{{ cell }}</td></tr></tbody>
      </table>
      <p v-if="table.more" class="px-4 py-3 text-sm text-muted-foreground">The first {{ table.rows.length.toLocaleString() }} rows are shown. Download it for the rest.</p>
    </div>

    <div v-else-if="kind === 'xlsx'" class="flex flex-col">
      <div class="min-h-0 flex-auto overflow-auto overscroll-contain">
        <table v-if="shownSheet" class="gears-file-table gears-file-grid">
          <thead><tr><th class="gears-file-corner" /><th v-for="(_, c) in shownSheet.rows[0] ?? []" :key="c">{{ columnName(c) }}</th></tr></thead>
          <tbody><tr v-for="(row, r) in shownSheet.rows" :key="r"><th scope="row">{{ r + 1 }}</th><td v-for="(cell, c) in row" :key="c" :class="cell.number && 'text-right tabular-nums'">{{ cell.text }}</td></tr></tbody>
        </table>
        <p v-if="shownSheet?.more" class="px-4 py-3 text-sm text-muted-foreground">Only the first {{ viewerRows.toLocaleString() }} rows and {{ viewerColumns }} columns are shown. Download it for the rest.</p>
        <p v-if="!sheets.length" class="px-4 py-3 text-sm text-muted-foreground">This workbook has no sheets to show.</p>
      </div>
      <div v-if="sheets.length > 1" class="flex flex-none gap-0.5 overflow-x-auto border-t bg-background px-2" role="tablist" aria-label="Sheets">
        <button v-for="(s, i) in sheets" :key="s.name" type="button" role="tab" :aria-selected="i === sheet"
          class="border-t-2 border-transparent px-3 py-1.5 text-[0.8125rem] whitespace-nowrap text-muted-foreground aria-selected:border-primary aria-selected:text-foreground"
          @click="sheet = i">{{ s.name }}</button>
      </div>
    </div>

    <div v-show="kind === 'docx' && !loading && !problem" ref="docxBox" class="gears-file-docx overflow-auto overscroll-contain">
      <div ref="docxStyles" />
      <div ref="docx" :style="docxZoom < 1 ? { zoom: docxZoom } : undefined" />
    </div>
  </div>
</template>

<style scoped>
/* Separate borders (none between): sticky cells in a collapsed-border table let the rows under them show through in Chrome. */
.gears-file-table { background: var(--background); width: max-content; min-width: 100%; font-size: 0.8125rem; border-collapse: separate; border-spacing: 0; }
.gears-file-table :is(th, td) { border: solid var(--border); border-width: 0 1px 1px 0; padding: 0.25rem 0.5rem; white-space: pre; max-width: 32rem; overflow: hidden; text-overflow: ellipsis; text-align: start; }
/* The header and row numbers are solid, so rows scrolled under them don't show through. */
.gears-file-table thead th, .gears-file-grid tbody th { background: linear-gradient(var(--muted), var(--muted)), var(--background); }
.gears-file-table thead th { position: sticky; top: 0; z-index: 2; font-weight: 500; box-shadow: inset 0 -1px 0 var(--border); }
.gears-file-grid tbody th { position: sticky; left: 0; z-index: 1; color: var(--muted-foreground); font-weight: 400; text-align: right; }
.gears-file-grid thead th { color: var(--muted-foreground); font-weight: 400; text-align: center; }
.gears-file-corner { left: 0; z-index: 3 !important; }
.gears-file-docx :deep(.gears-docx-wrapper) { background: transparent; padding: 1.5rem 0.75rem; align-items: safe center; }
.gears-file-docx :deep(.gears-docx-wrapper > section.gears-docx) { box-shadow: 0 2px 12px rgb(0 0 0 / 0.15); margin-bottom: 1.5rem; }
</style>
