<script setup lang="ts">
// A color field on Reka UI's color parts: a swatch that opens a picker (saturation and brightness,
// hue, transparency with `alpha`, and `swatches` to pick from), and the value as text to type. `format`
// is how the value is written: hex (the default), rgb or hsl. `swatchesOnly` limits the choice to
// the swatches. v-model is the color as text, or null for none.
import { computed, ref, watch } from 'vue'
import {
  ColorAreaArea, ColorAreaRoot, ColorAreaThumb, ColorSliderRoot, ColorSliderThumb, ColorSliderTrack, ColorSwatchPickerItem,
  ColorSwatchPickerItemSwatch, ColorSwatchPickerRoot, colorToString, convertToHsb, isValidColor, normalizeColor, parseColor, type Color
} from 'reka-ui'
import { cn } from 'cn'
import { InputGroup, InputGroupAddon, InputGroupInput } from '../ui/input-group'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { useField } from '../../composables/useField'

const props = withDefaults(defineProps<{
  format?: 'hex' | 'rgb' | 'hsl'
  alpha?: boolean
  swatches?: string[]
  swatchesOnly?: boolean
  placeholder?: string
  disabled?: boolean
  invalid?: boolean
  id?: string
  class?: string
}>(), { format: 'hex', placeholder: '#000000' })
const model = defineModel<string | null | undefined>()
const field = useField(props)

// The color being picked, kept as HSB so the hue survives grays; the model is written from it.
const fallback = parseColor('#3b82f6')
const color = ref<Color>(toHsb(model.value) ?? fallback)
let written = model.value ?? ''
function toHsb(value: string | null | undefined): Color | undefined {
  if (!value || !isValidColor(value)) return undefined
  return convertToHsb(normalizeColor(value))
}
function write(next: Color) {
  color.value = next
  written = colorToString(next, props.format)
  model.value = written
  text.value = written
}
watch(model, value => {
  if ((value ?? '') === written) return
  const next = toHsb(value)
  if (next) color.value = next
  written = value ?? ''
  text.value = value ?? ''
})
const update = (value: string | Color) => write(convertToHsb(normalizeColor(value)))

// The field's text: committed when it's a color, on Enter or leaving.
const text = ref(model.value ?? '')
function commit() {
  if (!text.value) { model.value = null; written = ''; return }
  if (isValidColor(text.value)) update(text.value)
  text.value = model.value ?? ''
}
const shown = computed(() => model.value && isValidColor(model.value) ? model.value : 'transparent')
const swatchValue = computed(() => props.swatches?.find(s => isValidColor(s) && model.value && colorToString(normalizeColor(s), 'hex') === colorToString(normalizeColor(model.value), 'hex')))
</script>

<template>
  <Popover>
    <InputGroup :class="cn(props.class)" :data-disabled="disabled || undefined">
      <InputGroupAddon>
        <PopoverTrigger as-child>
          <button type="button" :disabled="disabled" aria-label="Pick a color"
            class="size-6 rounded-full shadow-sm ring-1 ring-foreground/15 [background-image:repeating-conic-gradient(#ccc_0_25%,#fff_0_50%)] [background-size:8px_8px]">
            <span class="block size-full rounded-full" :style="{ background: shown }" />
          </button>
        </PopoverTrigger>
      </InputGroupAddon>
      <InputGroupInput v-bind="field.attrs.value" v-model="text" :placeholder="placeholder" :readonly="swatchesOnly" :disabled="disabled"
        class="font-mono" spellcheck="false" @keydown.enter.prevent="commit" @blur="commit" />
    </InputGroup>
    <PopoverContent class="grid w-64 gap-3 p-3" align="start">
      <template v-if="!swatchesOnly">
        <ColorAreaRoot :model-value="color" color-space="hsb" x-channel="saturation" y-channel="brightness" @update:model-value="update">
          <ColorAreaArea class="relative h-40 w-full rounded-xl">
            <ColorAreaThumb class="size-4 rounded-full border-2 border-white shadow-md ring-1 ring-black/20 focus-visible:ring-3 focus-visible:ring-ring/50" />
          </ColorAreaArea>
        </ColorAreaRoot>
        <ColorSliderRoot :model-value="color" channel="hue" color-space="hsb" class="relative flex h-4 w-full items-center" @update:model-value="update">
          <ColorSliderTrack class="relative h-3 w-full rounded-full" />
          <ColorSliderThumb class="block size-4 rounded-full border-2 border-white shadow-md ring-1 ring-black/20 focus-visible:ring-3 focus-visible:ring-ring/50" aria-label="Hue" />
        </ColorSliderRoot>
        <ColorSliderRoot v-if="alpha" :model-value="color" channel="alpha" color-space="hsb" class="relative flex h-4 w-full items-center" @update:model-value="update">
          <ColorSliderTrack class="relative h-3 w-full rounded-full" />
          <ColorSliderThumb class="block size-4 rounded-full border-2 border-white shadow-md ring-1 ring-black/20 focus-visible:ring-3 focus-visible:ring-ring/50" aria-label="Transparency" />
        </ColorSliderRoot>
      </template>
      <ColorSwatchPickerRoot v-if="swatches?.length" :model-value="swatchValue" class="flex flex-wrap gap-1.5"
        @update:model-value="v => v && update(String(v))">
        <ColorSwatchPickerItem v-for="swatch in swatches" :key="swatch" :value="swatch"
          class="rounded-full outline-hidden focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=checked]:ring-2 data-[state=checked]:ring-ring">
          <ColorSwatchPickerItemSwatch class="size-6 rounded-full ring-1 ring-foreground/15" />
        </ColorSwatchPickerItem>
      </ColorSwatchPickerRoot>
    </PopoverContent>
  </Popover>
</template>
