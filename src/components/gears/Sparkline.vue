<script setup lang="ts">
// A tiny chart in a line of text or a stat card, drawn as SVG: a line (with a soft fill under it),
// bars, or a circle for one percentage (the first value, 0 to 100). `color` is a status color or any
// CSS color; by default it's the text's. `spot` marks the last, highest or lowest value.
import { computed } from 'vue'
import type { StatusColor } from '../../types'

const props = withDefaults(defineProps<{
  values: number[]
  type?: 'line' | 'bar' | 'circle'
  color?: StatusColor | string
  width?: number
  height?: number
  spot?: 'none' | 'last' | 'max' | 'min'
  label?: string
}>(), { type: 'line', width: 64, height: 24, spot: 'none' })

const statuses: Record<string, string> = {
  primary: 'var(--primary)', neutral: 'var(--muted-foreground)', success: 'var(--success)', warning: 'var(--warning)', error: 'var(--destructive)', info: 'var(--info)'
}
const stroke = computed(() => props.color ? statuses[props.color] ?? props.color : 'currentColor')
const pad = 2
const points = computed(() => {
  const v = props.values.filter(Number.isFinite)
  if (!v.length) return []
  const min = Math.min(...v, props.type === 'bar' ? 0 : Infinity)
  const max = Math.max(...v)
  const span = max - min || 1
  const step = v.length > 1 ? (props.width - pad * 2) / (v.length - 1) : 0
  return v.map((value, i) => ({ x: pad + i * step, y: props.height - pad - ((value - min) / span) * (props.height - pad * 2), value }))
})
const line = computed(() => points.value.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(''))
const area = computed(() => points.value.length > 1
  ? `${line.value}L${points.value.at(-1)!.x.toFixed(1)},${props.height}L${points.value[0]!.x.toFixed(1)},${props.height}Z` : '')
const bars = computed(() => {
  const v = props.values.filter(Number.isFinite)
  const max = Math.max(...v, 0) || 1
  const gap = 1.5
  const w = Math.max(1, (props.width - gap * (v.length - 1)) / v.length)
  return v.map((value, i) => { const h = Math.max(1, (Math.max(value, 0) / max) * props.height); return { x: i * (w + gap), y: props.height - h, w, h } })
})
const spotAt = computed(() => {
  const p = points.value
  if (props.spot === 'none' || !p.length) return null
  if (props.spot === 'last') return p.at(-1)!
  return p.reduce((best, q) => (props.spot === 'max' ? q.value > best.value : q.value < best.value) ? q : best)
})
const percent = computed(() => Math.min(100, Math.max(0, props.values[0] ?? 0)))
const ring = computed(() => {
  const r = Math.min(props.width, props.height) / 2 - 2
  return { r, c: 2 * Math.PI * r }
})
</script>

<template>
  <svg data-slot="sparkline" :width="type === 'circle' ? height : width" :height="height" :viewBox="type === 'circle' ? `0 0 ${height} ${height}` : `0 0 ${width} ${height}`"
    role="img" :aria-label="label ?? (type === 'circle' ? `${percent}%` : `Trend: ${values.join(', ')}`)" class="inline-block shrink-0 overflow-visible align-middle"
    :style="{ color: stroke }">
    <template v-if="type === 'line'">
      <path v-if="area" :d="area" fill="currentColor" opacity="0.12" />
      <path :d="line" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
      <circle v-if="spotAt" :cx="spotAt.x" :cy="spotAt.y" r="2" fill="currentColor" />
    </template>
    <template v-else-if="type === 'bar'">
      <rect v-for="(b, i) in bars" :key="i" :x="b.x" :y="b.y" :width="b.w" :height="b.h" rx="1" fill="currentColor" />
    </template>
    <template v-else>
      <circle :cx="height / 2" :cy="height / 2" :r="ring.r" fill="none" stroke="currentColor" stroke-width="3" opacity="0.15" />
      <circle :cx="height / 2" :cy="height / 2" :r="ring.r" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"
        :stroke-dasharray="`${(percent / 100) * ring.c} ${ring.c}`" :transform="`rotate(-90 ${height / 2} ${height / 2})`" />
    </template>
  </svg>
</template>
