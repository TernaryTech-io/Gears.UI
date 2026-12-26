<script setup lang="ts">
// An app theme's corners, each drawn as a corner of that size.
import { ToggleGroup, ToggleGroupItem } from '../../ui/toggle-group'
import { themeRadii, type ThemeRadius } from '../../../theme'

defineProps<{ disabled?: boolean }>()
const model = defineModel<ThemeRadius | undefined>()
const set = (value: unknown) => { if (value) model.value = value as ThemeRadius }
</script>

<template>
  <ToggleGroup :spacing="1.5" :model-value="model ?? 'default'" type="single" variant="outline" :disabled="disabled" class="flex flex-wrap justify-start"
    aria-label="Corners" @update:model-value="set">
    <ToggleGroupItem v-for="radius in themeRadii" :key="radius.value" :value="radius.value" class="h-auto flex-col gap-1.5 rounded-xl! border px-3 py-2">
      <span class="size-6 border-t-2 border-l-2 border-foreground/70" :style="{ borderTopLeftRadius: `calc(${radius.size} * 1.6)` }" />
      <span class="text-xs">{{ radius.label }}</span>
    </ToggleGroupItem>
  </ToggleGroup>
</template>
