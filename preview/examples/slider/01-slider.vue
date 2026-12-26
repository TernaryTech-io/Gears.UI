<!-- A number, or a range with two handles when v-model is [from, to] (TRangeSlider in 0.x), on shadcn-vue's Slider. `show-value` writes it above; `format` is its text. -->
<script setup lang="ts">
import { ref } from 'vue'
import { RangeSlider, Slider } from '@ternarytech-io/gears-ui'

const volume = ref<number | [number, number] | null>(40)
const price = ref<number | [number, number] | null>([20, 80])
const raw = ref([0.3])
</script>

<template>
  <div class="grid max-w-md gap-8">
    <RangeSlider v-model="volume" show-value label="Volume" />
    <RangeSlider v-model="price" :max="200" :step="5" show-value :format="v => `€${v}`" label="Price" />
    <div class="grid gap-2">
      <Slider v-model="raw" :max="1" :step="0.1" />
      <span class="text-sm text-muted-foreground">shadcn-vue's Slider: {{ raw }}</span>
    </div>
  </div>
</template>
