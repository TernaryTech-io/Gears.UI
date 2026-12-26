<!-- Shows its content at a screen's width, scaled down to fit: a preview of a whole page in a smaller space. It fills its parent's height; the content scrolls inside it, and the slot gets the scale. -->
<script setup lang="ts">
import { ScaledFrame } from '@ternarytech-io/gears-ui'
</script>

<template>
  <div class="grid gap-4 sm:grid-cols-2">
    <div v-for="width in [1440, 768]" :key="width" class="h-64 overflow-hidden rounded-xl ring-1 ring-border">
      <ScaledFrame v-slot="{ scale }" :width="width">
        <div class="flex min-h-[200%] flex-col gap-4 bg-background p-8">
          <div class="font-heading text-3xl font-semibold">{{ width }} pixels wide</div>
          <p class="text-muted-foreground">Shown at {{ Math.round(scale * 100) }}%. Scroll inside the frame.</p>
          <div class="grid flex-1 grid-cols-3 gap-4"><div v-for="i in 6" :key="i" class="rounded-xl bg-muted" /></div>
        </div>
      </ScaledFrame>
    </div>
  </div>
</template>
