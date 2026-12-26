<script setup lang="ts">
// RichEditor's editor, on Tiptap: loaded the first time a RichEditor is shown, so Tiptap stays out
// of the page's own code. Not used on its own.
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { EditorContent, useEditor } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import { CharacterCount, Placeholder } from '@tiptap/extensions'
import Image from '@tiptap/extension-image'
import { TableKit } from '@tiptap/extension-table'
import TextAlign from '@tiptap/extension-text-align'
import {
  IconAlignCenter, IconAlignJustified, IconAlignLeft, IconAlignRight, IconArrowBackUp, IconArrowForwardUp, IconBlockquote, IconBold, IconClearFormatting,
  IconCode, IconIndentDecrease, IconIndentIncrease, IconItalic, IconLink, IconList, IconListNumbers, IconPhoto, IconSeparatorHorizontal,
  IconSourceCode, IconStrikethrough, IconTable, IconUnderline, IconUnlink
} from '@tabler/icons-vue'
import type { Component } from 'vue'
import { cn } from 'cn'
import { Button } from '../../ui/button'
import { Input } from '../../ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select'
import { Separator } from '../../ui/separator'
import { Textarea } from '../../ui/textarea'
import { Toggle } from '../../ui/toggle'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../../ui/tooltip'
import Dropdown from '../Dropdown.vue'
import type { DropdownItem } from '../../../types'

const props = defineProps<{
  toolbar: string
  height?: number
  placeholder?: string
  disabled?: boolean
  statusbar?: boolean
  id: string
  describedBy?: string
  labelledBy?: string
  invalid?: boolean
  label?: string
}>()
const model = defineModel<string>({ default: '' })
const emit = defineEmits<{ focus: []; blur: [] }>()

const editor = useEditor({
  content: model.value,
  editable: !props.disabled,
  extensions: [
    StarterKit.configure({ link: { openOnClick: false, autolink: true, defaultProtocol: 'https' }, heading: { levels: [1, 2, 3, 4] } }),
    Placeholder.configure({ placeholder: () => props.placeholder ?? '' }),
    CharacterCount,
    Image,
    TableKit.configure({ table: { resizable: false } }),
    TextAlign.configure({ types: ['heading', 'paragraph'] })
  ],
  editorProps: {
    attributes: () => ({
      id: props.id,
      class: 'gears-rich-content min-h-full px-3 py-2.5 outline-none',
      role: 'textbox',
      'aria-multiline': 'true',
      ...(props.labelledBy ? { 'aria-labelledby': props.labelledBy } : props.label ? { 'aria-label': props.label } : {}),
      ...(props.describedBy ? { 'aria-describedby': props.describedBy } : {}),
      ...(props.invalid ? { 'aria-invalid': 'true' } : {})
    })
  },
  onUpdate: ({ editor: ed }) => {
    const html = ed.isEmpty ? '' : ed.getHTML()
    if (html !== model.value) model.value = html
  },
  onFocus: () => emit('focus'),
  onBlur: () => emit('blur')
})

watch(model, html => {
  const ed = editor.value
  if (!ed || source.value) return
  if (html !== (ed.isEmpty ? '' : ed.getHTML())) ed.commands.setContent(html || '', { emitUpdate: false })
})
watch(() => props.disabled, disabled => editor.value?.setEditable(!disabled))
// ProseMirror reads the attributes on each change of its state; these change without one.
watch(() => [props.invalid, props.describedBy, props.labelledBy, props.label, props.id], () => {
  const ed = editor.value
  if (ed && !ed.isDestroyed) ed.view.updateState(ed.state)
})
onBeforeUnmount(() => editor.value?.destroy())

