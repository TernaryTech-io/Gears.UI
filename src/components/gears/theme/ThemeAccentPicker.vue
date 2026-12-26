<script setup lang="ts">
// An app theme's accent: shadcn-vue's theme colors as swatches (arrow keys move between them), or
// with `custom` (on by default) any color, typed or picked. v-model is the accent's name, or #rrggbb.
import { computed } from 'vue'
import { IconCheck } from '@tabler/icons-vue'
import { cn } from 'cn'
import { ToggleGroup, ToggleGroupItem } from '../../ui/toggle-group'
import { Tooltip, TooltipContent, TooltipTrigger } from '../../ui/tooltip'
import ColorPicker from '../ColorPicker.vue'
import { isCustomAccent, themeAccents, themeAccentSwatches, type ThemeAccent } from '../../../theme'

withDefaults(defineProps<{ custom?: boolean; disabled?: boolean }>(), { custom: true })
const model = defineModel<ThemeAccent | undefined>()

const swatch = (name: string) => name === 'neutral' ? 'var(--foreground)' : themeAccentSwatches[name]
const named = computed({
  get: () => isCustomAccent(model.value) ? 'custom' : (model.value ?? 'blue'),
  set: (value: string | undefined) => {
    if (!value) return
    model.value = value === 'custom' ? (isCustomAccent(model.value) ? model.value : '#e11d48') : value as ThemeAccent
  }
})
const hex = computed({
  get: () => isCustomAccent(model.value) ? model.value : null,
  set: (value: string | null) => { if (value && isCustomAccent(value)) model.value = value }
})
</script>

<template>
  <div class="grid gap-3">
    <ToggleGroup :spacing="1.5" v-model="named" type="single" :disabled="disabled" class="flex flex-wrap justify-start" aria-label="Accent">
      <Tooltip v-for="accent in themeAccents" :key="accent.value">
        <TooltipTrigger as-child>
          <ToggleGroupItem :value="accent.value" :aria-label="accent.label"
            class="size-8 min-w-0 rounded-full p-0 ring-offset-2 ring-offset-background aria-pressed:bg-transparent aria-pressed:ring-2 aria-pressed:ring-ring">
            <span class="flex size-6 items-center justify-center rounded-full text-white" :style="{ background: swatch(accent.value) }">
              <IconCheck v-if="named === accent.value" class="size-3.5" :class="accent.value === 'neutral' && 'text-background'" />
            </span>
          </ToggleGroupItem>
        </TooltipTrigger>
        <TooltipContent>{{ accent.label }}</TooltipContent>
      </Tooltip>
      <Tooltip v-if="custom">
        <TooltipTrigger as-child>
          <ToggleGroupItem value="custom" aria-label="Custom color"
            class="size-8 min-w-0 rounded-full p-0 ring-offset-2 ring-offset-background aria-pressed:bg-transparent aria-pressed:ring-2 aria-pressed:ring-ring">
            <span :class="cn('size-6 rounded-full', !hex && '[background:conic-gradient(red,yellow,lime,aqua,blue,magenta,red)]')"
              :style="hex ? { background: hex } : undefined" />
          </ToggleGroupItem>
        </TooltipTrigger>
        <TooltipContent>Custom</TooltipContent>
      </Tooltip>
    </ToggleGroup>
    <ColorPicker v-if="custom && named === 'custom'" v-model="hex" :disabled="disabled" class="max-w-48" />
  </div>
</template>
