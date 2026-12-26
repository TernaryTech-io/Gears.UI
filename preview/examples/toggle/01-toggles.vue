<!-- A Toggle stays pressed; a ToggleGroup is one choice (type="single") or several (type="multiple"). -->
<script setup lang="ts">
import { ref } from 'vue'
import { IconBold, IconItalic, IconLayoutGrid, IconLayoutList, IconStar, IconUnderline } from '@tabler/icons-vue'
import { Toggle, ToggleGroup, ToggleGroupItem } from '@ternarytech-io/gears-ui'

const view = ref('list')
const format = ref<string[]>(['bold'])
</script>

<template>
  <div class="flex flex-wrap items-center gap-6">
    <Toggle aria-label="Favorite"><IconStar /> Favorite</Toggle>
    <ToggleGroup v-model="view" type="single" variant="outline">
      <ToggleGroupItem value="list" aria-label="List"><IconLayoutList /></ToggleGroupItem>
      <ToggleGroupItem value="grid" aria-label="Cards"><IconLayoutGrid /></ToggleGroupItem>
    </ToggleGroup>
    <ToggleGroup v-model="format" type="multiple">
      <ToggleGroupItem value="bold" aria-label="Bold"><IconBold /></ToggleGroupItem>
      <ToggleGroupItem value="italic" aria-label="Italic"><IconItalic /></ToggleGroupItem>
      <ToggleGroupItem value="underline" aria-label="Underline"><IconUnderline /></ToggleGroupItem>
    </ToggleGroup>
    <span class="text-sm text-muted-foreground">{{ view }} · {{ format.join(', ') || 'none' }}</span>
  </div>
</template>
