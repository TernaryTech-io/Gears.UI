<!-- `select` lets the reader choose countries (one or several; v-model:selected), `markers` place points by [latitude, longitude], `lines` join markers by name, and `zoom` adds zoom buttons, the wheel and dragging. -->
<script setup lang="ts">
import { ref } from 'vue'
import { VectorMap, type VectorMapLine, type VectorMapMarker } from '@ternarytech-io/gears-ui'

const selected = ref<string[]>(['DE', 'FR'])
const clicked = ref('')
const markers: VectorMapMarker[] = [
  { name: 'Frankfurt', coords: [50.11, 8.68] }, { name: 'Virginia', coords: [38.03, -78.48] },
  { name: 'Singapore', coords: [1.35, 103.82] }, { name: 'São Paulo', coords: [-23.55, -46.63] }
]
const lines: VectorMapLine[] = [{ from: 'Frankfurt', to: 'Virginia' }, { from: 'Frankfurt', to: 'Singapore' }, { from: 'Virginia', to: 'São Paulo' }]
</script>

<template>
  <div class="grid gap-3">
    <VectorMap v-model:selected="selected" select="multiple" :markers="markers" :lines="lines" zoom height="24rem" label="Regions"
      @region-click="code => clicked = code" />
    <p class="text-sm text-muted-foreground">selected: {{ selected.join(', ') || 'none' }} · region-click: {{ clicked || 'none' }}</p>
  </div>
</template>
