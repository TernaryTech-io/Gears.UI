<!-- Countries shaded by `values` (a number per ISO code) on a scale of the accent's tints, or `colors` (two to five, low to high). `legend` shows the scale (or a function writes its ends); hover a country for its value. -->
<script setup lang="ts">
import { VectorMap } from '@ternarytech-io/gears-ui'

const visitors = { US: 2920, DE: 1360, GB: 1130, FR: 980, BR: 840, IN: 1720, JP: 760, CA: 690, AU: 420, ZA: 210, MX: 520, ES: 610, IT: 580, SE: 230, NG: 180 }
const thousands = (v: number) => `${Math.round(v / 100) / 10}k`
</script>

<template>
  <div class="grid gap-8 lg:grid-cols-2">
    <VectorMap :values="visitors" legend label="Visitors by country" />
    <VectorMap :values="visitors" :colors="['var(--success)', 'var(--warning)', 'var(--destructive)']" :legend="thousands" label="Load by country" />
  </div>
</template>
