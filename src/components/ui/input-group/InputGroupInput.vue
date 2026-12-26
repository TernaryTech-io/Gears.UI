<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from 'cn'
import { Input } from '../input'

// Gears: the model is declared here too, so a handler on update:modelValue has its value's type.
const props = defineProps<{
  defaultValue?: string | number
  modelValue?: string | number
  class?: HTMLAttributes['class']
}>()

const emits = defineEmits<{
  (e: 'update:modelValue', payload: string | number): void
}>()
</script>

<template>
  <Input
    data-slot="input-group-control"
    :default-value="props.defaultValue"
    :model-value="props.modelValue"
    :class="cn(
      'rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent flex-1',
      props.class,
    )"
    @update:model-value="v => emits('update:modelValue', v)"
  />
</template>
