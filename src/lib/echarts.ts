// Loads Apache ECharts (Apache-2.0) the first time a Chart is shown: its core, with only the charts,
// components and renderers Chart uses registered, so the rest isn't bundled.
let loading: Promise<typeof import('echarts/core')> | null = null

export function loadECharts() {
  loading ??= (async () => {
    const [core, charts, components, renderers] = await Promise.all([
      import('echarts/core'), import('echarts/charts'), import('echarts/components'), import('echarts/renderers')
    ])
    core.use([
      charts.LineChart, charts.BarChart, charts.PieChart,
      components.GridComponent, components.TooltipComponent, components.LegendComponent,
      renderers.SVGRenderer, renderers.CanvasRenderer
    ])
    return core
  })()
  return loading
}

/** A CSS color as rgb(), which ECharts can lighten on hover; the theme's colors are oklch(). */
let pixel: CanvasRenderingContext2D | null = null
export function toRgb(color: string): string {
  if (/^(rgb|#)/i.test(color)) return color
  pixel ??= document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!pixel) return color
  pixel.clearRect(0, 0, 1, 1)
  pixel.fillStyle = color
  pixel.fillRect(0, 0, 1, 1)
  const [r, g, b, a] = pixel.getImageData(0, 0, 1, 1).data
  return a === 255 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${Math.round((a! / 255) * 100) / 100})`
}

/** A CSS color (a var(), any color) as the browser resolves it inside `el`, as rgb(). */
export function resolveColor(el: HTMLElement, color: string): string {
  const probe = document.createElement('span')
  probe.style.display = 'none'
  probe.style.color = color
  el.appendChild(probe)
  const value = getComputedStyle(probe).color
  probe.remove()
  return value ? toRgb(value) : color
}
