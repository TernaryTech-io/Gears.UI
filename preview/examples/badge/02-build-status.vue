<!-- In use: builds and their states, with counts. -->
<script setup lang="ts">
import { Badge, Spinner } from '@ternarytech-io/gears-ui'

const builds = [
  { name: 'Online Shop', state: 'Succeeded', variant: 'success', warnings: 0 },
  { name: 'Inventory', state: 'Building', variant: 'info', warnings: 2 },
  { name: 'Payroll', state: 'Failed', variant: 'destructive', warnings: 5 }
] as const
</script>

<template>
  <div class="divide-y rounded-xl border">
    <div v-for="build in builds" :key="build.name" class="flex items-center gap-3 px-4 py-3 text-sm">
      <span class="font-medium">{{ build.name }}</span>
      <Badge v-if="build.warnings" variant="warning">{{ build.warnings }} warnings</Badge>
      <Badge :variant="build.variant" class="ml-auto">
        <Spinner v-if="build.state === 'Building'" />
        {{ build.state }}
      </Badge>
    </div>
  </div>
</template>
