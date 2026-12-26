<script setup lang="ts">
// A text input that follows a pattern, with Maskito: `0` is a digit, `a` a letter, `*` either, and
// other characters are written for you, as in "(000) 000-0000". The pattern shows as the placeholder;
// `showMask` also keeps its blanks in the field while it's typed in. `number` makes it a number field instead (Maskito's number options:
// thousands and decimal separators, decimals, min, max, prefix, postfix). `options` are Maskito's
// own, for anything else, and win over both. v-model is the text as shown, or with `unmasked`,
// only what was typed (for a number, the number as text). 0.x's IMask `options` don't carry over.
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { Maskito, maskitoTransform, type MaskitoOptions } from '@maskito/core'
import { maskitoNumberOptionsGenerator, maskitoParseNumber, maskitoWithPlaceholder, type MaskitoNumberParams } from '@maskito/kit'
import { cn } from 'cn'
import { InputGroup, InputGroupAddon, InputGroupInput } from '../ui/input-group'
import AnyIcon from './internal/AnyIcon.vue'
import { useField } from '../../composables/useField'
import type { IconRef } from '../../types'

const props = defineProps<{
  mask?: string
  number?: MaskitoNumberParams
  options?: MaskitoOptions
  unmasked?: boolean
  showMask?: boolean
  placeholder?: string
  icon?: IconRef
  disabled?: boolean
  invalid?: boolean
  id?: string
  class?: string
}>()

const model = defineModel<string | null | undefined>()
const field = useField(props)
const wrapper = ref<InstanceType<typeof InputGroup>>()
const input = () => (wrapper.value?.$el as HTMLElement | undefined)?.querySelector('input') ?? null

const slots: Record<string, RegExp> = { 0: /\d/, a: /[a-z]/i, '*': /[a-z\d]/i }
const blank = '_'
// The placeholder the pattern shows: its fixed characters, and a blank where one is typed.
const shape = computed(() => props.mask ? [...props.mask].map(c => slots[c] ? blank : c).join('') : '')
const placeholderPlugin = computed(() => props.showMask && props.mask ? maskitoWithPlaceholder(shape.value, true) : null)

const options = computed<MaskitoOptions>(() => {
  if (props.options) return props.options
  if (props.number) return maskitoNumberOptionsGenerator(props.number)
  if (!props.mask) return { mask: /.*/ }
  const mask = [...props.mask].map(c => slots[c] ?? c)
  const plugin = placeholderPlugin.value
  return plugin ? { mask, plugins: plugin.plugins, preprocessors: plugin.preprocessors, postprocessors: plugin.postprocessors } : { mask }
})

// What was typed: the pattern's typed characters, or the number.
function typed(shown: string): string {
  if (props.number) {
    if (!shown) return ''
    const n = maskitoParseNumber(shown, props.number)
    return Number.isNaN(n) ? '' : String(n)
  }
  if (!props.mask) return shown
  const value = placeholderPlugin.value ? placeholderPlugin.value.removePlaceholder(shown) : shown
  return [...value].filter((c, i) => slots[props.mask![i] ?? ''] && c !== blank).join('')
}
// The text to show for a model value.
function shownFor(value: string): string {
  if (!value) return ''
  if (props.unmasked && props.mask) {
    // Pour the typed characters into the pattern.
    let k = 0
    let out = ''
    for (const c of props.mask) {
      if (k >= value.length) break
      out += slots[c] ? value[k++] : c
    }
    return maskitoTransform(out, options.value)
  }
  return maskitoTransform(value, options.value)
}

let maskito: Maskito | null = null
function attach() {
  maskito?.destroy()
  const el = input()
  if (!el) return
  maskito = new Maskito(el, options.value)
  el.value = shownFor(model.value ?? '')
}
function onInput(event: Event) {
  const shown = (event.target as HTMLInputElement).value
  const value = props.unmasked ? typed(shown) : (placeholderPlugin.value?.removePlaceholder(shown) ?? shown)
  if (value !== (model.value ?? '')) model.value = value
}

onMounted(attach)
watch(options, attach)
watch(model, value => {
  const el = input()
  if (!el) return
  const current = props.unmasked ? typed(el.value) : (placeholderPlugin.value?.removePlaceholder(el.value) ?? el.value)
  if ((value ?? '') !== current) el.value = shownFor(value ?? '')
})
onBeforeUnmount(() => maskito?.destroy())
</script>

<template>
  <InputGroup ref="wrapper" :class="cn(props.class)" :data-disabled="disabled || undefined">
    <InputGroupAddon v-if="icon"><AnyIcon :icon="icon" /></InputGroupAddon>
    <InputGroupInput v-bind="field.attrs.value" :placeholder="placeholder ?? (shape || undefined)" :disabled="disabled"
      inputmode="text" class="font-mono tabular-nums" @input="onInput" />
  </InputGroup>
</template>
