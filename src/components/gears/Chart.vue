<script setup lang="ts">
// A chart, drawn by Apache ECharts in the theme's chart colors (--chart-1…5), with shadcn-vue's
// tooltip and legend look: a line, area, bar (across), column (up), pie or donut. `series` are named
// lists of numbers along `categories` (a pie or donut uses the first series, one slice per
// category). `colors` (status names or any CSS color) replace the theme's; they follow light and
// dark and a ThemeScope around the chart. `format` writes values on the axis and in tooltips;
// `options` (ECharts options) is merged over everything for whatever else ECharts does, arrays
// (such as `series`) replaced. ECharts loads on first use; the chart is SVG unless `renderer` is
// 'canvas' (better for many thousands of points), and follows its box's size.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import type { EChartsOption } from 'echarts'
import type { EChartsType } from 'echarts/core'
import { loadECharts, resolveColor } from '../../lib/echarts'
import type { ChartSeries, ChartType } from '../../types'

const props = withDefaults(defineProps<{
  type?: ChartType
  series: ChartSeries[]
  categories?: (string | number)[]
  height?: number | string
  stacked?: boolean
  /** Shown by default with more than one series, and for pies and donuts. */
  legend?: boolean
  colors?: string[]
  format?: (value: number) => string
  /** No axes, grid or legend: a small chart inside a card. */
  sparkline?: boolean
  label?: string
  options?: EChartsOption
  renderer?: 'svg' | 'canvas'
}>(), { type: 'line', categories: () => [], height: 240, label: 'Chart', legend: undefined, renderer: 'svg' })

const emit = defineEmits<{ 'point-click': [point: { series: number; index: number; category: string | number | undefined }] }>()

const el = ref<HTMLElement>()
let chart: EChartsType | null = null

const palette = ['var(--chart-1)', 'var(--chart-2)', 'var(--chart-3)', 'var(--chart-4)', 'var(--chart-5)', 'var(--success)', 'var(--warning)', 'var(--info)', 'var(--destructive)']
const statuses: Record<string, string> = {
  primary: 'var(--primary)', neutral: 'var(--muted-foreground)', success: 'var(--success)', warning: 'var(--warning)', error: 'var(--destructive)', info: 'var(--info)'
}
const round = computed(() => props.type === 'pie' || props.type === 'donut')
const bars = computed(() => props.type === 'bar' || props.type === 'column')
const cssHeight = computed(() => (typeof props.height === 'number' ? `${props.height}px` : props.height))

const escape = (text: unknown) => String(text ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)

