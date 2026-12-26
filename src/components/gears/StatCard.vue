<script setup lang="ts">
// A figure on an overview page, on a Card: label, value, a line under it, and an icon in a tinted
// square. A `trend` (the change, in percent) shows beside the value, green when it's good: up,
// unless `trend-good` is 'down' (costs, errors). `sparkline` draws the recent values under it.
// `loading` holds skeletons where the value and trend go; `clickable` makes the card a button that
// emits `click` (Enter and Space too).
import { computed } from 'vue'
import { IconMinus, IconTrendingDown, IconTrendingUp } from '@tabler/icons-vue'
import { cn } from 'cn'
import { Card, CardContent } from '../ui/card'
import { Skeleton } from '../ui/skeleton'
import AnyIcon from './internal/AnyIcon.vue'
import Sparkline from './Sparkline.vue'
import type { IconRef, StatusColor } from '../../types'

const props = withDefaults(defineProps<{
  label: string
  value: string | number
  detail?: string
  icon?: IconRef
  color?: StatusColor
  trend?: number | null
  trendLabel?: string
  trendGood?: 'up' | 'down'
  sparkline?: number[]
  sparklineType?: 'line' | 'bar'
  loading?: boolean
  clickable?: boolean
}>(), { color: 'primary', trendGood: 'up', sparklineType: 'line' })

const emit = defineEmits<{ click: [event: MouseEvent | KeyboardEvent] }>()
const press = (event: MouseEvent | KeyboardEvent) => { if (props.clickable) emit('click', event) }

const trendText = computed(() => props.trend == null ? '' : `${Math.abs(Math.round(props.trend * 10) / 10)}%`)
const trendClass = computed(() => !props.trend ? 'text-muted-foreground' : (props.trend > 0) === (props.trendGood === 'up') ? 'text-success' : 'text-destructive')
const tints: Record<StatusColor, string> = {
  primary: 'bg-primary/10 text-primary', neutral: 'bg-muted text-muted-foreground', success: 'bg-success/10 text-success',
  warning: 'bg-warning/10 text-warning', error: 'bg-destructive/10 text-destructive', info: 'bg-info/10 text-info'
}
</script>

<template>
  <Card data-slot="stat-card" :role="clickable ? 'button' : undefined" :tabindex="clickable ? 0 : undefined" :aria-busy="loading || undefined"
    :class="cn('gap-0 py-0', clickable && 'cursor-pointer transition-shadow outline-none hover:shadow-md focus-visible:ring-3 focus-visible:ring-ring/50')"
    @click="press" @keydown.enter.prevent="press" @keydown.space.prevent="press">
    <CardContent class="grid gap-3 p-5">
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <div class="text-sm text-muted-foreground">{{ label }}</div>
          <Skeleton v-if="loading" class="mt-2 h-8 w-28" aria-label="Loading" />
          <div v-else class="mt-1 flex flex-wrap items-baseline gap-2">
            <div class="font-heading text-2xl font-semibold tabular-nums">{{ value }}</div>
            <span v-if="trend != null" :class="cn('inline-flex items-center gap-1 text-sm font-medium', trendClass)" :title="trendLabel">
              {{ trendText }}
              <IconMinus v-if="!trend" class="size-4" /><IconTrendingUp v-else-if="trend > 0" class="size-4" /><IconTrendingDown v-else class="size-4" />
            </span>
          </div>
          <div v-if="detail || trendLabel || $slots.detail" class="mt-1 text-xs text-muted-foreground">
            <slot name="detail">{{ detail ?? trendLabel }}</slot>
          </div>
        </div>
        <div v-if="icon" :class="cn('flex size-10 shrink-0 items-center justify-center rounded-xl [&_svg]:size-5', tints[color])">
          <AnyIcon :icon="icon" />
        </div>
      </div>
      <Sparkline v-if="sparkline?.length && !loading" :values="sparkline" :type="sparklineType" :color="color" :width="240" :height="36"
        class="w-full" :label="`${label}: recent values`" preserveAspectRatio="none" />
    </CardContent>
  </Card>
</template>
