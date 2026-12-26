<script setup lang="ts">
// A line with a label on it, at the start, center or end: "or", a section's name, a date in a list.
// For a plain line, use Separator.
import { Separator } from '../ui/separator'
import { cn } from '../../lib/utils'

withDefaults(defineProps<{
  label?: string
  align?: 'start' | 'center' | 'end'
  class?: string
}>(), { align: 'center' })
</script>

<template>
  <div :class="cn('flex items-center gap-3 text-xs text-muted-foreground', $props.class)" data-slot="labeled-separator">
    <Separator v-if="align !== 'start'" class="flex-1" />
    <span class="shrink-0"><slot>{{ label }}</slot></span>
    <Separator v-if="align !== 'end'" class="flex-1" />
  </div>
</template>