function option(): EChartsOption {
  const host = el.value!
  const resolve = (color: string) => resolveColor(host, statuses[color] ?? color)
  const count = round.value ? props.categories.length : props.series.length
  const colors = Array.from({ length: Math.max(count, 1) }, (_, i) =>
    resolve((round.value ? undefined : props.series[i]?.color) ?? props.colors?.[i] ?? palette[i % palette.length]!))
  const muted = resolve('var(--muted-foreground)')
  const border = resolve('var(--border)')
  const font = getComputedStyle(host).fontFamily
  const format = props.format
  const write = (value: unknown) => value == null || value === '' ? '' : format ? format(Number(value)) : Number(value).toLocaleString()
  const spark = props.sparkline ?? false
  const legend = !spark && (props.legend ?? (round.value || props.series.length > 1))

  const valueAxis = {
    type: 'value' as const,
    show: !spark,
    axisLabel: { color: muted, formatter: format ? ((v: number) => format(v)) as never : undefined, hideOverlap: true },
    splitLine: { lineStyle: { color: border, type: 'dashed' as const } },
    axisLine: { show: false },
    axisTick: { show: false }
  }
  const categoryAxis = {
    type: 'category' as const,
    show: !spark,
    data: props.categories.map(String),
    boundaryGap: bars.value,
    // Bars across list their first category on top, as a table would.
    inverse: props.type === 'bar',
    axisLabel: { color: muted, hideOverlap: true },
    axisLine: { show: false },
    axisTick: { show: false }
  }
  const series = round.value
    ? [{
        type: 'pie' as const,
        name: props.series[0]?.name,
        radius: props.type === 'donut' ? ['55%', '78%'] : [0, '78%'],
        center: ['50%', legend ? '44%' : '50%'],
        data: props.categories.map((c, i) => ({ name: String(c), value: props.series[0]?.data[i] ?? 0 })),
        label: { show: false },
        itemStyle: { borderColor: resolve('var(--background)'), borderWidth: 2, borderRadius: props.type === 'donut' ? 4 : 0 },
        emphasis: { scaleSize: 4 }
      }]
    : props.series.map(s => bars.value
      ? {
          type: 'bar' as const, name: s.name, data: s.data, stack: props.stacked ? 'total' : undefined,
          barMaxWidth: 32, itemStyle: { borderRadius: props.stacked ? 0 : props.type === 'bar' ? [0, 4, 4, 0] : [4, 4, 0, 0] }
        }
      : {
          type: 'line' as const, name: s.name, data: s.data, stack: props.stacked ? 'total' : undefined,
          // Smooth, without overshooting a point (a curve never dips below a value it doesn't reach).
          smooth: 0.35, smoothMonotone: 'x' as const, showSymbol: false, symbolSize: 6, lineStyle: { width: 2 }, connectNulls: false,
          areaStyle: props.type === 'area' ? { opacity: 0.2 } : undefined
        })

  // shadcn-vue's chart tooltip: a heading, then each series with its color, name and value.
  const tooltipHtml = (params: unknown) => {
    const items = (Array.isArray(params) ? params : [params]) as { name?: string; seriesName?: string; value?: unknown; color?: string; axisValueLabel?: string }[]
    const heading = round.value ? '' : items[0]?.axisValueLabel ?? items[0]?.name ?? ''
    const rows = items.map(p => `<div class="flex items-center gap-2"><span class="size-2.5 shrink-0 rounded-[2px]" style="background:${p.color}"></span>`
      + `<span class="text-muted-foreground">${escape(round.value ? p.name : p.seriesName)}</span>`
      + `<span class="ml-auto pl-3 font-mono font-medium text-foreground tabular-nums">${escape(write(Array.isArray(p.value) ? p.value.at(-1) : p.value))}</span></div>`).join('')
    return `<div class="grid min-w-32 gap-1.5 rounded-lg border border-border/50 bg-background px-2.5 py-1.5 text-xs shadow-xl">`
      + (heading ? `<div class="font-medium text-foreground">${escape(heading)}</div>` : '') + rows + '</div>'
  }

  const base: EChartsOption = {
    color: colors,
    backgroundColor: 'transparent',
    animation: false,
    textStyle: { fontFamily: font, color: muted },
    grid: spark ? { left: 0, right: 0, top: 2, bottom: 2 } : { left: 4, right: 12, top: 12, bottom: legend ? 36 : 4, containLabel: true },
    tooltip: {
      trigger: round.value ? 'item' : 'axis',
      confine: true,
      padding: 0,
      borderWidth: 0,
      backgroundColor: 'transparent',
      extraCssText: 'box-shadow:none;',
      formatter: tooltipHtml as never,
      axisPointer: bars.value ? { type: 'shadow', shadowStyle: { color: resolve('var(--muted)'), opacity: 0.8 } } : { type: 'line', lineStyle: { color: border } }
    },
    legend: {
      show: legend, bottom: 0, icon: 'roundRect', itemWidth: 10, itemHeight: 10, itemGap: 16,
      textStyle: { color: muted, fontFamily: font, fontSize: 12 }
    },
    xAxis: round.value ? undefined : props.type === 'bar' ? valueAxis : categoryAxis,
    yAxis: round.value ? undefined : props.type === 'bar' ? categoryAxis : valueAxis,
    series
  }
  return defined(merge(base, props.options ?? {}))
}

/** Without keys set to undefined (ECharts takes some of them as values, over its defaults). */
function defined<T>(value: T): T {
  if (Array.isArray(value)) return value.map(defined) as T
  if (!isObject(value)) return value
  return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined).map(([k, v]) => [k, defined(v)])) as T
}
/** Objects merged deeply; arrays and values replaced. */
function merge<T>(target: T, source: unknown): T {
  if (!isObject(target) || !isObject(source)) return (source === undefined ? target : source) as T
  const result: Record<string, unknown> = { ...target }
  for (const [key, value] of Object.entries(source)) {
    if (value === undefined) continue
    result[key] = isObject(value) && isObject(result[key]) ? merge(result[key], value) : value
  }
  return result as T
}
function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value) && typeof value !== 'function'
}

const redraw = () => chart?.setOption(option(), { notMerge: true })

// The theme can change around the chart: light and dark on the page, or a theme scope's settings.
let observer: MutationObserver | null = null
let sized: ResizeObserver | null = null
let unmounted = false
onMounted(async () => {
  const echarts = await loadECharts()
  if (!el.value || unmounted) return
  chart = echarts.init(el.value, null, { renderer: props.renderer })
  chart.on('click', params => {
    const index = params.dataIndex ?? 0
    emit('point-click', { series: params.seriesIndex ?? 0, index, category: props.categories[index] })
  })
  redraw()
  observer = new MutationObserver(redraw)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] })
  for (let node = el.value.parentElement; node; node = node.parentElement)
    if (node.dataset.slot === 'theme-scope') observer.observe(node, { attributes: true })
  sized = new ResizeObserver(() => chart?.resize())
  sized.observe(el.value)
})
watch(() => [props.type, props.series, props.categories, props.stacked, props.legend, props.colors, props.options, props.sparkline, props.format],
  redraw, { deep: true })
onBeforeUnmount(() => {
  unmounted = true
  observer?.disconnect()
  sized?.disconnect()
  chart?.dispose()
  chart = null
})
</script>

<template>
  <div ref="el" data-slot="chart" role="img" :aria-label="label" :style="{ height: cssHeight }" />
</template>
