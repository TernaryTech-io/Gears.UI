<script setup lang="ts">
// A world map (jsvectormap): countries shaded by `values` (a number per ISO code, such as
// { US: 120, DE: 80 }) on a scale from `colors` (two to five, low to high; the accent's tints by
// default), places as `markers`, `lines` between markers, a `legend` for the scale, and choosing
// countries (`select`, with v-model:selected). `zoom` adds zoom buttons, the wheel and dragging.
// `tooltip` can be a function of the hovered item. The map and its data load on first use, in the
// theme's colors, and follow light and dark.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { loadVectorMap } from '../../lib/vectorMap'
import { resolveColor } from '../../lib/echarts'
import type { VectorMapLine, VectorMapMarker, VectorMapTooltipItem } from '../../types'

const props = withDefaults(defineProps<{
  values?: Record<string, number>
  min?: number
  max?: number
  colors?: string[]
  markers?: VectorMapMarker[]
  lines?: VectorMapLine[]
  tooltip?: boolean | ((item: VectorMapTooltipItem) => string)
  legend?: boolean | ((value: number) => string)
  select?: 'none' | 'single' | 'multiple'
  zoom?: boolean
  label?: string
  height?: string
}>(), { values: () => ({}), colors: () => [], markers: () => [], lines: () => [], tooltip: true, legend: false, select: 'none', label: 'World map', height: '20rem' })

const selected = defineModel<string[]>('selected', { default: () => [] })
const emit = defineEmits<{ 'region-click': [code: string] }>()

const el = ref<HTMLElement>()
const holder = ref<HTMLElement>()
let map: any = null
let names: Record<string, string> = {}

const range = computed(() => {
  const v = Object.values(props.values).filter(Number.isFinite)
  return { min: props.min ?? (v.length ? Math.min(...v) : 0), max: props.max ?? (v.length ? Math.max(...v) : 0) }
})
const scale = computed(() => props.colors.length >= 2 ? props.colors
  : ['color-mix(in oklch, var(--primary) 18%, var(--muted))', 'var(--primary)'])

// A value's color: between the two colors of the scale it falls within, as rgb.
function rgbOf(color: string) {
  const m = /rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/.exec(resolveColor(el.value!, color))
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : [128, 128, 128]
}
function fills(): Record<string, string> {
  const stops = scale.value.map(rgbOf)
  const { min, max } = range.value
  const out: Record<string, string> = {}
  for (const [code, value] of Object.entries(props.values)) {
    if (!Number.isFinite(value)) continue
    const t = max === min ? 1 : Math.min(1, Math.max(0, (value - min) / (max - min)))
    const at = t * (stops.length - 1)
    const i = Math.min(Math.floor(at), stops.length - 2)
    const f = at - i
    const [a, b] = [stops[i]!, stops[i + 1]!]
    out[code] = `rgb(${a.map((x, k) => Math.round(x + (b[k]! - x) * f)).join(', ')})`
  }
  return out
}
const gradient = computed(() => `linear-gradient(to right, ${scale.value.join(', ')})`)
const legendText = (value: number) => typeof props.legend === 'function' ? props.legend(value) : value.toLocaleString()

