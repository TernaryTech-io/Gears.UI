<!-- With `inline`, the calendar shows in place instead of a field. shadcn-vue's Calendar and Range Calendar can be used directly too. -->
<script setup lang="ts">
import { ref } from 'vue'
import { DatePicker } from '@ternarytech-io/gears-ui'

const day = ref<string | string[] | null>('2026-12-19')
</script>

<template>
  <div class="flex flex-wrap items-start gap-4">
    <DatePicker v-model="day" inline />
    <p class="text-sm text-muted-foreground">{{ day }}</p>
  </div>
</template>
