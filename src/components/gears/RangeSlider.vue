<script setup lang="ts">
// A number, or a range with two handles when v-model is [from, to], on shadcn-vue's Slider. Values
// snap to `step`; `showValue` writes the value (or range) above it, with `format` for its text
// (such as v => `${v} €`).
import { computed } from 'vue'
import { Slider } from '../ui/slider'
import { useField } from '../../composables/useField'

const props = withDefaults(defineProps<{
  min?: number
  max?: number
  step?: number
  showValue?: boolean
  format?: (value: number) => string
  disabled?: boolean
  label?: string
  id?: string
}>(), { min: 0, max: 100, step: 1 })
const model = defineModel<number | [number, number] | null | undefined>()
const field = useField(props)

const values = computed({
  get: () => Array.isArray(model.value) ? [...model.value] : [model.value ?? props.min],
  set: (value: number[] | undefined) => {
    if (!value) return
    model.value = Array.isArray(model.value) ? [value[0]!, value[1]!] : value[0]!
  }
})
// As many decimals as the step has, so 0.1 steps show 0.3, not 0.30000000000000004.
const decimals = computed(() => (String(props.step).split('.')[1] ?? '').length)
const text = (n: number) => props.format ? props.format(n) : n.toFixed(decimals.value)
</script>

<template>
  <div class="grid gap-3">
    <div v-if="showValue" class="text-sm font-medium tabular-nums">{{ values.map(text).join(' – ') }}</div>
    <Slider v-model="values" :min="min" :max="max" :step="step" :disabled="disabled" :aria-label="label"
      :aria-describedby="field.describedBy.value" :id="field.id.value" />
  </div>
</template>