const escape = (text: unknown) => String(text ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

async function create() {
  const jsVectorMap = await loadVectorMap()
  if (!el.value || !holder.value) return
  map?.destroy()
  holder.value.replaceChildren()
  const target = document.createElement('div')
  target.className = 'size-full'
  holder.value.appendChild(target)
  const color = (c: string) => resolveColor(el.value!, c)
  const font = getComputedStyle(el.value).fontFamily
  map = new jsVectorMap({
    selector: target,
    map: 'world',
    backgroundColor: 'transparent',
    zoomButtons: props.zoom,
    zoomOnScroll: props.zoom,
    draggable: props.zoom,
    showTooltip: props.tooltip !== false,
    regionsSelectable: props.select !== 'none',
    regionsSelectableOne: props.select === 'single',
    selectedRegions: selected.value,
    regionStyle: {
      initial: { fill: color('var(--muted)'), stroke: color('var(--background)'), strokeWidth: 0.5, fillOpacity: 1 },
      hover: { fillOpacity: 0.75, cursor: props.select !== 'none' ? 'pointer' : 'default' },
      selected: { fill: color('var(--primary)') }
    },
    markers: props.markers.map(m => ({ name: m.name, coords: m.coords })),
    markerStyle: {
      initial: { r: 5, fill: color('var(--primary)'), stroke: color('var(--background)'), strokeWidth: 2, strokeOpacity: 1 },
      hover: { fill: color('var(--primary)'), cursor: 'default' }
    },
    lines: props.lines.map(l => ({ from: l.from, to: l.to })),
    lineStyle: { stroke: color('var(--muted-foreground)'), strokeWidth: 1, strokeDasharray: '4 3', curvature: 0.3 },
    labels: undefined,
    series: { regions: [{ attribute: 'fill', attributes: fills() }] },
    onLoaded(this: any) { names = Object.fromEntries(Object.entries(this._mapData.paths).map(([code, p]: [string, any]) => [code, p.name])) },
    onRegionTooltipShow(_event: Event, tip: any, code: string) {
      const value = props.values[code]
      const item: VectorMapTooltipItem = { type: 'region', code, name: names[code] ?? code, value }
      tip.text(typeof props.tooltip === 'function' ? props.tooltip(item)
        : `<div class="font-medium">${escape(item.name)}</div>${value != null ? `<div class="font-mono tabular-nums text-muted-foreground">${escape(legendText(value))}</div>` : ''}`, true)
    },
    onMarkerTooltipShow(_event: Event, tip: any, index: string) {
      const marker = props.markers[Number(index)]
      const item: VectorMapTooltipItem = { type: 'marker', name: marker?.name ?? '' }
      tip.text(typeof props.tooltip === 'function' ? props.tooltip(item) : `<div class="font-medium">${escape(item.name)}</div>`, true)
    },
    onRegionSelected(_code: string, _on: boolean, codes: string[]) { selected.value = [...codes] },
    onRegionClick(_event: Event, code: string) { emit('region-click', code) }
  })
  // The library's own text: the zoom buttons get names, and the map a font.
  holder.value.querySelector('.jvm-zoomin')?.setAttribute('aria-label', 'Zoom in')
  holder.value.querySelector('.jvm-zoomout')?.setAttribute('aria-label', 'Zoom out')
  holder.value.style.fontFamily = font
}

let observer: MutationObserver | null = null
let sized: ResizeObserver | null = null
onMounted(() => {
  create()
  observer = new MutationObserver(create)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  for (let node = el.value?.parentElement; node; node = node.parentElement)
    if (node.dataset.slot === 'theme-scope') observer.observe(node, { attributes: true })
  sized = new ResizeObserver(() => map?.updateSize?.())
  sized.observe(holder.value!)
})
watch(() => props.values, () => {
  if (!map) return
  map.series.regions[0]?.clear()
  map.series.regions[0]?.setAttributes(fills())
}, { deep: true })
watch(() => [props.min, props.max, props.colors, props.markers, props.lines, props.tooltip, props.select, props.zoom], create, { deep: true })
watch(selected, codes => {
  if (map && JSON.stringify(map.getSelectedRegions()) !== JSON.stringify(codes)) {
    map.clearSelectedRegions()
    map.setSelectedRegions(codes)
  }
})
onBeforeUnmount(() => {
  observer?.disconnect()
  sized?.disconnect()
  map?.destroy()
  map = null
})
</script>

<template>
  <div ref="el" data-slot="vector-map" class="grid gap-3">
    <div ref="holder" role="img" :aria-label="label" class="relative" :style="{ height }" />
    <div v-if="legend && Object.keys(values).length" class="flex items-center gap-2 text-xs text-muted-foreground">
      <span class="tabular-nums">{{ legendText(range.min) }}</span>
      <span class="h-2 w-40 rounded-full" :style="{ background: gradient }" />
      <span class="tabular-nums">{{ legendText(range.max) }}</span>
    </div>
  </div>
</template>
