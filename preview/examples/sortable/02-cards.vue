<!-- Without handles, the whole item drags. -->
<script setup lang="ts">
import { ref } from 'vue'
import { Sortable } from '@ternarytech-io/gears-ui'

const steps = ref(['Validate the order', 'Charge the card', 'Reserve the stock', 'Send the email'])
</script>

<template>
  <Sortable v-model="steps" class="flex max-w-sm flex-col gap-2">
    <template #item="{ item, index }">
      <div class="flex items-center gap-3 rounded-xl border bg-card px-3 py-2.5 text-sm shadow-xs">
        <span class="flex size-6 items-center justify-center rounded-full bg-primary/10 text-xs font-medium text-primary">{{ index + 1 }}</span>
        {{ item }}
      </div>
    </template>
  </Sortable>
</template>
