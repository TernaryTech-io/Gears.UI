<!-- A chart follows its theme: the chart colors of a ThemeScope around it, and light or dark. `sparkline` drops the axes and legend for a small chart in a card; `options` (ECharts options) is merged over the rest; `point-click` reports a click. -->
<script setup lang="ts">
import { ref } from 'vue'
import { Card, CardContent, CardHeader, CardTitle, Chart, ThemeScope, type ThemeSettings } from '@ternarytech-io/gears-ui'

const theme = ref<ThemeSettings>({ accent: 'emerald', mode: 'dark' })
const clicked = ref('Nothing yet')
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const latency = [120, 132, 101, 134, 90, 230, 210, 182, 191, 234, 290, 330]
</script>

<template>
  <div class="grid gap-4 lg:grid-cols-2">
    <ThemeScope :theme="theme" class="rounded-2xl p-4">
      <Chart type="column" :series="[{ name: 'Signups', data: [12, 18, 9, 22, 30, 14, 8] }, { name: 'Trials', data: [6, 9, 4, 11, 15, 7, 3] }]" :categories="days"
        label="Signups" @point-click="p => clicked = `${p.category}, series ${p.series + 1}`" />
      <p class="mt-2 text-sm text-muted-foreground">point-click: {{ clicked }}</p>
    </ThemeScope>
    <Card>
      <CardHeader><CardTitle>Response time</CardTitle></CardHeader>
      <CardContent>
        <Chart type="area" sparkline :height="64" :series="[{ name: 'ms', data: latency }]" :options="{ tooltip: { show: false } }" label="Response time" />
      </CardContent>
    </Card>
  </div>
</template>