// ---- The toolbar: HugeRTE's names, in groups split by "|" ----
interface Tool { icon: Component; label: string; kbd?: string; active?: () => boolean; can?: () => boolean; run: () => void }
const chain = () => editor.value!.chain().focus()
const tools: Record<string, Tool> = {
  undo: { icon: IconArrowBackUp, label: 'Undo', kbd: 'Ctrl+Z', can: () => !!editor.value?.can().undo(), run: () => chain().undo().run() },
  redo: { icon: IconArrowForwardUp, label: 'Redo', kbd: 'Ctrl+Shift+Z', can: () => !!editor.value?.can().redo(), run: () => chain().redo().run() },
  bold: { icon: IconBold, label: 'Bold', kbd: 'Ctrl+B', active: () => is('bold'), run: () => chain().toggleBold().run() },
  italic: { icon: IconItalic, label: 'Italic', kbd: 'Ctrl+I', active: () => is('italic'), run: () => chain().toggleItalic().run() },
  underline: { icon: IconUnderline, label: 'Underline', kbd: 'Ctrl+U', active: () => is('underline'), run: () => chain().toggleUnderline().run() },
  strikethrough: { icon: IconStrikethrough, label: 'Strikethrough', active: () => is('strike'), run: () => chain().toggleStrike().run() },
  inlinecode: { icon: IconCode, label: 'Code', kbd: 'Ctrl+E', active: () => is('code'), run: () => chain().toggleCode().run() },
  bullist: { icon: IconList, label: 'Bulleted list', active: () => is('bulletList'), run: () => chain().toggleBulletList().run() },
  numlist: { icon: IconListNumbers, label: 'Numbered list', active: () => is('orderedList'), run: () => chain().toggleOrderedList().run() },
  outdent: { icon: IconIndentDecrease, label: 'Outdent', can: () => !!editor.value?.can().liftListItem('listItem'), run: () => chain().liftListItem('listItem').run() },
  indent: { icon: IconIndentIncrease, label: 'Indent', can: () => !!editor.value?.can().sinkListItem('listItem'), run: () => chain().sinkListItem('listItem').run() },
  blockquote: { icon: IconBlockquote, label: 'Quote', active: () => is('blockquote'), run: () => chain().toggleBlockquote().run() },
  codesample: { icon: IconSourceCode, label: 'Code block', active: () => is('codeBlock'), run: () => chain().toggleCodeBlock().run() },
  hr: { icon: IconSeparatorHorizontal, label: 'Horizontal line', run: () => chain().setHorizontalRule().run() },
  alignleft: { icon: IconAlignLeft, label: 'Align left', active: () => !!editor.value?.isActive({ textAlign: 'left' }), run: () => chain().setTextAlign('left').run() },
  aligncenter: { icon: IconAlignCenter, label: 'Align center', active: () => !!editor.value?.isActive({ textAlign: 'center' }), run: () => chain().setTextAlign('center').run() },
  alignright: { icon: IconAlignRight, label: 'Align right', active: () => !!editor.value?.isActive({ textAlign: 'right' }), run: () => chain().setTextAlign('right').run() },
  alignjustify: { icon: IconAlignJustified, label: 'Justify', active: () => !!editor.value?.isActive({ textAlign: 'justify' }), run: () => chain().setTextAlign('justify').run() },
  removeformat: { icon: IconClearFormatting, label: 'Clear formatting', run: () => chain().unsetAllMarks().clearNodes().run() },
  unlink: { icon: IconUnlink, label: 'Remove link', can: () => is('link'), run: () => chain().extendMarkRange('link').unsetLink().run() }
}
// The names that open something of their own rather than run a command.
const special = ['blocks', 'link', 'image', 'table', 'code'] as const
const aliases: Record<string, string> = { strike: 'strikethrough', bulletlist: 'bullist', orderedlist: 'numlist', quote: 'blockquote', codeblock: 'codesample', source: 'code', html: 'code' }
interface Entry { key: string; tool?: Tool; special?: typeof special[number] }
const groups = computed<Entry[][]>(() => props.toolbar.split('|')
  .map(group => group.trim().split(/\s+/).map(n => aliases[n.toLowerCase()] ?? n.toLowerCase())
    .flatMap((key): Entry[] => tools[key] ? [{ key, tool: tools[key] }]
      : (special as readonly string[]).includes(key) ? [{ key, special: key as typeof special[number] }] : []))
  .filter(g => g.length))
const is = (name: string) => !!editor.value?.isActive(name)

