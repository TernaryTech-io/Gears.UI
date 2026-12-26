<!-- The font, each shown in itself; the corners, drawn; and the density, each with what it's like. -->
<script setup lang="ts">
import { ref } from 'vue'
import { FormField, ThemeDensityPicker, ThemeFontPicker, ThemeRadiusPicker, type ThemeDensity, type ThemeFont, type ThemeRadius } from '@ternarytech-io/gears-ui'

const font = ref<ThemeFont>('figtree')
const radius = ref<ThemeRadius>('default')
const density = ref<ThemeDensity>('comfortable')
</script>

<template>
  <div class="grid gap-6">
    <FormField label="Font" :description="`v-model: ${font}`"><ThemeFontPicker v-model="font" /></FormField>
    <FormField label="Corners" :description="`v-model: ${radius}`"><ThemeRadiusPicker v-model="radius" /></FormField>
    <FormField label="Density" :description="`v-model: ${density}`"><ThemeDensityPicker v-model="density" /></FormField>
  </div>
</template>
