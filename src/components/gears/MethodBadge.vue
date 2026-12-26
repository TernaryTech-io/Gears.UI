<script setup lang="ts">
// An HTTP method as a badge, each in its own color: GET info, POST success, PUT warning, PATCH
// primary, DELETE destructive, others outline. The name is always shown, so the color only helps.
// Monospaced and of one width, so paths beside a column of them line up.
import { computed } from 'vue'
import { Badge, type BadgeVariants } from '../ui/badge'
import { cn } from '../../lib/utils'

const props = defineProps<{ method: string; class?: string }>()

const variants: Record<string, BadgeVariants['variant']> = {
  GET: 'info', POST: 'success', PUT: 'warning', PATCH: 'secondary', DELETE: 'destructive'
}

const name = computed(() => props.method.toUpperCase())
</script>

<template>
  <Badge :variant="variants[name] ?? 'outline'" :class="cn('w-16 font-mono', name === 'PATCH' && 'bg-primary/10 text-primary', props.class)">
    {{ name }}
  </Badge>
</template>
