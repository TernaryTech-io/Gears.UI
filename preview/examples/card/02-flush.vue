<!-- Content to the edges: drop CardContent's padding (here, a list with lines between). -->
<script setup lang="ts">
import { Card, CardContent, CardHeader, CardTitle } from '@ternarytech-io/gears-ui'
</script>

<template>
  <Card class="max-w-md">
    <CardHeader class="border-b">
      <CardTitle>Environments</CardTitle>
    </CardHeader>
    <CardContent class="divide-y px-0">
      <div v-for="name in ['Development', 'Test', 'Production']" :key="name" class="px-6 py-3 text-sm">{{ name }}</div>
    </CardContent>
  </Card>
</template>
