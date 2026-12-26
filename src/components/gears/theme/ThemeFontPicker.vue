<script setup lang="ts">
// An app theme's font, each shown in itself (the app loads fonts.css for them).
import { computed } from 'vue'
import ChoiceGroup from '../ChoiceGroup.vue'
import { themeFonts, type ThemeFont } from '../../../theme'

defineProps<{ disabled?: boolean }>()
const model = defineModel<ThemeFont | undefined>()
const items = themeFonts.map(f => ({ label: f.label, value: f.value as ThemeFont, group: f.kind }))
const value = computed({ get: () => model.value ?? 'figtree', set: (v: ThemeFont | null | undefined) => { if (v) model.value = v } })
const family = (value: unknown) => themeFonts.find(f => f.value === value)?.family
</script>

<template>
  <ChoiceGroup v-model="value" :items="items" variant="tiles" tile-width="6.5rem" :disabled="disabled">
    <template #preview="{ item }">
      <span class="text-2xl" :style="{ fontFamily: family(item.value) }">Aa</span>
    </template>
  </ChoiceGroup>
</template>
