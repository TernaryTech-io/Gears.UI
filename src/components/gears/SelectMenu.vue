<script setup lang="ts" generic="T, M extends boolean = false">
// A choice from a list, from data. Items are values or { label, value, group, description, icon }
// objects; grouped items are listed under their group's name, and values keep their type (a number
// stays a number). Plain, it's shadcn-vue's Select. `searchable` adds a search (shadcn-vue's
// Combobox), for long lists; `multiple` picks several (v-model is an array), and has the search too. The search filters the
// items; with `filter` off, the caller searches instead (v-model:search, showing `loading`
// meanwhile) and passes what it found. `clearable` adds a way back to nothing chosen.
import { computed, reactive, ref, useAttrs, watch } from 'vue'
import { IconCheck, IconChevronDown, IconX } from '@tabler/icons-vue'
import { cn } from 'cn'
import { Badge } from '../ui/badge'
import {
  Combobox, ComboboxAnchor, ComboboxEmpty, ComboboxGroup, ComboboxInput, ComboboxItem, ComboboxItemIndicator, ComboboxList,
  ComboboxViewport
} from '../ui/combobox'
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '../ui/select'
import { Spinner } from '../ui/spinner'
import AnyIcon from './internal/AnyIcon.vue'
import { useField } from '../../composables/useField'
import { grouped, toOptions } from '../../lib/options'
import type { SelectOption } from '../../types'

const props = withDefaults(defineProps<{
  items: (T | SelectOption<T>)[]
  multiple?: M
  placeholder?: string
  searchable?: boolean
  searchPlaceholder?: string
  /** Filter the items by the search; off, the caller does (v-model:search). */
  filter?: boolean
  loading?: boolean
  clearable?: boolean
  empty?: string
  size?: 'sm' | 'default'
  disabled?: boolean
  invalid?: boolean
  id?: string
  class?: string
}>(), { placeholder: 'Choose…', searchPlaceholder: 'Search…', filter: true, empty: 'No matches', size: 'default' })

// One value, or with `multiple` an array of them (M follows the prop, so a handler is typed to match).
type Value = M extends true ? T[] : T | null | undefined
const model = defineModel<Value>()
const query = defineModel<string>('search', { default: '' })
const field = useField(props)

// Its label (aria-label, aria-labelledby) names the button that opens it, the combobox; the rest of what's given goes on the root.
defineOptions({ inheritAttrs: false })
const attrs = useAttrs()
const naming = new Set(['aria-label', 'aria-labelledby'])
const controlAttrs = () => ({ ...field.attrs.value, ...Object.fromEntries(Object.entries(attrs).filter(([k]) => naming.has(k))) })
const rootAttrs = () => Object.fromEntries(Object.entries(attrs).filter(([k]) => !naming.has(k)))

const options = computed(() => toOptions(props.items))
const same = (a: unknown, b: unknown) => Object.is(a, b) || (typeof a === 'object' && a !== null && JSON.stringify(a) === JSON.stringify(b))

// Labels of every value seen, so chosen ones keep theirs when a search (filter off) leaves them out.
const seen = reactive(new Map<unknown, SelectOption<T>>()) as Map<unknown, SelectOption<T>>
watch(options, list => { for (const option of list) seen.set(option.value, option) }, { immediate: true })
const optionOf = (value: unknown) => options.value.find(o => same(o.value, value)) ?? [...seen.values()].find(o => same(o.value, value))

// A generic prop isn't cast to a boolean, so a bare `multiple` arrives as ''.
const many = computed(() => props.multiple === true || (props.multiple as unknown) === '')
const combobox = computed(() => props.searchable || many.value)

// Select: options by position, as strings.
const selectValue = computed({
  get: () => {
    const i = options.value.findIndex(o => same(o.value, model.value))
    return i < 0 ? '' : String(i)
  },
  set: (value: string) => { model.value = (value === '' ? null : options.value[Number(value)]?.value) as Value }
})

// Combobox: the values themselves, but for '', which Reka keeps for "nothing chosen": an item worth '' (such as a
// "None" first in the list) stands in as EMPTY.
const EMPTY = '\u0000gears-select-empty'
const toItem = (value: unknown) => value === '' ? EMPTY : value
const fromItem = (value: unknown) => value === EMPTY ? '' : value
const chosen = computed<T[]>(() => many.value ? (Array.isArray(model.value) ? model.value as T[] : []) : model.value == null ? [] : [model.value as T])
const comboValue = computed({
  get: () => (many.value ? chosen.value.map(toItem) : model.value == null ? undefined : toItem(model.value)) as never,
  set: (value: unknown) => { model.value = (Array.isArray(value) ? value.map(fromItem) : fromItem(value)) as Value }
})
const shown = computed(() => {
  const term = query.value.trim().toLowerCase()
  if (!props.filter || !term) return options.value
  return options.value.filter(o => o.label.toLowerCase().includes(term) || o.description?.toLowerCase().includes(term))
})
const open = ref(false)

function clear() {
  model.value = (many.value ? [] : null) as Value
}
function unchoose(value: T) {
  model.value = chosen.value.filter(v => !same(v, value)) as Value
}