// Blocks: paragraph, headings, a code block.
const blocks = [
  { value: 'p', label: 'Paragraph' }, { value: 'h1', label: 'Heading 1' }, { value: 'h2', label: 'Heading 2' },
  { value: 'h3', label: 'Heading 3' }, { value: 'h4', label: 'Heading 4' }, { value: 'pre', label: 'Code block' }
]
const block = computed(() => {
  for (const level of [1, 2, 3, 4] as const) if (editor.value?.isActive('heading', { level })) return `h${level}`
  return is('codeBlock') ? 'pre' : 'p'
})
function setBlock(value: unknown) {
  if (value === 'p') chain().setParagraph().run()
  else if (value === 'pre') chain().setCodeBlock().run()
  else if (typeof value === 'string' && /^h[1-4]$/.test(value)) chain().setHeading({ level: Number(value[1]) as 1 | 2 | 3 | 4 }).run()
}

// What an address looks like. (In the template, vue-tsc misreads "//" in an attribute.)
const urlHint = 'https://…'

// A link: its address, in a popover.
const linkOpen = ref(false)
const linkHref = ref('')
watch(linkOpen, open => { if (open) linkHref.value = (editor.value?.getAttributes('link').href as string | undefined) ?? '' })
function applyLink() {
  const href = linkHref.value.trim()
  linkOpen.value = false
  if (!href) chain().extendMarkRange('link').unsetLink().run()
  else chain().extendMarkRange('link').setLink({ href }).run()
}

// An image: its address and description.
const imageOpen = ref(false)
const imageSrc = ref('')
const imageAlt = ref('')
watch(imageOpen, open => { if (open) { imageSrc.value = ''; imageAlt.value = '' } })
function applyImage() {
  const src = imageSrc.value.trim()
  imageOpen.value = false
  if (src) chain().setImage({ src, alt: imageAlt.value.trim() || undefined }).run()
}

// A table: a new one, or the one the cursor is in.
const inTable = computed(() => is('table'))
const tableItems = computed<DropdownItem[][]>(() => inTable.value ? [[
  { label: 'Row above', onSelect: () => chain().addRowBefore().run() },
  { label: 'Row below', onSelect: () => chain().addRowAfter().run() },
  { label: 'Column before', onSelect: () => chain().addColumnBefore().run() },
  { label: 'Column after', onSelect: () => chain().addColumnAfter().run() }
], [
  { label: 'Header row', onSelect: () => chain().toggleHeaderRow().run() },
  { label: 'Merge or split cells', onSelect: () => chain().mergeOrSplit().run() }
], [
  { label: 'Delete row', onSelect: () => chain().deleteRow().run() },
  { label: 'Delete column', onSelect: () => chain().deleteColumn().run() },
  { label: 'Delete table', color: 'error', onSelect: () => chain().deleteTable().run() }
]] : [[{ label: 'Insert a table (3 × 3)', onSelect: () => chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() }]])

// The HTML itself, to read or change.
const source = ref(false)
const html = ref('')
function toggleSource() {
  const ed = editor.value
  if (!ed) return
  if (!source.value) {
    html.value = ed.isEmpty ? '' : ed.getHTML()
    source.value = true
  } else {
    ed.commands.setContent(html.value, { emitUpdate: true })
    source.value = false
    ed.commands.focus()
  }
}

const words = computed(() => editor.value?.storage.characterCount.words() ?? 0)
const characters = computed(() => editor.value?.storage.characterCount.characters() ?? 0)
const offTools = computed(() => !editor.value || props.disabled || source.value)
</script>

