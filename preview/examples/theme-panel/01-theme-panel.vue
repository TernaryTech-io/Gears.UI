<!-- A whole app theme, laid out as shadcn-vue's create panel: each tile shows a setting and opens its picker. `settings` picks the tiles and their order; the navigation's look and folding hide when the navigation is on top. -->
<script setup lang="ts">
import { ref } from 'vue'
import { ThemePanel, type ThemeSettings } from '@ternarytech-io/gears-ui'

const theme = ref<ThemeSettings>({ accent: 'blue', base: 'zinc', font: 'figtree', nav: 'left', navFoldable: true })
</script>

<template>
  <div class="grid gap-4 xl:grid-cols-[1fr_16rem]">
    <ThemePanel v-model="theme" />
    <pre class="rounded-lg bg-muted p-4 font-mono text-xs">{{ JSON.stringify(theme, null, 2) }}</pre>
  </div>
</template>
