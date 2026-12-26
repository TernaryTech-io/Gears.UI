<script setup lang="ts">
// A code editor (Monaco) for any language: queries, generated code, settings, JSON. Its colors and
// font come from the theme's tokens (background, foreground, muted, primary, the mono font) and
// follow light and dark. It offers the completions it's given and emits `run` on Ctrl+Enter.
// Monaco loads the first time an editor is shown. Give it a height (a class, or flex in a column);
// `flush` drops the border, for an editor that fills a card. Monaco has one theme for the page, so
// editors take the colors of the last one shown. It's in its own entry point,
// `@ternarytech-io/gears-ui/code-editor`, so apps without it don't need Monaco installed.
import { onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { useMutationObserver } from '@vueuse/core'
import type * as Monaco from 'monaco-editor'
import { cn } from 'cn'
import { Spinner } from '../ui/spinner'
import { resolveColor } from '../../lib/echarts'
import type { CodeCompletion } from '../../types'

const props = withDefaults(defineProps<{
  language: string
  readOnly?: boolean
  completions?: CodeCompletion[]
  /** The editor's accessible name. */
  label?: string
  flush?: boolean
  lineNumbers?: boolean
  wordWrap?: boolean
}>(), { completions: () => [], label: 'Code editor', lineNumbers: true, wordWrap: true })

const value = defineModel<string>({ default: '' })
const emit = defineEmits<{ run: [] }>()

const root = ref<HTMLDivElement>()
const host = ref<HTMLDivElement>()
const loading = ref(true)
let monaco: typeof Monaco | undefined
const editor = shallowRef<Monaco.editor.IStandaloneCodeEditor>()
let completionProvider: Monaco.IDisposable | undefined

// A token as #rrggbb (or #rrggbbaa), as the browser resolves it inside the editor.
function hex(color: string, alpha?: number) {
  const [r = 0, g = 0, b = 0, a = 1] = (resolveColor(root.value!, color).match(/[\d.]+/g) ?? []).map(Number)
  const out = [r, g, b].map(n => Math.round(n).toString(16).padStart(2, '0')).join('')
  const opacity = alpha ?? a
  return `#${out}${opacity < 1 ? Math.round(opacity * 255).toString(16).padStart(2, '0') : ''}`
}
const isDark = () => !!root.value?.closest('.dark') && !root.value?.closest('.dark .light')
let themeKey = ''
function applyTheme() {
  if (!monaco || !root.value) return
  const colors: Record<string, string> = {
    'editor.background': hex('var(--background)'),
    'editor.foreground': hex('var(--foreground)'),
    'editorLineNumber.foreground': hex('var(--muted-foreground)', 0.6),
    'editorLineNumber.activeForeground': hex('var(--foreground)'),
    'editor.lineHighlightBackground': hex('var(--muted)', 0.5),
    'editor.lineHighlightBorder': '#00000000',
    'editor.selectionBackground': hex('var(--primary)', 0.22),
    'editor.inactiveSelectionBackground': hex('var(--primary)', 0.12),
    'editorCursor.foreground': hex('var(--primary)'),
    'editorIndentGuide.background1': hex('var(--border)'),
    'editorWidget.background': hex('var(--popover)'),
    'editorWidget.border': hex('var(--border)'),
    'editorSuggestWidget.background': hex('var(--popover)'),
    'editorSuggestWidget.border': hex('var(--border)'),
    'editorSuggestWidget.selectedBackground': hex('var(--accent)'),
    'editorSuggestWidget.foreground': hex('var(--popover-foreground)'),
    'editorSuggestWidget.selectedForeground': hex('var(--accent-foreground)'),
    'editorWidget.foreground': hex('var(--popover-foreground)'),
    'list.hoverBackground': hex('var(--accent)', 0.6),
    'editorSuggestWidget.highlightForeground': hex('var(--primary)'),
    'focusBorder': '#00000000',
    'scrollbarSlider.background': hex('var(--muted-foreground)', 0.2),
    'scrollbarSlider.hoverBackground': hex('var(--muted-foreground)', 0.35)
  }
  const dark = isDark()
  const key = JSON.stringify([dark, colors])
  if (key === themeKey) return
  themeKey = key
  monaco.editor.defineTheme('gears', { base: dark ? 'vs-dark' : 'vs', inherit: true, rules: [], colors })
  monaco.editor.setTheme('gears')
}

onMounted(async () => {
  monaco = (await import('../../lib/monaco')).default
  if (!host.value || !root.value) return
  const font = getComputedStyle(root.value).getPropertyValue('--font-mono').trim()
  applyTheme()
  editor.value = monaco.editor.create(host.value, {
    value: value.value,
    language: props.language,
    readOnly: props.readOnly,
    theme: 'gears',
    automaticLayout: true,
    minimap: { enabled: false },
    overviewRulerLanes: 0,
    hideCursorInOverviewRuler: true,
    scrollBeyondLastLine: false,
    lineNumbers: props.lineNumbers ? 'on' : 'off',
    fontSize: 13,
    fontFamily: font || "ui-monospace, 'Cascadia Code', Consolas, monospace",
    tabSize: 2,
    wordWrap: props.wordWrap ? 'on' : 'off',
    ariaLabel: props.label,
    padding: { top: 8, bottom: 8 },
    renderLineHighlightOnlyWhenFocus: true
  })
  editor.value.onDidChangeModelContent(() => {
    const text = editor.value!.getValue()
    if (text !== value.value) value.value = text
  })
  editor.value.onDidFocusEditorWidget(applyTheme)
  // An action, not addCommand: Monaco's commands are global, so with several editors on a page
  // the key would run the last one's.
  editor.value.addAction({ id: 'gears.run', label: 'Run', keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter], run: () => emit('run') })
  registerCompletions()
  loading.value = false
})

