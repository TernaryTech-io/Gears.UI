<!-- Content beside a button that stays until you click away or press Escape: settings, a short form. Hover Card is for what shows on hover; Tooltip for a few words. -->
<script setup lang="ts">
import { ref } from 'vue'
import { Button, FormField, Input, Popover, PopoverContent, PopoverTrigger } from '@ternarytech-io/gears-ui'

const width = ref('100%')
const height = ref('25px')
</script>

<template>
  <Popover>
    <PopoverTrigger as-child><Button variant="outline">Dimensions</Button></PopoverTrigger>
    <PopoverContent class="w-72" align="start">
      <div class="grid gap-3">
        <div class="grid gap-1">
          <h4 class="font-medium">Dimensions</h4>
          <p class="text-sm text-muted-foreground">The layer's size.</p>
        </div>
        <FormField label="Width" orientation="horizontal"><Input v-model="width" class="h-8" /></FormField>
        <FormField label="Height" orientation="horizontal"><Input v-model="height" class="h-8" /></FormField>
      </div>
    </PopoverContent>
  </Popover>
</template>
