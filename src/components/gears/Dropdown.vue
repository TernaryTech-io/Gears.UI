<script setup lang="ts">
// A menu under a button, from data: shadcn-vue's Dropdown Menu, with the items DropdownItem
// describes (groups as an array of arrays, `label` headings, submenus, shortcuts, links, actions,
// and why an item is off). The button is a Button with `label`, `icon`, `variant` and `size`; the
// default slot replaces it (it's the trigger, as-child). For menus with checkboxes or radio items,
// use Dropdown Menu's parts directly.
import { IconChevronDown } from '@tabler/icons-vue'
import { Button, type ButtonVariants } from '../ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '../ui/dropdown-menu'
import AnyIcon from './internal/AnyIcon.vue'
import MenuEntries from './internal/MenuEntries.vue'
import type { DropdownItem, IconRef } from '../../types'

withDefaults(defineProps<{
  items: DropdownItem[] | DropdownItem[][]
  label?: string
  icon?: IconRef
  variant?: ButtonVariants['variant']
  size?: ButtonVariants['size']
  align?: 'start' | 'center' | 'end'
  side?: 'top' | 'right' | 'bottom' | 'left'
  disabled?: boolean
  contentClass?: string
}>(), { variant: 'outline', align: 'start', side: 'bottom' })

const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{ select: [item: DropdownItem, event: Event] }>()
</script>

<template>
  <DropdownMenu v-model:open="open">
    <DropdownMenuTrigger as-child :disabled="disabled">
      <slot>
        <Button :variant="variant" :size="size" :disabled="disabled">
          <AnyIcon v-if="icon" :icon="icon" />{{ label }}<IconChevronDown v-if="label" class="-mr-1 opacity-60" />
        </Button>
      </slot>
    </DropdownMenuTrigger>
    <DropdownMenuContent :align="align" :side="side" :class="contentClass ?? 'min-w-48'">
      <MenuEntries :items="items" kind="dropdown" @select="(item, event) => emit('select', item, event)" />
    </DropdownMenuContent>
  </DropdownMenu>
</template>
