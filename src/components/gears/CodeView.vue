<script setup lang="ts">
// Code to read and copy, not to edit, on shadcn-vue's Code Block with Shiki's highlighting (loaded
// on first use). Give `code` with its `language` (json, yaml, sql, … as Code Block lists them;
// `text` for none), or a `value` to show as JSON. Lines wrap unless `wrap` is off; `max-height`
// caps it with a scroll; `line-numbers` numbers them. A `title` (or the `title` slot) gives it a
// header with the copy button and any `actions`; without one the copy button sits in the corner.
import { computed, useSlots } from 'vue'
import { cn } from 'cn'
import { CodeBlock, CodeBlockActions, CodeBlockContent, CodeBlockHeader, CodeBlockLine, CodeBlockTitle, CodeBlockToken, useHighlightedCode } from '../ui/code-block'
import CopyButton from './CopyButton.vue'

const props = withDefaults(defineProps<{
  code?: string
  /** Shown as JSON, indented by two spaces; `code` wins when both are given. */
  value?: unknown
  language?: string
  title?: string
  /** The block's name for screen readers, when there's no title. */
  label?: string
  wrap?: boolean
  copy?: boolean
  lineNumbers?: boolean
  maxHeight?: string
  size?: 'default' | 'sm'
}>(), { language: 'json', wrap: true, copy: true, size: 'default' })

defineEmits<{ copied: [] }>()
const slots = useSlots()

const text = computed(() => props.code ?? (props.value === undefined ? '' : JSON.stringify(props.value, null, 2) ?? ''))
const language = computed(() => props.code === undefined && props.value !== undefined ? 'json' : props.language)
const lines = useHighlightedCode(text, language)
const header = computed(() => !!props.title || !!slots.title || !!slots.actions)
</script>

<template>
  <CodeBlock data-slot="code-view" :size="size" class="bg-muted/40">
    <CodeBlockHeader v-if="header">
      <CodeBlockTitle><slot name="title">{{ title }}</slot></CodeBlockTitle>
      <CodeBlockActions>
        <slot name="actions" />
        <CopyButton v-if="copy" :text="text" icon-only variant="ghost" size="icon-xs" label="Copy" @copied="$emit('copied')" />
      </CodeBlockActions>
    </CodeBlockHeader>
    <div v-else-if="copy" class="absolute top-2 right-2 z-10 rounded-md bg-background/80">
      <CopyButton :text="text" icon-only variant="ghost" size="icon-xs" label="Copy" @copied="$emit('copied')" />
    </div>
    <CodeBlockContent :wrap="wrap" :line-numbers="lineNumbers" :aria-label="label ?? title" :class="cn(!header && copy && 'pr-10')"
      :style="maxHeight ? { maxHeight } : undefined">
      <CodeBlockLine v-for="(line, i) in lines" :key="i">
        <CodeBlockToken v-for="(token, j) in line" :key="j" :token="token" />
      </CodeBlockLine>
    </CodeBlockContent>
  </CodeBlock>
</template>
