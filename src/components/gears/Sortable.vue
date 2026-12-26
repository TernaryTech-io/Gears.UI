<script setup lang="ts" generic="T">
// A list whose items can be dragged into a new order, with SortableJS. v-model is the array; the
// `item` slot draws each item. With `handle`, items drag only by an element with the
// `sortable-handle` class (drawn in the slot; SortableHandle is one). `tag` and `itemTag` choose the
// elements, such as "div" and "div" (the default) or "ul" and "li". `sort` reports each move.
// SortableJS loads on first use.
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type SortableType from 'sortablejs'
import { cn } from 'cn'
import { loadSortable } from '../../lib/sortable'

const props = withDefaults(defineProps<{
  itemKey?: string | ((item: T) => string | number)
  tag?: string
  itemTag?: string
  itemClass?: string
  handle?: boolean
  disabled?: boolean
  animation?: number
}>(), { tag: 'div', itemTag: 'div', animation: 150 })

const model = defineModel<T[]>({ default: () => [] })
const emit = defineEmits<{ sort: [move: { from: number; to: number }] }>()
defineSlots<{ item?(scope: { item: T; index: number }): unknown }>()

const list = ref<HTMLElement>()
let sortable: SortableType | null = null

const keyOf = (item: T, index: number) => typeof props.itemKey === 'function' ? props.itemKey(item)
  : props.itemKey ? (item as Record<string, string | number>)[props.itemKey]! : index

onMounted(async () => {
  const Sortable = await loadSortable()
  if (!list.value) return
  sortable = new Sortable(list.value, {
    animation: props.animation,
    handle: props.handle ? '.sortable-handle' : undefined,
    disabled: props.disabled,
    ghostClass: 'gears-sortable-ghost',
    chosenClass: 'gears-sortable-chosen',
    onEnd: ({ oldIndex, newIndex, item, from }) => {
      if (oldIndex == null || newIndex == null || oldIndex === newIndex) return
      // SortableJS moved the element; put it back and let Vue move it, so its list stays right.
      from.removeChild(item)
      from.insertBefore(item, from.children[oldIndex] ?? null)
      const next = [...model.value]
      next.splice(newIndex, 0, ...next.splice(oldIndex, 1))
      model.value = next
      emit('sort', { from: oldIndex, to: newIndex })
    }
  })
})

watch(() => props.disabled, disabled => sortable?.option('disabled', !!disabled))
onBeforeUnmount(() => sortable?.destroy())
</script>

<template>
  <component :is="tag" ref="list" data-slot="sortable" :data-handles="handle || undefined">
    <component :is="itemTag" v-for="(item, index) in model" :key="keyOf(item, index)"
      :class="cn(!handle && !disabled && 'cursor-grab active:cursor-grabbing', itemClass)">
      <slot name="item" :item="item" :index="index" />
    </component>
  </component>
</template>
