<script setup lang="ts">
// An app theme's density: compact, comfortable or spacious, each with what it's like. One card a row:
// side by side in ThemePanel's popover, the cards' padding grows with the density around them while
// the popover doesn't, until their descriptions wrap a word a line.
import { computed } from 'vue'
import ChoiceGroup from '../ChoiceGroup.vue'
import { themeDensities, type ThemeDensity } from '../../../theme'

defineProps<{ disabled?: boolean }>()
const model = defineModel<ThemeDensity | undefined>()
const items = themeDensities.map(d => ({ label: d.label, value: d.value as ThemeDensity, description: d.description }))
const value = computed({ get: () => model.value ?? 'comfortable', set: (v: ThemeDensity | null | undefined) => { if (v) model.value = v } })
</script>

<template>
  <ChoiceGroup v-model="value" :items="items" variant="cards" :columns="1" :disabled="disabled" />
</template>
