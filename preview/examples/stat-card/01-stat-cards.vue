<!-- A figure on an overview page: label, value, a line under it and an icon. A `trend` (in percent) is green when it's good: up, unless `trend-good="down"` (costs, errors). `sparkline` draws the recent values; `loading` holds skeletons; `clickable` makes it a button. -->
<script setup lang="ts">
import { ref } from 'vue'
import { StatCard } from '@ternarytech-io/gears-ui'

const clicks = ref(0)
</script>

<template>
  <div class="grid gap-4">
    <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Revenue" value="$48,210" :trend="12.4" trend-label="vs last month" icon="currency-dollar" :sparkline="[12, 18, 15, 22, 28, 26, 34, 40]" />
      <StatCard label="Orders" value="1,284" :trend="-3.1" detail="This month" icon="shopping-cart" color="info" :sparkline="[40, 38, 42, 36, 39, 35, 33]" sparkline-type="bar" />
      <StatCard label="Errors" value="17" :trend="-42" trend-good="down" trend-label="vs last week" icon="alert-triangle" color="error" clickable @click="clicks++" />
      <StatCard label="Uptime" value="99.98%" :trend="0" detail="Last 30 days" icon="activity" color="success" loading />
    </div>
    <p class="text-sm text-muted-foreground">Errors card clicked {{ clicks }} times.</p>
  </div>
</template>