// The theme follows the page's light or dark and a theme scope's accent: both are attributes on an
// ancestor (the class, a style, data-*).
useMutationObserver(() => document.documentElement, () => applyTheme(), { attributes: true })
useMutationObserver(() => root.value?.closest<HTMLElement>('[data-slot=theme-scope]') ?? undefined, () => applyTheme(), { attributes: true })

// The editor goes before its model: a model disposed under a live editor throws "Model is disposed!".
onBeforeUnmount(() => {
  completionProvider?.dispose()
  const model = editor.value?.getModel()
  editor.value?.dispose()
  model?.dispose()
})

watch(value, text => {
  if (editor.value && text !== editor.value.getValue()) editor.value.setValue(text)
})
watch(() => props.readOnly, readOnly => editor.value?.updateOptions({ readOnly }))
watch(() => props.lineNumbers, on => editor.value?.updateOptions({ lineNumbers: on ? 'on' : 'off' }))
watch(() => props.wordWrap, on => editor.value?.updateOptions({ wordWrap: on ? 'on' : 'off' }))
watch(() => props.language, language => {
  const model = editor.value?.getModel()
  if (monaco && model) monaco.editor.setModelLanguage(model, language)
  registerCompletions()
})
watch(() => props.completions, registerCompletions)

// Offers this editor's completions, only in this editor's model.
function registerCompletions() {
  completionProvider?.dispose()
  completionProvider = undefined
  if (!monaco || !editor.value || props.completions.length === 0) return
  const m = monaco
  const kinds = {
    keyword: m.languages.CompletionItemKind.Keyword, table: m.languages.CompletionItemKind.Class,
    field: m.languages.CompletionItemKind.Field, function: m.languages.CompletionItemKind.Function,
    value: m.languages.CompletionItemKind.Value, snippet: m.languages.CompletionItemKind.Snippet
  }
  const own = editor.value.getModel()
  completionProvider = m.languages.registerCompletionItemProvider(props.language, {
    provideCompletionItems(model, position) {
      if (model !== own) return { suggestions: [] }
      const word = model.getWordUntilPosition(position)
      const range = { startLineNumber: position.lineNumber, endLineNumber: position.lineNumber, startColumn: word.startColumn, endColumn: word.endColumn }
      return {
        suggestions: props.completions.map(c => ({
          label: c.label,
          kind: kinds[c.kind ?? 'keyword'],
          insertText: c.insertText ?? c.label,
          detail: c.detail,
          range
        }))
      }
    }
  })
}

/** Focuses the editor. */
const focus = () => editor.value?.focus()
defineExpose({ focus, editor })
</script>

<template>
  <div ref="root" data-slot="code-editor"
    :class="cn('relative min-h-40 overflow-hidden bg-background', !flush && 'rounded-xl border border-input shadow-xs focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50')">
    <div ref="host" class="absolute inset-0" />
    <div v-if="loading" class="absolute inset-0 grid place-items-center text-sm text-muted-foreground">
      <span class="flex items-center gap-2"><Spinner />Loading the editor…</span>
    </div>
  </div>
</template>
