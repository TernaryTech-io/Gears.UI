<script setup lang="ts">
// Labels and their values, for detail panels and summaries, in a grid that fits as many columns as
// there's room for (each at least `item-width`), or `cols` of them. `horizontal` puts each label
// beside its value (`label-width` wide). The pairs come from `items` (a slot named by an item's
// `key` draws its value; `copy` adds a copy button) or from DataListItem children. It's a
// description list, so screen readers keep each label with its value.
import { computed } from 'vue'
import { cn } from 'cn'
import DataListItem from './DataListItem.vue'
import type { DataListEntry as Item } from '../../types'

const props = withDefaults(defineProps<{
  items?: Item[]
  horizontal?: boolean
  cols?: 1 | 2 | 3 | 4
  itemWidth?: string
  labelWidth?: string
  gap?: string
}>(), { itemWidth: '15rem', labelWidth: '10rem', gap: '1.5rem' })

const style = computed(() => ({
  gap: props.gap,
  '--data-list-label': props.labelWidth,
  gridTemplateColumns: props.cols ? undefined : `repeat(auto-fill, minmax(min(${props.itemWidth}, 100%), 1fr))`
}))
const colClass = computed(() => props.cols ? ({ 1: 'grid-cols-1', 2: 'grid-cols-1 sm:grid-cols-2', 3: 'grid-cols-1 sm:grid-cols-3', 4: 'grid-cols-2 lg:grid-cols-4' })[props.cols] : '')
</script>

<template>
  <dl data-slot="data-list" :data-horizontal="horizontal || undefined" :class="cn('group/data-list grid', colClass)" :style="style">
    <template v-for="(item, i) in items ?? []" :key="item.key ?? `${i}-${item.label}`">
      <DataListItem v-if="item.key && $slots[item.key]" :label="item.label" :copy="item.copy">
        <slot :name="item.key" :item="item" />
      </DataListItem>
      <DataListItem v-else :label="item.label" :value="item.value" :copy="item.copy" />
    </template>
    <slot />
  </dl>
</template>
