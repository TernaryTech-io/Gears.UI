<!-- A time of day on Reka UI's Time Field: typed part by part, or picked from the list behind the clock, every `step` minutes within `min` and `max`. v-model is "HH:mm" (or "HH:mm:ss" with `seconds`), 24-hour, however it's shown. -->
<script setup lang="ts">
import { ref } from 'vue'
import { FormField, TimeInput } from '@ternarytech-io/gears-ui'

const opens = ref<string | null>('09:00')
const closes = ref<string | null>('17:30')
const logged = ref<string | null>('13:45:10')
</script>

<template>
  <div class="grid max-w-md gap-4">
    <FormField label="Opens" :description="`v-model: ${JSON.stringify(opens)}`">
      <TimeInput v-model="opens" :step="15" min="06:00" max="12:00" :hour-cycle="24" />
    </FormField>
    <FormField label="Closes (12-hour)" :description="`v-model: ${JSON.stringify(closes)}`">
      <TimeInput v-model="closes" :hour-cycle="12" />
    </FormField>
    <FormField label="Logged at" :description="`v-model: ${JSON.stringify(logged)}`">
      <TimeInput v-model="logged" seconds :step="null" />
    </FormField>
  </div>
</template>
