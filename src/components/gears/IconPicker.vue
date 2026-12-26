<script setup lang="ts">
// Chooses one of Tabler's icons, by name: a field showing the chosen icon that opens a panel with a
// search and a grid of every icon (the list in src/data/tablerIcons.ts; only the rows in view are
// drawn). Words can come in any order ("arrow up" finds arrow-big-up); names that match exactly or
// start with the search come first. v-model is the icon's name, such as "mail", or null for none.
import { computed, nextTick, ref, watch } from 'vue'
import { IconSearch, IconX } from '@tabler/icons-vue'
import { cn } from 'cn'
import { Button } from '../ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '../ui/input-group'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import Icon from './Icon.vue'
import { useField } from '../../composables/useField'
import { tablerIcons } from '../../data/tablerIcons'

const props = withDefaults(defineProps<{
  placeholder?: string
  clearable?: boolean
  /** The most icons a search shows. */
  limit?: number
  disabled?: boolean
  invalid?: boolean
  id?: string
  class?: string
}>(), { placeholder: 'Choose an icon', clearable: true })
const model = defineModel<string | null | undefined>()
const field = useField(props)

const open = ref(false)
const query = ref('')
const found = computed(() => {
  const words = query.value.trim().toLowerCase().split(/[\s-]+/).filter(Boolean)
  if (!words.length) return tablerIcons as readonly string[]
  const term = words.join('-')
  const hits = tablerIcons.filter(name => words.every(w => name.includes(w)))
  const rank = (name: string) => name === term ? 0 : name.startsWith(term) ? 1 : name.includes(term) ? 2 : 3
  const sorted = hits.sort((a, b) => rank(a) - rank(b) || a.length - b.length)
  return props.limit ? sorted.slice(0, props.limit) : sorted
})

// The grid draws only the rows in view.
const columns = 8
const rowHeight = 40
const viewport = 288
const scroller = ref<HTMLElement>()
const top = ref(0)
const rows = computed(() => Math.ceil(found.value.length / columns))
const first = computed(() => Math.max(0, Math.floor(top.value / rowHeight) - 2))
const last = computed(() => Math.min(rows.value, Math.ceil((top.value + viewport) / rowHeight) + 2))
const visible = computed(() => found.value.slice(first.value * columns, last.value * columns))
watch(query, () => { top.value = 0; scroller.value?.scrollTo({ top: 0 }) })
watch(open, async isOpen => {
  if (!isOpen) { query.value = ''; return }
  await nextTick()
  const at = model.value ? found.value.indexOf(model.value) : -1
  if (at > 0 && scroller.value) scroller.value.scrollTop = Math.floor(at / columns) * rowHeight - viewport / 2
})

function choose(name: string) {
  model.value = name
  open.value = false
}
</script>

<template>
  <Popover v-model:open="open">
    <div :class="cn('relative flex w-full items-center', props.class)">
      <PopoverTrigger as-child>
        <Button variant="outline" v-bind="field.attrs.value" :disabled="disabled"
          :class="cn('w-full justify-start bg-input/30 font-normal', !model && 'text-muted-foreground', clearable && model && 'pr-9')">
          <Icon v-if="model" :name="model" :size="16" />
          <span class="truncate">{{ model || placeholder }}</span>
        </Button>
      </PopoverTrigger>
      <button v-if="clearable && model && !disabled" type="button" aria-label="Clear"
        class="absolute right-2.5 flex size-5 items-center justify-center rounded-full text-muted-foreground hover:text-foreground" @click="model = null">
        <IconX class="size-3.5" />
      </button>
    </div>
    <PopoverContent class="w-[22rem] p-2" align="start">
      <InputGroup class="mb-2">
        <InputGroupAddon><IconSearch /></InputGroupAddon>
        <InputGroupInput v-model="query" placeholder="Search 7,000 icons" aria-label="Search icons" autofocus />
        <InputGroupAddon align="inline-end" class="text-xs text-muted-foreground tabular-nums">{{ found.length.toLocaleString() }}</InputGroupAddon>
      </InputGroup>
      <div ref="scroller" class="relative overflow-y-auto" :style="{ height: `${viewport}px` }" @scroll="top = ($event.target as HTMLElement).scrollTop">
        <p v-if="!found.length" class="py-8 text-center text-sm text-muted-foreground">No icon has that name</p>
        <div :style="{ height: `${rows * rowHeight}px` }">
          <div role="listbox" aria-label="Icons" class="absolute inset-x-0 grid" :style="{ top: `${first * rowHeight}px`, gridTemplateColumns: `repeat(${columns}, 1fr)` }">
            <button v-for="name in visible" :key="name" type="button" role="option" :aria-selected="name === model" :title="name" :aria-label="name"
              :class="cn('flex items-center justify-center rounded-lg hover:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none', name === model && 'bg-primary text-primary-foreground hover:bg-primary')"
              :style="{ height: `${rowHeight}px` }" @click="choose(name)">
              <Icon :name="name" :size="20" />
            </button>
          </div>
        </div>
      </div>
    </PopoverContent>
  </Popover>
</template>
