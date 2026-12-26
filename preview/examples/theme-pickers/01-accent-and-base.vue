<!-- The accent, as swatches (arrow keys move between them; the last one is any color, typed or picked), and the base grays. Each picker is a shadcn-vue Toggle Group, so the value is never cleared. -->
<script setup lang="ts">
import { ref } from 'vue'
import { FormField, ThemeAccentPicker, ThemeBasePicker, type ThemeAccent, type ThemeBase } from '@ternarytech-io/gears-ui'

const accent = ref<ThemeAccent>('blue')
const base = ref<ThemeBase>('zinc')
</script>

<template>
  <div class="grid max-w-xl gap-6">
    <FormField label="Accent" :description="`v-model: ${accent}`"><ThemeAccentPicker v-model="accent" /></FormField>
    <FormField label="Base color" :description="`v-model: ${base}`"><ThemeBasePicker v-model="base" /></FormField>
  </div>
</template>
