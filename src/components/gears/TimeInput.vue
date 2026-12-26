<script setup lang="ts">
// A time of day on Reka UI's Time Field: typed part by part (hours, minutes, seconds with
// `seconds`, AM or PM in 12 hours), or picked from a list at `step` minutes, behind the clock.
// v-model is always "HH:mm" (or "HH:mm:ss"), 24-hour, however it's shown; null when empty. `min`
// and `max` ("HH:mm") limit the list, and a typed time outside them shows as invalid.
// `hourCycle` is 12 or 24 (the locale's by default).
import { computed, nextTick, ref, watch } from 'vue'
import { TimeFieldInput, TimeFieldRoot } from 'reka-ui'
import type { Time } from '@internationalized/date'
import { IconClock } from '@tabler/icons-vue'
import { cn } from 'cn'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { useField } from '../../composables/useField'
import { inputLook } from '../../lib/options'
import { secondsOf, timeText, toTime } from '../../lib/dates'

const props = withDefaults(defineProps<{
  seconds?: boolean
  step?: 1 | 5 | 10 | 15 | 30 | 60 | null
  min?: string | null
  max?: string | null
  hourCycle?: 12 | 24
  locale?: string
  disabled?: boolean
  invalid?: boolean
  id?: string
  class?: string
}>(), { step: 30 })
const model = defineModel<string | null | undefined>()
const field = useField(props)

const time = computed({
  get: () => toTime(model.value) ?? null,
  set: (value: Time | null | undefined) => { model.value = value ? timeText(value, props.seconds) : null }
})
const outside = computed(() => {
  if (!model.value) return false
  const at = secondsOf(model.value)
  return (props.min && at < secondsOf(props.min)) || (props.max && at > secondsOf(props.max))
})

// The list: every `step` minutes within min and max.
const choices = computed(() => {
  if (!props.step) return []
  const from = props.min ? secondsOf(props.min) : 0
  const to = props.max ? secondsOf(props.max) : 24 * 3600 - 1
  const list: string[] = []
  for (let s = Math.ceil(from / (props.step * 60)) * props.step * 60; s <= to; s += props.step * 60) {
    list.push(timeText({ hour: Math.floor(s / 3600), minute: Math.floor(s / 60) % 60, second: 0 }, props.seconds))
  }
  return list
})
const label = (value: string) => new Intl.DateTimeFormat(props.locale, {
  hour: 'numeric', minute: '2-digit', hourCycle: props.hourCycle === 12 ? 'h12' : props.hourCycle === 24 ? 'h23' : undefined
}).format(new Date(2000, 0, 1, ...value.split(':').map(Number) as [number, number]))
const open = ref(false)
const listEl = ref<HTMLElement>()
watch(open, async isOpen => {
  if (!isOpen) return
  await nextTick()
  listEl.value?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'center' })
})
function choose(value: string) {
  model.value = value
  open.value = false
}
</script>

<template>
  <div :class="cn(inputLook, 'flex h-9 items-center gap-1 pr-1 pl-3', disabled && 'opacity-50', props.class)"
    :aria-invalid="field.invalid.value || outside || undefined">
    <TimeFieldRoot :id="field.id.value" v-slot="{ segments }" v-model="time" :granularity="seconds ? 'second' : 'minute'"
      :hour-cycle="hourCycle" :locale="locale" :disabled="disabled" :aria-describedby="field.describedBy.value" class="flex flex-1 items-center">
      <template v-for="item in segments" :key="item.part">
        <TimeFieldInput v-if="item.part === 'literal'" :part="item.part" class="text-muted-foreground">{{ item.value }}</TimeFieldInput>
        <TimeFieldInput v-else :part="item.part"
          class="rounded-md px-0.5 tabular-nums outline-hidden focus:bg-accent focus:text-accent-foreground data-placeholder:text-muted-foreground">
          {{ item.value }}
        </TimeFieldInput>
      </template>
    </TimeFieldRoot>
    <Popover v-if="step" v-model:open="open">
      <PopoverTrigger as-child>
        <button type="button" :disabled="disabled" aria-label="Choose a time"
          class="flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground">
          <IconClock class="size-4" />
        </button>
      </PopoverTrigger>
      <PopoverContent class="w-36 p-1" align="end">
        <div ref="listEl" role="listbox" aria-label="Times" class="max-h-64 overflow-y-auto">
          <button v-for="choice in choices" :key="choice" type="button" role="option" :aria-selected="choice === model"
            :class="cn('flex w-full rounded-lg px-3 py-1.5 text-left text-sm tabular-nums hover:bg-accent', choice === model && 'bg-accent font-medium')"
            @click="choose(choice)">
            {{ label(choice) }}
          </button>
        </div>
      </PopoverContent>
    </Popover>
  </div>
</template>
