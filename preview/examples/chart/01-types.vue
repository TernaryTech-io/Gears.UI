<!-- Lines, areas, columns (up) and bars (across), in the theme's chart colors with shadcn-vue's tooltip and legend look. `series` are named values along `categories`; `stacked` stacks them; `format` writes values on the axis and in the tooltip. -->
<script setup lang="ts">
import { Chart, type ChartSeries } from '@ternarytech-io/gears-ui'

const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug']
const visits: ChartSeries[] = [
  { name: 'Desktop', data: [186, 305, 237, 273, 209, 214, 262, 301] },
  { name: 'Mobile', data: [80, 200, 120, 190, 130, 140, 175, 210] }
]
const money = (v: number) => `$${v.toLocaleString()}k`
</script>

<template>
  <div class="grid gap-6 lg:grid-cols-2">
    <Chart type="area" :series="visits" :categories="months" stacked label="Visits by device" />
    <Chart type="line" :series="[{ name: 'Revenue', data: [12, 19, 15, 24, 22, 30, 28, 35] }]" :categories="months" :format="money" label="Revenue" />
    <Chart type="column" :series="visits" :categories="months" label="Visits by month" />
    <Chart type="bar" :series="[{ name: 'Orders', data: [420, 310, 260, 190, 120] }]" :categories="['Berlin', 'Lisbon', 'Austin', 'Osaka', 'Lagos']" label="Orders by store" />
  </div>
</template>
