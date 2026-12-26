<!-- A date field on shadcn-vue's Calendar, in a popover: one date, several (`multiple`), or a `range` [from, to] on the Range Calendar. Dates are `YYYY-MM-DD`; `format` is how they show ('DD.MM.YYYY', 'iso', or the locale's own). `min` and `max` limit them. -->
<script setup lang="ts">
import { ref } from 'vue'
import { DatePicker, FormField } from '@ternarytech-io/gears-ui'

const due = ref<string | string[] | null>('2026-12-24')
const holidays = ref<string | string[] | null>(['2026-12-25', '2026-12-26'])
const stay = ref<string | string[] | null>(['2027-01-04', '2027-01-08'])
</script>

<template>
  <div class="grid max-w-md gap-4">
    <FormField label="Due" :description="`v-model: ${JSON.stringify(due)}`">
      <DatePicker v-model="due" clearable min="2026-12-01" />
    </FormField>
    <FormField label="Holidays" :description="`v-model: ${JSON.stringify(holidays)}`">
      <DatePicker v-model="holidays" mode="multiple" format="DD.MM.YYYY" />
    </FormField>
    <FormField label="Stay" :description="`v-model: ${JSON.stringify(stay)}`">
      <DatePicker v-model="stay" mode="range" :months="2" format="D MMM YYYY" />
    </FormField>
  </div>
</template>
