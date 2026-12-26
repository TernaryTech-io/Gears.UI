<!-- Short values typed one at a time: Enter or a comma adds one, Backspace removes the last, a paste of "a, b" adds both. shadcn-vue's Tags Input underneath. -->
<script setup lang="ts">
import { ref } from 'vue'
import { InputTags } from '@ternarytech-io/gears-ui'

const tags = ref(['orders', 'export'])
</script>

<template>
  <div class="grid max-w-md gap-2">
    <InputTags v-model="tags" placeholder="Add a tag" />
    <p class="text-sm text-muted-foreground">{{ JSON.stringify(tags) }}</p>
  </div>
</template>
