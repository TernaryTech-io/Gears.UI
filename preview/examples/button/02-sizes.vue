<!-- Sizes, and square buttons that hold only an icon (give those an aria-label). -->
<script setup lang="ts">
import { IconSettings } from '@tabler/icons-vue'
import { Button } from '@ternarytech-io/gears-ui'
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <Button size="xs">Extra small</Button>
    <Button size="sm">Small</Button>
    <Button>Default</Button>
    <Button size="lg">Large</Button>
    <Button size="icon-xs" variant="outline" aria-label="Settings"><IconSettings /></Button>
    <Button size="icon-sm" variant="outline" aria-label="Settings"><IconSettings /></Button>
    <Button size="icon" variant="outline" aria-label="Settings"><IconSettings /></Button>
    <Button size="icon-lg" variant="outline" aria-label="Settings"><IconSettings /></Button>
  </div>
</template>
