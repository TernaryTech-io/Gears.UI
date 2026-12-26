<!-- How far along: v-model is 0 to 100. -->
<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { Progress } from '@ternarytech-io/gears-ui'

const value = ref(15)
const timer = setInterval(() => { value.value = value.value >= 100 ? 0 : value.value + 5 }, 400)
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class="max-w-md space-y-4">
    <div class="space-y-1.5">
      <div class="flex justify-between text-sm"><span>Uploading</span><span class="text-muted-foreground">{{ value }}%</span></div>
      <Progress v-model="value" />
    </div>
    <Progress :model-value="66" class="h-1" />
  </div>
</template>
