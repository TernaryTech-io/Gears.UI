<script setup lang="ts">
// Copies `text` to the clipboard, and says so for a moment after. With no label it's a square icon
// button, and the label is its tooltip. Emits `copied`, or `error` when the browser refuses (the
// clipboard needs https or localhost). Takes Button's `variant` and `size`.
import { computed, onBeforeUnmount, ref } from 'vue'
import { IconCheck, IconCopy } from '@tabler/icons-vue'
import { Button, type ButtonVariants } from '../ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip'

const props = withDefaults(defineProps<{
  text: string
  label?: string
  copiedLabel?: string
  /** Show only the icon. */
  iconOnly?: boolean
  variant?: ButtonVariants['variant']
  size?: ButtonVariants['size']
  /** How long "Copied" shows, in milliseconds. */
  delay?: number
}>(), { label: 'Copy', copiedLabel: 'Copied', variant: 'outline', delay: 2000 })

const emit = defineEmits<{ copied: []; error: [] }>()

const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

const size = computed(() => props.size ?? (props.iconOnly ? 'icon' : 'default'))

async function copy() {
  try {
    await navigator.clipboard.writeText(props.text)
    copied.value = true
    emit('copied')
    clearTimeout(timer)
    timer = setTimeout(() => { copied.value = false }, props.delay)
  } catch {
    emit('error')
  }
}

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <Tooltip v-if="iconOnly">
    <TooltipTrigger as-child>
      <Button :variant="variant" :size="size" :aria-label="copied ? copiedLabel : label" @click="copy">
        <IconCheck v-if="copied" class="text-success" />
        <IconCopy v-else />
      </Button>
    </TooltipTrigger>
    <TooltipContent>{{ copied ? copiedLabel : label }}</TooltipContent>
  </Tooltip>
  <Button v-else :variant="variant" :size="size" @click="copy">
    <IconCheck v-if="copied" class="text-success" />
    <IconCopy v-else />
    {{ copied ? copiedLabel : label }}
  </Button>
</template>
