<script setup lang="ts">
// A date field on shadcn-vue's Calendar (Reka UI), in a popover, or in place with `inline`. Dates
// are `YYYY-MM-DD` strings: one for `single`, an array for `multiple`, and [from, to] for `range`
// (shadcn-vue's Range Calendar). `min` and `max` limit them; `months` shows several months;
// `firstWeekday` is 0 (Sunday) or 1 (Monday). `format` is how dates show in the field ('DD.MM.YYYY',
// 'iso', …; the locale's own by default); the model keeps `YYYY-MM-DD`.
import { computed, ref } from 'vue'
import type { DateValue } from '@internationalized/date'
import { IconCalendar, IconX } from '@tabler/icons-vue'
import { cn } from 'cn'
import { Button } from '../ui/button'
import { Calendar } from '../ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { RangeCalendar } from '../ui/range-calendar'
import { useField } from '../../composables/useField'
import { formatDate, toDate } from '../../lib/dates'

const props = withDefaults(defineProps<{
  mode?: 'single' | 'multiple' | 'range'
  inline?: boolean
  min?: string
  max?: string
  months?: number
  firstWeekday?: 0 | 1
  format?: string
  locale?: string
  placeholder?: string
  clearable?: boolean
  disabled?: boolean
  invalid?: boolean
  id?: string
  class?: string
}>(), { mode: 'single', months: 1, firstWeekday: 1, placeholder: 'Pick a date' })

const model = defineModel<string | string[] | null | undefined>()
const field = useField(props)
const open = ref(false)

const list = computed(() => Array.isArray(model.value) ? model.value : model.value ? [model.value] : [])
const minValue = computed(() => toDate(props.min))
const maxValue = computed(() => toDate(props.max))

// Calendar: one date or several.
const calendarValue = computed({
  get: () => (props.mode === 'multiple' ? list.value.map(toDate).filter(Boolean) : toDate(list.value[0])) as never,
  set: (value: DateValue | DateValue[] | undefined) => {
    if (props.mode === 'multiple') model.value = ((value ?? []) as DateValue[]).map(d => d.toString()).sort()
    else {
      model.value = value ? (value as DateValue).toString() : null
      open.value = false
    }
  }
})
// Range Calendar: from and to.
const rangeValue = computed({
  get: () => ({ start: toDate(list.value[0]), end: toDate(list.value[1]) }) as never,
  set: (value: { start?: DateValue; end?: DateValue }) => {
    if (value?.start && value?.end) {
      model.value = [value.start.toString(), value.end.toString()]
      open.value = false
    }
  }
})

const text = computed(() => {
  if (!list.value.length) return ''
  const one = (d: string) => formatDate(d, props.format, props.locale)
  if (props.mode === 'range') return list.value.map(one).join(' – ')
  if (props.mode === 'multiple' && list.value.length > 2) return `${list.value.length} dates`
  return list.value.map(one).join(', ')
})
const clear = () => { model.value = props.mode === 'single' ? null : [] }
</script>

<template>
  <div v-if="inline" :class="cn('w-fit overflow-hidden rounded-2xl ring-1 ring-border', props.class)">
    <RangeCalendar v-if="mode === 'range'" v-model="rangeValue" :min-value="minValue" :max-value="maxValue" :number-of-months="months"
      :week-starts-on="firstWeekday" :locale="locale" :disabled="disabled" />
    <Calendar v-else v-model="calendarValue" :multiple="mode === 'multiple'" :min-value="minValue" :max-value="maxValue" :number-of-months="months"
      :week-starts-on="firstWeekday" :locale="locale" :disabled="disabled" />
  </div>
  <Popover v-else v-model:open="open">
    <div :class="cn('relative flex w-full items-center', props.class)">
      <PopoverTrigger as-child>
        <Button variant="outline" v-bind="field.attrs.value" :disabled="disabled"
          :class="cn('w-full justify-start bg-input/30 font-normal', !text && 'text-muted-foreground', clearable && text && 'pr-9')">
          <IconCalendar class="text-muted-foreground" />
          <span class="truncate">{{ text || placeholder }}</span>
        </Button>
      </PopoverTrigger>
      <button v-if="clearable && text && !disabled" type="button" aria-label="Clear"
        class="absolute right-2.5 flex size-5 items-center justify-center rounded-full text-muted-foreground hover:text-foreground" @click="clear">
        <IconX class="size-3.5" />
      </button>
    </div>
    <PopoverContent class="w-auto p-0" align="start">
      <RangeCalendar v-if="mode === 'range'" v-model="rangeValue" :min-value="minValue" :max-value="maxValue" :number-of-months="months"
        :week-starts-on="firstWeekday" :locale="locale" initial-focus />
      <Calendar v-else v-model="calendarValue" :multiple="mode === 'multiple'" :min-value="minValue" :max-value="maxValue" :number-of-months="months"
        :week-starts-on="firstWeekday" :locale="locale" initial-focus />
    </PopoverContent>
  </Popover>
</template>
