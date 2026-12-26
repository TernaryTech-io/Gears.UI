<!-- A pie or a donut: the first series, one slice per category. `colors` take status names or any CSS color instead of the theme's. -->
<script setup lang="ts">
import { Chart } from '@ternarytech-io/gears-ui'
</script>

<template>
  <div class="grid gap-6 sm:grid-cols-2">
    <Chart type="donut" :series="[{ name: 'Browsers', data: [275, 200, 187, 173, 90] }]" :categories="['Chrome', 'Safari', 'Firefox', 'Edge', 'Other']" label="Browsers" />
    <Chart type="pie" :series="[{ name: 'Status', data: [64, 21, 9, 6] }]" :categories="['Paid', 'Pending', 'Refunded', 'Failed']"
      :colors="['success', 'warning', 'info', 'error']" label="Orders by status" />
  </div>
</template>
