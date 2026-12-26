<!-- shadcn-vue's variants, and Gears' status variants: success, warning and info, beside destructive. -->
<script setup lang="ts">
import { IconAlertTriangle, IconCheck, IconInfoCircle, IconX } from '@tabler/icons-vue'
import { Badge } from '@ternarytech-io/gears-ui'
</script>

<template>
  <div class="space-y-3">
    <div class="flex flex-wrap items-center gap-2">
      <Badge>Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="outline">Outline</Badge>
      <Badge variant="ghost">Ghost</Badge>
      <Badge variant="link">Link</Badge>
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <Badge variant="success"><IconCheck /> Succeeded</Badge>
      <Badge variant="warning"><IconAlertTriangle /> Slow</Badge>
      <Badge variant="info"><IconInfoCircle /> Queued</Badge>
      <Badge variant="destructive"><IconX /> Failed</Badge>
    </div>
  </div>
</template>