const trigger = 'border-input bg-input/30 dark:hover:bg-input/50 focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 gap-1.5 rounded-4xl border px-3 text-sm transition-colors focus-visible:ring-3 aria-invalid:ring-3 flex w-full min-w-0 items-center outline-none disabled:cursor-not-allowed disabled:opacity-50 [&_svg]:shrink-0 [&_svg:not([class*=size-])]:size-4'
</script>

<template>
  <!-- Plain: shadcn-vue's Select -->
  <div v-if="!combobox" v-bind="rootAttrs()" :class="cn('relative flex w-full items-center', props.class)">
    <Select v-model="selectValue" :disabled="disabled">
      <SelectTrigger v-bind="controlAttrs()" :size="size" :class="cn('w-full', clearable && model != null && 'pr-9')">
        <SelectValue :placeholder="placeholder" />
      </SelectTrigger>
      <SelectContent>
        <template v-for="run in grouped(options)" :key="run.group">
          <SelectGroup>
            <SelectLabel v-if="run.group">{{ run.group }}</SelectLabel>
            <SelectItem v-for="option in run.options" :key="options.indexOf(option)" :value="String(options.indexOf(option))" :disabled="option.disabled">
              <AnyIcon v-if="option.icon" :icon="option.icon" class="text-muted-foreground" />
              {{ option.label }}
            </SelectItem>
          </SelectGroup>
        </template>
      </SelectContent>
    </Select>
    <button v-if="clearable && model != null && !disabled" type="button" aria-label="Clear"
      class="absolute right-8 flex size-5 items-center justify-center rounded-full text-muted-foreground hover:text-foreground" @click="clear">
      <IconX class="size-3.5" />
    </button>
  </div>

  <!-- Searchable or several: shadcn-vue's Combobox -->
  <Combobox v-else v-bind="rootAttrs()" v-model="comboValue" v-model:open="open" :multiple="many" :by="same" :disabled="disabled" ignore-filter
    :reset-search-term-on-select="!many" :class="cn('w-full', props.class)">
    <!-- Gears' own button opens it: Reka's trigger would name it "Show popup", over the field's label. -->
    <ComboboxAnchor as-child>
        <button type="button" v-bind="controlAttrs()" :data-size="size" aria-haspopup="listbox" :aria-expanded="open" :disabled="disabled"
          @click="open = !open" @keydown.down.prevent="open = true" :class="cn(trigger, size === 'sm' ? 'min-h-8' : 'min-h-9', many && chosen.length ? 'py-1 pl-1.5' : 'py-1.5')">
          <span v-if="!chosen.length" class="flex-1 truncate text-left text-muted-foreground">{{ placeholder }}</span>
          <span v-else-if="!many" class="flex min-w-0 flex-1 items-center gap-1.5 text-left">
            <AnyIcon v-if="optionOf(chosen[0])?.icon" :icon="optionOf(chosen[0])!.icon!" class="text-muted-foreground" />
            <span class="truncate">{{ optionOf(chosen[0])?.label ?? String(chosen[0]) }}</span>
          </span>
          <span v-else class="flex min-w-0 flex-1 flex-wrap gap-1">
            <Badge v-for="value in chosen" :key="String(value)" variant="secondary" class="gap-0.5 pr-1">
              {{ optionOf(value)?.label ?? String(value) }}
              <span role="button" tabindex="-1" :aria-label="`Remove ${optionOf(value)?.label ?? value}`" class="rounded-full hover:text-foreground"
                @click.stop="unchoose(value)" @pointerdown.stop><IconX class="size-3" /></span>
            </Badge>
          </span>
          <span v-if="clearable && chosen.length && !disabled" role="button" tabindex="-1" aria-label="Clear"
            class="flex size-5 items-center justify-center rounded-full text-muted-foreground hover:text-foreground" @click.stop="clear" @pointerdown.stop>
            <IconX class="size-3.5" />
          </span>
          <IconChevronDown class="text-muted-foreground" />
        </button>
    </ComboboxAnchor>
    <ComboboxList class="min-w-(--reka-combobox-trigger-width)">
      <!-- The search starts empty, not with the chosen value (Reka fills it in), which may be no option's label. -->
      <ComboboxInput v-model="query" :placeholder="searchPlaceholder" :display-value="() => ''" auto-focus />
      <ComboboxViewport class="max-h-60 p-1">
        <div v-if="loading" class="flex items-center justify-center gap-2 py-4 text-sm text-muted-foreground"><Spinner />Searching…</div>
        <template v-else>
          <ComboboxEmpty class="py-4 text-center text-sm text-muted-foreground">{{ empty }}</ComboboxEmpty>
          <ComboboxGroup v-for="run in grouped(shown)" :key="run.group" :heading="run.group || undefined">
            <ComboboxItem v-for="option in run.options" :key="String(option.value)" :value="toItem(option.value) as never" :disabled="option.disabled">
              <AnyIcon v-if="option.icon" :icon="option.icon" class="text-muted-foreground" />
              <span class="flex min-w-0 flex-col">
                <span class="truncate">{{ option.label }}</span>
                <span v-if="option.description" class="truncate text-xs text-muted-foreground">{{ option.description }}</span>
              </span>
              <ComboboxItemIndicator class="absolute right-3"><IconCheck /></ComboboxItemIndicator>
            </ComboboxItem>
          </ComboboxGroup>
        </template>
      </ComboboxViewport>
    </ComboboxList>
  </Combobox>
</template>
