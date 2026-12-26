<!-- Placeholders in the shape of what's coming. -->
<script setup lang="ts">
import { Card, CardContent, Skeleton } from '@ternarytech-io/gears-ui'
</script>

<template>
  <Card class="max-w-sm">
    <CardContent class="space-y-4">
      <div class="flex items-center gap-3">
        <Skeleton class="size-10 rounded-full" />
        <div class="flex-1 space-y-2">
          <Skeleton class="h-4 w-1/2" />
          <Skeleton class="h-3 w-1/3" />
        </div>
      </div>
      <Skeleton class="h-24 w-full rounded-xl" />
    </CardContent>
  </Card>
</template>
