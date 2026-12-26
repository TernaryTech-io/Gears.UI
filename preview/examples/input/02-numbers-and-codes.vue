<!-- Number Field (TInputNumber in 0.x) steps by buttons and arrow keys, within min and max; `format-options` are Intl's. Input OTP and Pin Input take a code a character at a time. -->
<script setup lang="ts">
import { ref } from 'vue'
import {
  InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot, NumberField, NumberFieldContent, NumberFieldDecrement, NumberFieldIncrement,
  NumberFieldInput
} from '@ternarytech-io/gears-ui'

const quantity = ref(3)
const price = ref(19.9)
const code = ref('')
</script>

<template>
  <div class="grid max-w-md gap-4">
    <NumberField v-model="quantity" :min="1" :max="99">
      <NumberFieldContent><NumberFieldDecrement /><NumberFieldInput /><NumberFieldIncrement /></NumberFieldContent>
    </NumberField>
    <NumberField v-model="price" :step="0.1" :format-options="{ style: 'currency', currency: 'EUR' }">
      <NumberFieldContent><NumberFieldDecrement /><NumberFieldInput /><NumberFieldIncrement /></NumberFieldContent>
    </NumberField>
    <InputOTP v-model="code" :maxlength="6">
      <InputOTPGroup><InputOTPSlot v-for="i in 3" :key="i" :index="i - 1" /></InputOTPGroup>
      <InputOTPSeparator />
      <InputOTPGroup><InputOTPSlot v-for="i in 3" :key="i" :index="i + 2" /></InputOTPGroup>
    </InputOTP>
    <p class="text-sm text-muted-foreground">Code: {{ code || '—' }}</p>
  </div>
</template>
