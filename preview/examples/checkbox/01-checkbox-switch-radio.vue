<!-- shadcn-vue's Checkbox (it can be partly checked), Switch and Radio Group, each with a Label. -->
<script setup lang="ts">
import { ref } from 'vue'
import { Checkbox, Label, RadioGroup, RadioGroupItem, Switch } from '@ternarytech-io/gears-ui'

const checked = ref<boolean | 'indeterminate'>('indeterminate')
const on = ref(true)
const level = ref('info')
</script>

<template>
  <div class="grid max-w-md gap-6">
    <div class="flex items-center gap-2"><Checkbox id="example-check" v-model="checked" /><Label for="example-check">Some rows chosen</Label></div>
    <div class="flex items-center gap-2"><Switch id="example-switch" v-model="on" /><Label for="example-switch">Write a log</Label></div>
    <RadioGroup v-model="level" class="flex gap-6">
      <div v-for="l in ['debug', 'info', 'warning', 'error']" :key="l" class="flex items-center gap-2">
        <RadioGroupItem :id="`example-level-${l}`" :value="l" /><Label :for="`example-level-${l}`">{{ l }}</Label>
      </div>
    </RadioGroup>
  </div>
</template>
