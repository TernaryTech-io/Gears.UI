<script setup lang="ts">
// A list of short values typed one at a time, on shadcn-vue's Tags Input: Enter or a comma adds
// one, Backspace in the empty box removes the last, and pasting "a, b, c" adds three. The model is
// an array of strings; `duplicates` allows the same one twice.
import { computed } from 'vue'
import { cn } from 'cn'
import { TagsInput, TagsInputInput, TagsInputItem, TagsInputItemDelete, TagsInputItemText } from '../ui/tags-input'
import { useField } from '../../composables/useField'
import { inputLook } from '../../lib/options'

const props = defineProps<{
  placeholder?: string
  disabled?: boolean
  invalid?: boolean
  duplicates?: boolean
  max?: number
  id?: string
  class?: string
}>()
const model = defineModel<string[]>({ default: () => [] })
const field = useField(props)
const tags = computed({ get: () => model.value, set: (value: unknown[]) => { model.value = value.map(v => String(v).trim()).filter(Boolean) } })
</script>

<template>
  <TagsInput v-model="tags" :disabled="disabled" :duplicate="duplicates" :max="max" add-on-paste add-on-blur :delimiter="','"
    :aria-invalid="field.invalid.value || undefined"
    :class="cn(inputLook, 'min-h-9 gap-1.5 rounded-2xl px-1.5 py-1 shadow-none', disabled && 'opacity-50', props.class)">
    <TagsInputItem v-for="tag in tags" :key="tag" :value="tag" class="h-6 rounded-full bg-secondary pl-2 text-secondary-foreground">
      <TagsInputItemText />
      <TagsInputItemDelete class="mr-0.5 rounded-full" />
    </TagsInputItem>
    <TagsInputInput :id="field.id.value" :aria-describedby="field.describedBy.value" :placeholder="tags.length ? undefined : placeholder"
      class="min-w-24 flex-1 px-1.5" />
  </TagsInput>
</template>
