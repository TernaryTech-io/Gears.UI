<script setup lang="ts">
// A menu where you right-click (or press the Menu key or Shift+F10 on something focused in it): the
// default slot is the area it belongs to. shadcn-vue's Context Menu, with DropdownItem's items.
// `items` can be a function of the event, so a list's rows each get their own menu (find the row
// from `event.target`); an empty list opens nothing.
import { ref } from 'vue'
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from '../ui/context-menu'
import MenuEntries from './internal/MenuEntries.vue'
import type { DropdownItem } from '../../types'

type Items = DropdownItem[] | DropdownItem[][]
const props = withDefaults(defineProps<{
  items: Items | ((event: MouseEvent) => Items)
  disabled?: boolean
  /** The area's element. */
  as?: string
}>(), { as: 'div' })
const emit = defineEmits<{ select: [item: DropdownItem, event: Event]; 'update:open': [open: boolean] }>()

const shown = ref<Items>([])
const isEmpty = (items: Items) => (Array.isArray(items[0]) ? (items as DropdownItem[][]).every(g => !g.length) : !items.length)

// Reka opens the menu on the contextmenu event; when there's nothing to show, the event is stopped
// before it gets there, and the browser's own menu shows.
function opening(event: MouseEvent) {
  if (props.disabled) return
  const items = typeof props.items === 'function' ? props.items(event) : props.items
  if (isEmpty(items)) { event.stopPropagation(); return }
  shown.value = items
}
</script>

<template>
  <ContextMenu @update:open="emit('update:open', $event)">
    <ContextMenuTrigger :as="as" :disabled="disabled" @contextmenu.capture="opening">
      <slot />
    </ContextMenuTrigger>
    <ContextMenuContent class="min-w-48">
      <MenuEntries :items="shown" kind="context" @select="(item, event) => emit('select', item, event)" />
    </ContextMenuContent>
  </ContextMenu>
</template>
