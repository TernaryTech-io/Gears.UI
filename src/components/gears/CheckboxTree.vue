<script setup lang="ts" generic="T">
// Checkboxes in a tree: a parent is checked when all its children are, partly checked (a dash) when
// some are, and checking it checks them all. Parents fold and open with their chevron (`collapsible`;
// all open at first unless `collapsed`). v-model is the checked leaves' values.
import { computed, reactive } from 'vue'
import { IconChevronRight } from '@tabler/icons-vue'
import { cn } from 'cn'
import { Checkbox } from '../ui/checkbox'
import { useField } from '../../composables/useField'
import type { CheckboxTreeItem } from '../../types'

const props = defineProps<{
  items: CheckboxTreeItem<T>[]
  collapsible?: boolean
  collapsed?: boolean
  disabled?: boolean
  label?: string
  id?: string
}>()
const model = defineModel<T[]>({ default: () => [] })
const field = useField(props)

const leaves = (item: CheckboxTreeItem<T>): CheckboxTreeItem<T>[] => item.children?.length ? item.children.flatMap(leaves) : [item]
const has = (value: T) => model.value.some(v => Object.is(v, value))

function state(item: CheckboxTreeItem<T>): boolean | 'indeterminate' {
  const all = leaves(item).filter(leaf => !leaf.disabled)
  const on = all.filter(leaf => has(leaf.value)).length
  return on === 0 ? false : on === all.length ? true : 'indeterminate'
}
function set(item: CheckboxTreeItem<T>, checked: boolean) {
  const values = leaves(item).filter(leaf => !leaf.disabled).map(leaf => leaf.value)
  const others = model.value.filter(v => !values.some(x => Object.is(x, v)))
  model.value = checked ? [...others, ...values] : others
}

// The parents folded, by position in the tree.
const folded = reactive(new Set<string>())
if (props.collapsed) {
  const walk = (items: CheckboxTreeItem<T>[], path: string) => items.forEach((item, i) => {
    if (item.children?.length) { folded.add(`${path}${i}`); walk(item.children, `${path}${i}.`) }
  })
  walk(props.items, '')
}
interface Row { item: CheckboxTreeItem<T>; depth: number; path: string }
const rows = computed(() => {
  const list: Row[] = []
  const walk = (items: CheckboxTreeItem<T>[], depth: number, path: string) => items.forEach((item, i) => {
    const at = `${path}${i}`
    list.push({ item, depth, path: at })
    if (item.children?.length && !(props.collapsible && folded.has(at))) walk(item.children, depth + 1, `${at}.`)
  })
  walk(props.items, 0, '')
  return list
})
const fold = (path: string) => folded.has(path) ? folded.delete(path) : folded.add(path)
</script>

<template>
  <div role="group" :aria-label="label" :aria-describedby="field.describedBy.value" class="flex flex-col gap-0.5">
    <div v-for="row in rows" :key="row.path" class="flex h-8 items-center gap-2" :style="{ paddingInlineStart: `${row.depth * 1.5}rem` }">
      <button v-if="collapsible && row.item.children?.length" type="button" :aria-label="folded.has(row.path) ? 'Open' : 'Close'"
        :aria-expanded="!folded.has(row.path)" class="-ml-1 flex size-5 items-center justify-center rounded-sm text-muted-foreground hover:bg-accent"
        @click="fold(row.path)">
        <IconChevronRight :class="cn('size-4 transition-transform', !folded.has(row.path) && 'rotate-90')" />
      </button>
      <span v-else-if="collapsible" class="-ml-1 size-5" aria-hidden="true" />
      <Checkbox :id="`${field.id.value}-${row.path}`" :model-value="state(row.item)" :disabled="disabled || row.item.disabled"
        @update:model-value="set(row.item, $event === true)" />
      <label :for="`${field.id.value}-${row.path}`" :class="cn('text-sm', row.item.children?.length && 'font-medium', (disabled || row.item.disabled) && 'opacity-50')">
        {{ row.item.label }}
      </label>
    </div>
  </div>
</template>
