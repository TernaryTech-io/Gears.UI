<!-- Copies `text`, then says Copied for a moment. Icon-only buttons have the label as a tooltip. -->
<script setup lang="ts">
import { CopyButton } from '@ternarytech-io/gears-ui'

const key = 'gk_live_7f3a9c21e4b8'
</script>

<template>
  <div class="space-y-3">
    <div class="flex items-center gap-2">
      <code class="rounded-md bg-muted px-2 py-1 font-mono text-sm">{{ key }}</code>
      <CopyButton :text="key" icon-only size="icon-sm" variant="ghost" label="Copy the key" />
    </div>
    <div class="flex flex-wrap gap-2">
      <CopyButton text="https://shop.example.com/api" label="Copy the address" />
      <CopyButton text="npm install @ternarytech-io/gears-ui" variant="secondary" size="sm" />
    </div>
  </div>
</template>
