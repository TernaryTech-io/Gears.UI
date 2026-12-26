<!-- A plain line, across or down; LabeledSeparator puts a label on it, at the start, center or end. -->
<script setup lang="ts">
import { LabeledSeparator, Separator } from '@ternarytech-io/gears-ui'
</script>

<template>
  <div class="max-w-md space-y-6 text-sm">
    <div>
      <div class="font-medium">Online Shop</div>
      <div class="text-muted-foreground">Models, pages and APIs.</div>
      <Separator class="my-4" />
      <div class="flex h-5 items-center gap-4">
        <span>Models</span><Separator orientation="vertical" /><span>Pages</span><Separator orientation="vertical" /><span>APIs</span>
      </div>
    </div>
    <LabeledSeparator label="or" />
    <LabeledSeparator label="Today" align="start" />
    <LabeledSeparator label="End of the log" align="end" />
  </div>
</template>
