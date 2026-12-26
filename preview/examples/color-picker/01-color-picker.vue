<!-- A color field on Reka UI's color parts: the swatch opens saturation and brightness, hue, and (with `alpha`) transparency; `swatches` offers presets, and `swatches-only` limits the choice to them. The text can be typed. `format` is hex, rgb or hsl. -->
<script setup lang="ts">
import { ref } from 'vue'
import { ColorPicker, FormField } from '@ternarytech-io/gears-ui'

const brand = ref<string | null>('#1c3d6e')
const overlay = ref<string | null>('rgba(15, 23, 42, 0.6)')
const label = ref<string | null>('#e11d48')
const swatches = ['#e11d48', '#f59e0b', '#10b981', '#0ea5e9', '#6366f1', '#a855f7', '#64748b']
</script>

<template>
  <div class="grid max-w-md gap-4">
    <FormField label="Brand color" :description="`v-model: ${JSON.stringify(brand)}`">
      <ColorPicker v-model="brand" :swatches="swatches" />
    </FormField>
    <FormField label="Overlay" :description="`v-model: ${JSON.stringify(overlay)}`">
      <ColorPicker v-model="overlay" format="rgb" alpha />
    </FormField>
    <FormField label="Label color" :description="`v-model: ${JSON.stringify(label)}`">
      <ColorPicker v-model="label" :swatches="swatches" swatches-only />
    </FormField>
  </div>
</template>
