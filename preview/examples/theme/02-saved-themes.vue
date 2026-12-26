<!-- normalizeTheme maps a theme saved by Gears UI 0.x to this version's values: azure becomes sky, fonts by kind become fonts, Tabler's corner sizes become shadcn-vue's. Values it doesn't know are dropped, so the defaults apply. -->
<script setup lang="ts">
import { normalizeTheme } from '@ternarytech-io/gears-ui'

const saved = { accent: 'azure', base: 'gray', font: 'serif', radius: '2.5', density: 'compact', nav: 'left' }
</script>

<template>
  <div class="grid gap-4 font-mono text-xs md:grid-cols-2">
    <pre class="rounded-lg bg-muted p-4">// saved by 0.x
{{ JSON.stringify(saved, null, 2) }}</pre>
    <pre class="rounded-lg bg-muted p-4">// normalizeTheme(saved)
{{ JSON.stringify(normalizeTheme(saved), null, 2) }}</pre>
  </div>
</template>
