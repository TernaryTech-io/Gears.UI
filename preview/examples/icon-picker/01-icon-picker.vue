<!-- One of Tabler's 7,000 icons, by name: search with words in any order ("arrow up"); only the rows in view are drawn. v-model is the name, which `Icon` draws. -->
<script setup lang="ts">
import { ref } from 'vue'
import { FormField, Icon, IconPicker } from '@ternarytech-io/gears-ui'

const icon = ref<string | null>('shopping-cart')
</script>

<template>
  <div class="grid max-w-md gap-4">
    <FormField label="Menu icon" :description="`v-model: ${JSON.stringify(icon)}`">
      <IconPicker v-model="icon" />
    </FormField>
    <div v-if="icon" class="flex items-center gap-2 text-sm"><Icon :name="icon" /> {{ icon }}</div>
  </div>
</template>
