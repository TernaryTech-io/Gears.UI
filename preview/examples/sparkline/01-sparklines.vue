<!-- A tiny chart in a line of text: a line with a soft fill, bars, or a circle for one percentage. `color` is a status or any CSS color (the text's by default); `spot` marks the last, highest or lowest value. -->
<script setup lang="ts">
import { Sparkline } from '@ternarytech-io/gears-ui'

const week = [4, 7, 5, 9, 8, 12, 10]
</script>

<template>
  <div class="grid gap-3 text-sm">
    <p class="flex items-center gap-2">Signups this week <Sparkline :values="week" spot="last" color="primary" /> <strong>10</strong></p>
    <p class="flex items-center gap-2">Requests per hour <Sparkline :values="[30, 42, 38, 55, 61, 48, 70, 66, 59, 72]" type="bar" color="info" :width="80" /></p>
    <p class="flex items-center gap-2">Disk used <Sparkline :values="[72]" type="circle" color="warning" /> 72%</p>
    <p class="flex items-center gap-2 text-muted-foreground">In the text's color <Sparkline :values="[9, 7, 8, 5, 6, 3, 4]" spot="min" :width="96" :height="28" /></p>
  </div>
</template>
