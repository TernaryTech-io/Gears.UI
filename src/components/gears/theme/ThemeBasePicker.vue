<script setup lang="ts">
// An app theme's base grays: shadcn-vue's base colors, each a swatch and its name.
import { ToggleGroup, ToggleGroupItem } from '../../ui/toggle-group'
import { themeBases, themeBaseSwatches, type ThemeBase } from '../../../theme'

defineProps<{ disabled?: boolean }>()
const model = defineModel<ThemeBase | undefined>()
const set = (value: unknown) => { if (value) model.value = value as ThemeBase }
</script>

<template>
  <ToggleGroup :spacing="1.5" :model-value="model ?? 'zinc'" type="single" variant="outline" size="sm" :disabled="disabled" class="flex flex-wrap justify-start"
    aria-label="Base color" @update:model-value="set">
    <ToggleGroupItem v-for="base in themeBases" :key="base.value" :value="base.value" class="gap-2 rounded-full! border px-3">
      <span class="size-3 rounded-full" :style="{ background: themeBaseSwatches[base.value] }" />{{ base.label }}
    </ToggleGroupItem>
  </ToggleGroup>
</template>
