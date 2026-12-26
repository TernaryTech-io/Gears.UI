<!-- A text input that follows a pattern, with Maskito: `0` a digit, `a` a letter, `*` either; other characters are written for you. `show-mask` shows the blanks; `unmasked` keeps only what was typed. `number` makes it a number field with separators. -->
<script setup lang="ts">
import { ref } from 'vue'
import { IconPhone } from '@tabler/icons-vue'
import { FormField, InputMask } from '@ternarytech-io/gears-ui'

const phone = ref('')
const plate = ref('')
const iban = ref('DE89370400440532013000')
const amount = ref('')
</script>

<template>
  <div class="grid max-w-md gap-4">
    <FormField label="Phone" :description="`v-model: ${JSON.stringify(phone)}`">
      <InputMask v-model="phone" mask="(000) 000-0000" :icon="IconPhone" show-mask unmasked />
    </FormField>
    <FormField label="Product code" :description="`v-model: ${JSON.stringify(plate)}`">
      <InputMask v-model="plate" mask="aaa-0000" />
    </FormField>
    <FormField label="IBAN" :description="`v-model: ${JSON.stringify(iban)}`">
      <InputMask v-model="iban" mask="aa00 0000 0000 0000 0000 00" unmasked />
    </FormField>
    <FormField label="Amount" :description="`v-model: ${JSON.stringify(amount)}`">
      <InputMask v-model="amount" :number="{ thousandSeparator: ',', maximumFractionDigits: 2, prefix: '$ ' }" unmasked />
    </FormField>
  </div>
</template>
