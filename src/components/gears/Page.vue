<script setup lang="ts">
// A page's header (pretitle, title, description, and actions at its end) and body. The body is
// capped in width; `narrow` suits forms and wizards, `wide` uses the whole width. A `fill` page takes
// the height left in its frame and scrolls inside its own panels; a `flush` one also drops the
// header and padding, for work sections that bring their own panels (SectionLayout). The description
// keeps to a reading width on a wide page.
import { computed } from 'vue'
import { cn } from 'cn'
import { useShellFill, useShellPads } from '../../lib/shell'

const props = defineProps<{
  title?: string
  pretitle?: string
  description?: string
  fill?: boolean
  flush?: boolean
  wide?: boolean
  narrow?: boolean
}>()

useShellFill(() => !!(props.fill || props.flush))
// In an AppLayout, the layout pads and caps the content (by its theme's container) already.
const padded = useShellPads()

const container = computed(() => padded ? cn('w-full', props.narrow && 'mx-auto max-w-3xl') : cn('mx-auto w-full px-4 md:px-6',
  props.narrow ? 'max-w-3xl' : props.wide || props.fill ? '' : 'max-w-6xl'))
</script>

<template>
  <div :class="cn('flex min-w-0 flex-col', (fill || flush) && 'min-h-0 flex-1')">
    <slot v-if="flush" />
    <template v-else>
      <div v-if="title || $slots.header || $slots.actions" :class="cn(container, 'flex flex-wrap items-end gap-x-4 gap-y-3 pt-4 pb-6 print:hidden')">
        <div class="min-w-0 flex-1">
          <slot name="header">
            <div v-if="pretitle" class="mb-1 text-xs font-medium tracking-wide text-muted-foreground uppercase">{{ pretitle }}</div>
            <h1 class="font-heading text-2xl font-semibold tracking-tight">{{ title }}</h1>
            <p v-if="description" class="mt-1 max-w-3xl text-muted-foreground">{{ description }}</p>
          </slot>
        </div>
        <div v-if="$slots.actions" class="flex flex-wrap items-center gap-2 print:hidden">
          <slot name="actions" />
        </div>
      </div>
      <div :class="cn(container, fill ? 'flex min-h-0 flex-1 flex-col pb-4' : 'pb-8')">
        <slot />
      </div>
    </template>
  </div>
</template>
