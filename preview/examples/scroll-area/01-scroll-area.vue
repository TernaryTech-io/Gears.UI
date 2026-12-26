<!-- ScrollArea: a box that scrolls with the theme's scrollbar. AspectRatio: content kept at a shape, such as 16:9. -->
<script setup lang="ts">
import { AspectRatio, ScrollArea, Separator } from '@ternarytech-io/gears-ui'

const tags = Array.from({ length: 40 }, (_, i) => `v1.${40 - i}.0`)
</script>

<template>
  <div class="grid gap-6 md:grid-cols-2">
    <ScrollArea class="h-56 rounded-xl border">
      <div class="p-4">
        <div class="mb-3 text-sm font-medium">Releases</div>
        <template v-for="tag in tags" :key="tag">
          <div class="font-mono text-sm">{{ tag }}</div>
          <Separator class="my-2" />
        </template>
      </div>
    </ScrollArea>
    <AspectRatio :ratio="16 / 9" class="overflow-hidden rounded-xl bg-muted">
      <div class="flex size-full items-center justify-center text-sm text-muted-foreground">16:9</div>
    </AspectRatio>
  </div>
</template>
