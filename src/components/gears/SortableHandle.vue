<script setup lang="ts">
// The grip a Sortable or SortableTree with `handle` drags by.
import { IconGripVertical } from '@tabler/icons-vue'
import { cn } from 'cn'
import type { HTMLAttributes } from 'vue'

const props = defineProps<{ label?: string; class?: HTMLAttributes['class'] }>()
</script>

<template>
  <span data-slot="sortable-handle" role="img" :aria-label="props.label ?? 'Drag to reorder'"
    :class="cn('sortable-handle inline-flex cursor-grab touch-none items-center text-muted-foreground hover:text-foreground active:cursor-grabbing [&_svg]:size-4', props.class)">
    <IconGripVertical />
  </span>
</template>
