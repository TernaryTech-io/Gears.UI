<script setup lang="ts">
// Log output on a Scroll Area: one block of `text` (a build log) or `lines` with times and levels (an
// app's output). It follows the end as output arrives, unless the reader scrolls up, which turns
// v-model:follow off; scrolling back to the end turns it on again. `fill` takes the height it's
// given instead of `max-height`.
import { nextTick, onMounted, ref, watch } from 'vue'
import { useEventListener } from '@vueuse/core'
import { cn } from 'cn'
import { ScrollArea } from '../ui/scroll-area'
import type { LogLine } from '../../types'

const props = withDefaults(defineProps<{ text?: string; lines?: LogLine[]; fill?: boolean; maxHeight?: string; empty?: string }>(),
  { maxHeight: '20rem', empty: 'No output yet.' })

const follow = defineModel<boolean>('follow', { default: true })
const root = ref<HTMLElement>()
const viewport = ref<HTMLElement | null>(null)
onMounted(() => { viewport.value = root.value?.querySelector<HTMLElement>('[data-slot=scroll-area-viewport]') ?? null; toEnd() })

const levels: Record<NonNullable<LogLine['level']>, string> = { error: 'text-destructive', warning: 'text-warning', highlight: 'text-[color-mix(in_oklch,var(--primary),var(--foreground)_35%)]', muted: 'text-muted-foreground' }

function toEnd() { if (viewport.value) viewport.value.scrollTop = viewport.value.scrollHeight }
useEventListener(viewport, 'scroll', () => {
  const v = viewport.value!
  follow.value = v.scrollHeight - v.scrollTop - v.clientHeight < 24
}, { passive: true })

watch(() => [props.text, props.lines?.length, props.lines?.at(-1)], () => { if (follow.value) nextTick(toEnd) })
watch(follow, value => { if (value) nextTick(toEnd) })
</script>

<template>
  <div ref="root" data-slot="log-view" :class="cn('min-h-0 overflow-hidden rounded-xl bg-muted/60 font-mono text-xs ring-1 ring-border', fill && 'h-full')">
    <ScrollArea :class="cn(fill ? 'h-full' : '[&>[data-slot=scroll-area-viewport]]:max-h-(--log-max)')" :style="{ '--log-max': maxHeight }">
      <pre v-if="!lines" class="p-4 leading-relaxed break-words whitespace-pre-wrap">{{ text || empty }}</pre>
      <div v-else role="log" class="grid p-4 leading-relaxed">
        <p v-if="!lines.length" class="text-muted-foreground">{{ empty }}</p>
        <div v-for="(line, i) in lines" :key="line.id ?? i" class="flex gap-3">
          <span v-if="line.time" class="shrink-0 text-muted-foreground tabular-nums">{{ line.time }}</span>
          <span :class="cn('min-w-0 break-words whitespace-pre-wrap', line.level && levels[line.level])">{{ line.text }}</span>
        </div>
      </div>
    </ScrollArea>
  </div>
</template>
