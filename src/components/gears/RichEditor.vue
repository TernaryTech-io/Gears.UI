<script setup lang="ts">
// A rich text editor, on Tiptap. v-model is the HTML ('' when empty). `toolbar` is a preset (full,
// basic, minimal) or the buttons' names in groups split by "|", with HugeRTE's names, so toolbars
// saved for 0.x keep working: undo redo | blocks | bold italic underline strikethrough inlinecode |
// bullist numlist outdent indent | blockquote codesample hr | alignleft aligncenter alignright
// alignjustify | link unlink image table | removeformat code ("code" shows the HTML). `statusbar`
// counts the words. `height` fixes the editor's height in pixels (the content scrolls); without it,
// the editor grows. It follows the theme (light, dark, accent) and takes its id from a FormField.
// Tiptap loads the first time an editor is shown; a placeholder of the same size holds its place.
import { computed, onMounted, shallowRef, type Component } from 'vue'
import { Skeleton } from '../ui/skeleton'
import { useField } from '../../composables/useField'

const props = withDefaults(defineProps<{
  toolbar?: 'full' | 'basic' | 'minimal' | (string & {})
  height?: number
  placeholder?: string
  disabled?: boolean
  statusbar?: boolean
  id?: string
  invalid?: boolean
  /** The editor's accessible name, without a FormField's label. */
  label?: string
}>(), { toolbar: 'full' })
const model = defineModel<string>({ default: '' })
const emit = defineEmits<{ focus: []; blur: [] }>()
const field = useField(props)

const presets: Record<string, string> = {
  full: 'undo redo | blocks | bold italic underline | bullist numlist | link image table | code',
  basic: 'undo redo | blocks | bold italic underline | bullist numlist | link',
  minimal: 'bold italic | bullist numlist'
}
const tools = computed(() => presets[props.toolbar] ?? props.toolbar)

// Loaded once, the first time any editor is shown.
let loading: Promise<Component> | undefined
const Core = shallowRef<Component | null>(null)
onMounted(async () => { Core.value = await (loading ??= import('./internal/RichEditorCore.vue').then(m => m.default)) })
</script>

<template>
  <component :is="Core" v-if="Core" v-model="model" :toolbar="tools" :height="height" :placeholder="placeholder" :disabled="disabled" :statusbar="statusbar"
    :label="label" :id="field.id.value" :described-by="field.describedBy.value" :labelled-by="field.labelledBy.value" :invalid="field.invalid.value" @focus="emit('focus')" @blur="emit('blur')" />
  <Skeleton v-else class="rounded-xl" :style="{ height: `${height ?? 200}px` }" />
</template>
