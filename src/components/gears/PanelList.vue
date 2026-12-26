<script setup lang="ts" generic="T">
// A compact list of things to choose from, for a section's panel (SectionLayout): files, saved
// queries, models. An optional heading above; v-model is the chosen item's value.
import { cn } from 'cn'
import AnyIcon from './internal/AnyIcon.vue'
import type { PanelListItem } from '../../types'

defineProps<{ items: PanelListItem<T>[]; heading?: string; empty?: string }>()

const model = defineModel<T>()
const emit = defineEmits<{ select: [item: PanelListItem<T>] }>()

function choose(item: PanelListItem<T>) {
  model.value = item.value
  emit('select', item)
}
</script>

<template>
  <div data-slot="panel-list" class="flex flex-col gap-0.5 p-2">
    <div v-if="heading" data-slot="panel-list-heading" class="px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground">{{ heading }}</div>
    <p v-if="!items.length && empty" class="px-2 py-1.5 text-sm text-muted-foreground">{{ empty }}</p>
    <button v-for="(item, i) in items" :key="i" type="button" data-slot="panel-list-item" :title="item.title" :aria-current="item.value === model || undefined"
      :class="cn('flex h-8 w-full min-w-0 items-center gap-2 rounded-md px-2 text-left text-sm outline-hidden transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4 [&_svg]:shrink-0',
        item.value === model && 'bg-accent font-medium text-accent-foreground',
        item.invalid && 'text-destructive hover:text-destructive')"
      @click="choose(item)">
      <AnyIcon v-if="item.icon" :icon="item.icon" :class="cn(!item.invalid && 'text-muted-foreground')" />
      <span class="min-w-0 flex-1 truncate">{{ item.label }}</span>
      <span v-if="item.trailing" class="shrink-0 text-xs text-muted-foreground tabular-nums">{{ item.trailing }}</span>
    </button>
  </div>
</template>
