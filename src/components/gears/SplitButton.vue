<script setup lang="ts">
// A main action with a menu of others beside it: a Button Group of the button, which runs `click`,
// and an arrow that opens a Dropdown Menu of DropdownItem's items. `select` reports the item chosen.
import { IconChevronDown } from '@tabler/icons-vue'
import { cn } from 'cn'
import { Button, type ButtonVariants } from '../ui/button'
import { ButtonGroup } from '../ui/button-group'
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '../ui/dropdown-menu'
import { Spinner } from '../ui/spinner'
import AnyIcon from './internal/AnyIcon.vue'
import MenuEntries from './internal/MenuEntries.vue'
import type { DropdownItem, IconRef } from '../../types'

withDefaults(defineProps<{
  label?: string
  icon?: IconRef
  items: DropdownItem[] | DropdownItem[][]
  variant?: ButtonVariants['variant']
  size?: ButtonVariants['size']
  disabled?: boolean
  /** Only the menu is off. */
  menuDisabled?: boolean
  loading?: boolean
  block?: boolean
  align?: 'start' | 'end'
  /** The arrow's name, for screen readers. */
  menuLabel?: string
}>(), { variant: 'default', align: 'end', menuLabel: 'More actions' })

const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ click: [event: MouseEvent]; select: [item: DropdownItem, event: Event] }>()
</script>

<template>
  <ButtonGroup :class="cn(block && 'flex w-full')">
    <Button :variant="variant" :size="size" :disabled="disabled || loading" :class="cn(block && 'flex-1')" @click="emit('click', $event)">
      <Spinner v-if="loading" /><AnyIcon v-else-if="icon" :icon="icon" /><slot>{{ label }}</slot>
    </Button>
    <DropdownMenu v-model:open="open">
      <DropdownMenuTrigger as-child :disabled="disabled || menuDisabled">
        <Button :variant="variant" :size="size === 'xs' ? 'icon-xs' : size === 'sm' ? 'icon-sm' : size === 'lg' ? 'icon-lg' : 'icon'" :aria-label="menuLabel"
          :disabled="disabled || menuDisabled" :class="variant === 'default' && 'border-l border-l-primary-foreground/20'">
          <IconChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent :align="align" class="min-w-48">
        <MenuEntries :items="items" kind="dropdown" @select="(item, event) => emit('select', item, event)" />
      </DropdownMenuContent>
    </DropdownMenu>
  </ButtonGroup>
</template>
