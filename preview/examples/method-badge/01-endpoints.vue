<!-- One width, so the paths beside them line up. -->
<script setup lang="ts">
import { MethodBadge } from '@ternarytech-io/gears-ui'

const endpoints = [
  ['GET', '/api/products'], ['POST', '/api/products'], ['GET', '/api/products/{id}'],
  ['PUT', '/api/products/{id}'], ['PATCH', '/api/products/{id}'], ['DELETE', '/api/products/{id}'], ['HEAD', '/api/health']
]
</script>

<template>
  <div class="space-y-2">
    <div v-for="[method, path] in endpoints" :key="method + path" class="flex items-center gap-3">
      <MethodBadge :method="method" />
      <code class="font-mono text-sm">{{ path }}</code>
    </div>
  </div>
</template>
