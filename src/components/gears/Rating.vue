<script setup lang="ts">
// A rating, from 1 to `max`, as a row of stars (or hearts, or circles): click one to choose it, click
// the chosen one again to clear it (with `clearable`). Pointing previews; the arrow keys, Home and
// End change it, as a radio group. `color` is any CSS color (the theme's primary by default).
// v-model is the rating, or null for none.
import { computed, ref } from 'vue'
import { cn } from 'cn'
import { useField } from '../../composables/useField'

const props = withDefaults(defineProps<{
  max?: number
  shape?: 'star' | 'heart' | 'circle'
  color?: string
  size?: 'sm' | 'md' | 'lg'
  readonly?: boolean
  disabled?: boolean
  clearable?: boolean
  label?: string
  id?: string
}>(), { max: 5, shape: 'star', size: 'md', label: 'Rating' })
const model = defineModel<number | null | undefined>()
const field = useField(props)

const paths = {
  star: 'M12 17.75l-6.172 3.245l1.179 -6.873l-5 -4.867l6.9 -1l3.086 -6.253l3.086 6.253l6.9 1l-5 4.867l1.179 6.873z',
  heart: 'M19.5 12.572l-7.5 7.428l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572',
  circle: 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0'
}
const hover = ref<number | null>(null)
const shown = computed(() => hover.value ?? model.value ?? 0)
const still = computed(() => props.readonly || props.disabled)
const sizeClass = computed(() => ({ sm: 'size-4', md: 'size-6', lg: 'size-8' })[props.size])
const buttons = ref<HTMLButtonElement[]>([])

function choose(n: number) {
  if (still.value) return
  model.value = props.clearable && model.value === n ? null : n
}
function key(event: KeyboardEvent) {
  if (still.value) return
  const now = model.value ?? 0
  const next = { ArrowRight: now + 1, ArrowUp: now + 1, ArrowLeft: now - 1, ArrowDown: now - 1, Home: 1, End: props.max }[event.key]
  if (next === undefined) return
  event.preventDefault()
  const n = Math.min(props.max, Math.max(props.clearable ? 0 : 1, next))
  model.value = n || null
  buttons.value[Math.max(0, n - 1)]?.focus()
}
</script>

<template>
  <div :id="field.id.value" role="radiogroup" :aria-label="label" :aria-describedby="field.describedBy.value" :aria-readonly="readonly || undefined"
    :aria-disabled="disabled || undefined" :class="cn('inline-flex items-center gap-0.5', disabled && 'opacity-50')"
    :style="{ color: color ?? 'var(--primary)' }" @mouseleave="hover = null" @keydown="key">
    <button v-for="n in max" :key="n" ref="buttons" type="button" role="radio" :aria-checked="model === n" :aria-label="`${n} of ${max}`"
      :tabindex="(model ?? 1) === n ? 0 : -1" :disabled="disabled"
      :class="cn('rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50', still ? 'cursor-default' : 'cursor-pointer transition-transform hover:scale-110')"
      @mouseenter="!still && (hover = n)" @click="choose(n)">
      <svg viewBox="0 0 24 24" :class="sizeClass" aria-hidden="true">
        <path :d="paths[shape]" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" :fill="n <= shown ? 'currentColor' : 'none'"
          :opacity="n <= shown ? 1 : 0.35" />
      </svg>
    </button>
  </div>
</template>
