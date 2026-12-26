<script setup lang="ts" generic="T">
// One choice from a few, all shown, on shadcn-vue's Radio Group. Items are values or { label,
// value, description, icon } objects. `variant`: a `list` of radios; `cards`, each choice a box with
// its description (shadcn-vue's choice cards), in `columns` on wider screens, for choices that need
// explaining, such as a project's database; `tiles`, each a picture with its label under it (the
// `preview` slot draws it, given the item and whether it's chosen), in a grid of tiles at least
// `tileWidth` wide, for choices you judge by eye, such as a theme's font.
import { computed } from 'vue'
import { cn } from 'cn'
import { FieldContent, FieldDescription, FieldLabel, FieldLegend, FieldSet, FieldTitle } from '../ui/field'
import { RadioGroup, RadioGroupItem } from '../ui/radio-group'
import AnyIcon from './internal/AnyIcon.vue'
import { useField } from '../../composables/useField'
import { toOptions } from '../../lib/options'
import type { SelectOption } from '../../types'

const props = withDefaults(defineProps<{
  items: (T | SelectOption<T>)[]
  orientation?: 'vertical' | 'horizontal'
  variant?: 'list' | 'cards' | 'tiles'
  columns?: 1 | 2 | 3
  tileWidth?: string
  disabled?: boolean
  invalid?: boolean
  legend?: string
  id?: string
}>(), { orientation: 'vertical', variant: 'list', columns: 1, tileWidth: '7rem' })

const model = defineModel<T | null | undefined>()
defineSlots<{ preview?(scope: { item: SelectOption<T>; checked: boolean }): unknown }>()
const field = useField(props)

const options = computed(() => toOptions(props.items))
const value = computed({
  get: () => {
    const i = options.value.findIndex(o => Object.is(o.value, model.value) || JSON.stringify(o.value) === JSON.stringify(model.value))
    return i < 0 ? undefined : String(i)
  },
  set: (index: string | undefined) => { model.value = index === undefined ? null : options.value[Number(index)]?.value }
})
const columnClass = computed(() => ({ 1: '', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3' })[props.columns])
const key = (i: number) => `${field.id.value}-${i}`
</script>

<template>
  <FieldSet :class="cn(disabled && 'opacity-60')">
    <FieldLegend v-if="legend" variant="label">{{ legend }}</FieldLegend>
    <RadioGroup v-model="value" :disabled="disabled" :aria-invalid="field.invalid.value || undefined" :aria-describedby="field.describedBy.value"
      :orientation="orientation"
      :class="cn(
        variant === 'list' && orientation === 'horizontal' && 'flex flex-wrap gap-x-6',
        variant === 'cards' && ['grid gap-3', columnClass],
        variant === 'tiles' && 'grid gap-3')"
      :style="variant === 'tiles' ? { gridTemplateColumns: `repeat(auto-fill, minmax(${tileWidth}, 1fr))` } : undefined">
      <template v-for="(item, i) in options" :key="i">
        <!-- A radio and its label -->
        <div v-if="variant === 'list'" class="flex items-start gap-3">
          <RadioGroupItem :id="key(i)" :value="String(i)" :disabled="item.disabled" class="mt-0.5" />
          <div class="grid gap-1">
            <FieldLabel :for="key(i)" class="font-normal">{{ item.label }}</FieldLabel>
            <FieldDescription v-if="item.description">{{ item.description }}</FieldDescription>
          </div>
        </div>
        <!-- A card -->
        <FieldLabel v-else-if="variant === 'cards'" :for="key(i)">
          <div data-slot="field" class="flex w-full items-start gap-3">
            <AnyIcon v-if="item.icon" :icon="item.icon" class="mt-0.5 size-5 shrink-0 text-muted-foreground" />
            <FieldContent>
              <FieldTitle>{{ item.label }}</FieldTitle>
              <FieldDescription v-if="item.description">{{ item.description }}</FieldDescription>
            </FieldContent>
            <RadioGroupItem :id="key(i)" :value="String(i)" :disabled="item.disabled" />
          </div>
        </FieldLabel>
        <!-- A tile -->
        <label v-else :for="key(i)"
          :class="cn('group/tile flex cursor-pointer flex-col gap-2 rounded-xl p-1 text-center text-sm has-focus-visible:ring-3 has-focus-visible:ring-ring/50',
            item.disabled && 'pointer-events-none opacity-50')">
          <div :class="cn('flex aspect-[4/3] items-center justify-center overflow-hidden rounded-lg bg-muted ring-1 ring-border transition-shadow',
            value === String(i) && 'ring-2 ring-primary')">
            <slot name="preview" :item="item" :checked="value === String(i)">
              <AnyIcon v-if="item.icon" :icon="item.icon" class="size-6 text-muted-foreground" />
            </slot>
          </div>
          <span :class="cn('truncate', value === String(i) && 'font-medium')">{{ item.label }}</span>
          <RadioGroupItem :id="key(i)" :value="String(i)" :disabled="item.disabled" class="sr-only" />
        </label>
      </template>
    </RadioGroup>
  </FieldSet>
</template>
