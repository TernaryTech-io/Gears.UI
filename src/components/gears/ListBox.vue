<script setup lang="ts" generic="T">
// A list of choices that's always shown (not a dropdown), to choose one or, with `multiple`,
// several, on Reka UI's Listbox: arrow keys, Home and End move, Space or Enter chooses, typing
// jumps. `searchable` adds a search above it. v-model is the chosen value (null for none), or with
// `multiple` the chosen values.
import { computed, ref } from 'vue'
import { ListboxContent, ListboxFilter, ListboxGroup, ListboxGroupLabel, ListboxItem, ListboxItemIndicator, ListboxRoot } from 'reka-ui'
import { IconCheck, IconSearch } from '@tabler/icons-vue'
import { cn } from 'cn'
import { InputGroup, InputGroupAddon } from '../ui/input-group'
import AnyIcon from './internal/AnyIcon.vue'
import { useField } from '../../composables/useField'
import { grouped, toOptions } from '../../lib/options'
import type { SelectOption } from '../../types'

const props = withDefaults(defineProps<{
  items: (T | SelectOption<T>)[]
  multiple?: boolean
  searchable?: boolean
  searchPlaceholder?: string
  height?: string
  empty?: string
  disabled?: boolean
  invalid?: boolean
  label?: string
  id?: string
}>(), { searchPlaceholder: 'Search…', height: '16rem', empty: 'Nothing to choose' })

const model = defineModel<T | T[] | null | undefined>()
const field = useField(props)
const query = ref('')
// With a search, Reka moves through the list from it: a click gives the focus back to it.
const search = ref<HTMLElement>()
const refocus = () => { if (props.searchable) search.value?.querySelector('input')?.focus() }

const options = computed(() => toOptions(props.items))
const shown = computed(() => {
  const term = query.value.trim().toLowerCase()
  return term ? options.value.filter(o => o.label.toLowerCase().includes(term)) : options.value
})
const same = (a: unknown, b: unknown) => Object.is(a, b) || (typeof a === 'object' && a !== null && JSON.stringify(a) === JSON.stringify(b))
const value = computed({
  get: () => (props.multiple ? (Array.isArray(model.value) ? model.value : []) : (model.value ?? undefined)) as never,
  set: (v: unknown) => { model.value = (v ?? null) as T | T[] | null }
})
</script>

<template>
  <ListboxRoot v-model="value" :multiple="multiple" :by="same" :disabled="disabled" :selection-behavior="multiple ? 'toggle' : 'replace'"
    :class="cn('flex flex-col overflow-hidden rounded-2xl border border-input bg-input/30 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50',
      field.invalid.value && 'border-destructive ring-destructive/20', disabled && 'opacity-50')">
    <div v-if="searchable" ref="search" class="border-b p-1">
      <InputGroup class="h-8 border-none bg-transparent shadow-none">
        <InputGroupAddon><IconSearch /></InputGroupAddon>
        <ListboxFilter v-model="query" :placeholder="searchPlaceholder" class="w-full bg-transparent text-sm outline-hidden" />
      </InputGroup>
    </div>
    <ListboxContent :id="field.id.value" :aria-label="label" :aria-describedby="field.describedBy.value" class="overflow-y-auto p-1 outline-hidden" :style="{ maxHeight: height }">
      <p v-if="!shown.length" class="px-3 py-4 text-center text-sm text-muted-foreground">{{ empty }}</p>
      <ListboxGroup v-for="run in grouped(shown)" :key="run.group">
        <ListboxGroupLabel v-if="run.group" class="px-3 pt-2 pb-1 text-xs font-medium text-muted-foreground">{{ run.group }}</ListboxGroupLabel>
        <ListboxItem v-for="option in run.options" :key="String(option.value)" :value="option.value as never" @click="refocus" :disabled="option.disabled"
          class="relative flex cursor-default items-center gap-2 rounded-xl py-1.5 pr-8 pl-3 text-sm outline-hidden select-none data-disabled:opacity-50 data-highlighted:bg-accent data-highlighted:text-accent-foreground data-[state=checked]:font-medium [&_svg]:size-4 [&_svg]:shrink-0">
          <AnyIcon v-if="option.icon" :icon="option.icon" class="text-muted-foreground" />
          <span class="flex min-w-0 flex-col">
            <span class="truncate">{{ option.label }}</span>
            <span v-if="option.description" class="truncate text-xs font-normal text-muted-foreground">{{ option.description }}</span>
          </span>
          <ListboxItemIndicator class="absolute right-3 text-primary"><IconCheck /></ListboxItemIndicator>
        </ListboxItem>
      </ListboxGroup>
    </ListboxContent>
  </ListboxRoot>
</template>