<template>
  <div data-slot="rich-editor" :aria-invalid="invalid || undefined"
    :class="cn('flex flex-col overflow-hidden rounded-xl border border-input bg-background text-foreground shadow-xs transition-[color,box-shadow] dark:bg-input/30',
      'focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50',
      invalid && 'border-destructive ring-destructive/20 dark:ring-destructive/40', disabled && 'opacity-60')"
    :style="height ? { height: `${height}px` } : undefined">
    <TooltipProvider :delay-duration="400">
      <div v-if="groups.length" role="toolbar" :aria-label="label ? `${label}: formatting` : 'Formatting'" :aria-controls="id"
        class="flex flex-wrap items-center gap-0.5 border-b px-1.5 py-1">
        <template v-for="(group, g) in groups" :key="g">
          <Separator v-if="g > 0" orientation="vertical" class="mx-1 data-[orientation=vertical]:h-5" />
          <template v-for="entry in group" :key="entry.key">
            <Tooltip v-if="entry.tool">
              <TooltipTrigger as-child>
                <Toggle size="sm" class="px-2" :model-value="entry.tool.active?.() ?? false" :aria-label="entry.tool.label"
                  :disabled="offTools || (entry.tool.can ? !entry.tool.can!() : false)" @update:model-value="entry.tool.run()">
                  <component :is="entry.tool.icon" />
                </Toggle>
              </TooltipTrigger>
              <TooltipContent>{{ entry.tool.label }}<span v-if="entry.tool.kbd" class="ms-1.5 opacity-60">{{ entry.tool.kbd }}</span></TooltipContent>
            </Tooltip>
              <Select v-if="entry.special === 'blocks'" :model-value="block" :disabled="offTools" @update:model-value="setBlock">
                <SelectTrigger size="sm" class="h-8 w-32 border-0 bg-transparent shadow-none dark:bg-transparent" aria-label="Block"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem v-for="b in blocks" :key="b.value" :value="b.value">{{ b.label }}</SelectItem>
                </SelectContent>
              </Select>
              <Popover v-if="entry.special === 'link'" v-model:open="linkOpen">
                <Tooltip>
                  <TooltipTrigger as-child>
                    <PopoverTrigger as-child>
                      <Toggle size="sm" class="px-2" :model-value="is('link')" :disabled="offTools" aria-label="Link"><IconLink /></Toggle>
                    </PopoverTrigger>
                  </TooltipTrigger>
                  <TooltipContent>Link</TooltipContent>
                </Tooltip>
                <PopoverContent class="w-80" align="start">
                  <form class="flex gap-2" @submit.prevent="applyLink">
                    <Input v-model="linkHref" :placeholder="urlHint" aria-label="Link address" class="h-8" />
                    <Button type="submit" size="sm">{{ linkHref.trim() ? 'Apply' : 'Remove' }}</Button>
                  </form>
                </PopoverContent>
              </Popover>
              <Popover v-if="entry.special === 'image'" v-model:open="imageOpen">
                <Tooltip>
                  <TooltipTrigger as-child>
                    <PopoverTrigger as-child>
                      <Toggle size="sm" class="px-2" :model-value="false" :disabled="offTools" aria-label="Image"><IconPhoto /></Toggle>
                    </PopoverTrigger>
                  </TooltipTrigger>
                  <TooltipContent>Image</TooltipContent>
                </Tooltip>
                <PopoverContent class="w-80" align="start">
                  <form class="flex flex-col gap-2" @submit.prevent="applyImage">
                    <Input v-model="imageSrc" :placeholder="urlHint" aria-label="Image address" class="h-8" />
                    <Input v-model="imageAlt" placeholder="What it shows" aria-label="Image description" class="h-8" />
                    <Button type="submit" size="sm" class="self-end" :disabled="!imageSrc.trim()">Insert</Button>
                  </form>
                </PopoverContent>
              </Popover>
              <Dropdown v-if="entry.special === 'table'" :items="tableItems" :disabled="offTools">
                <Toggle size="sm" class="px-2" :model-value="inTable" :disabled="offTools" aria-label="Table"><IconTable /></Toggle>
              </Dropdown>
              <Tooltip v-if="entry.special === 'code'">
                <TooltipTrigger as-child>
                  <Toggle size="sm" class="px-2" :model-value="source" :disabled="!editor || disabled" aria-label="HTML" @update:model-value="toggleSource">
                    <IconCode />
                  </Toggle>
                </TooltipTrigger>
                <TooltipContent>{{ source ? 'Back to the editor' : 'HTML' }}</TooltipContent>
              </Tooltip>
          </template>
        </template>
      </div>
    </TooltipProvider>
    <Textarea v-if="source" v-model="html" aria-label="HTML" spellcheck="false"
      class="min-h-40 flex-1 resize-none rounded-none border-0 font-mono text-xs shadow-none focus-visible:ring-0 dark:bg-transparent" />
    <EditorContent v-show="!source" :editor="editor" class="min-h-0 flex-1 cursor-text overflow-auto text-sm [&>div]:min-h-full"
      :class="!height && 'min-h-40'" />
    <div v-if="statusbar" class="flex justify-end gap-3 border-t px-3 py-1 text-xs text-muted-foreground tabular-nums" aria-live="polite">
      <span>{{ words }} {{ words === 1 ? 'word' : 'words' }}</span><span>{{ characters }} characters</span>
    </div>
  </div>
</template>
