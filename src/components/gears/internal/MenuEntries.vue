<script setup lang="ts">
// A menu's entries from DropdownItem data, drawn with Dropdown Menu's parts or Context Menu's
// (`kind`): groups split by separators, `label` headings, icons, shortcuts (`kbd`), submenus
// (`children`), `color: 'error'` as destructive, links (`to`, `href`) and actions (`onSelect`). A
// disabled item with a `reason` stays hoverable, so the reason can show in a tooltip, but can't be
// chosen.
import { computed } from 'vue'
import { cn } from 'cn'
import {
  DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger
} from '../../ui/dropdown-menu'
import {
  ContextMenuItem, ContextMenuLabel, ContextMenuSeparator, ContextMenuShortcut, ContextMenuSub, ContextMenuSubContent, ContextMenuSubTrigger
} from '../../ui/context-menu'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../../ui/tooltip'
import AnyIcon from './AnyIcon.vue'
import MenuEntries from './MenuEntries.vue'
import type { DropdownItem } from '../../../types'

const props = defineProps<{ items: DropdownItem[] | DropdownItem[][]; kind: 'dropdown' | 'context' }>()
const emit = defineEmits<{ select: [item: DropdownItem, event: Event] }>()

const parts = computed(() => props.kind === 'dropdown'
  ? { Item: DropdownMenuItem, Label: DropdownMenuLabel, Separator: DropdownMenuSeparator, Shortcut: DropdownMenuShortcut, Sub: DropdownMenuSub, SubContent: DropdownMenuSubContent, SubTrigger: DropdownMenuSubTrigger }
  : { Item: ContextMenuItem, Label: ContextMenuLabel, Separator: ContextMenuSeparator, Shortcut: ContextMenuShortcut, Sub: ContextMenuSub, SubContent: ContextMenuSubContent, SubTrigger: ContextMenuSubTrigger })

const groups = computed(() => (Array.isArray(props.items[0]) ? props.items as DropdownItem[][] : [props.items as DropdownItem[]]).filter(g => g.length))
const blocked = (item: DropdownItem) => !!(item.disabled && item.reason)
// Reka writes the item's own aria-disabled after the attributes it's given, so a blocked item's is set
// after each render, on its element.
const vBlocked = {
  mounted: (el: HTMLElement, { value }: { value: boolean }) => { if (value) el.setAttribute('aria-disabled', 'true') },
  updated: (el: HTMLElement, { value }: { value: boolean }) => { if (value) el.setAttribute('aria-disabled', 'true'); else if (!el.hasAttribute('data-disabled')) el.removeAttribute('aria-disabled') }
}

function choose(item: DropdownItem, event: Event) {
  if (blocked(item)) { event.preventDefault(); return }
  item.onSelect?.(event)
  emit('select', item, event)
}
</script>

<template>
  <TooltipProvider :delay-duration="300">
    <template v-for="(group, g) in groups" :key="g">
      <component :is="parts.Separator" v-if="g > 0" />
      <template v-for="(item, i) in group" :key="`${g}-${i}`">
        <component :is="parts.Label" v-if="item.type === 'label'">{{ item.label }}</component>
        <component :is="parts.Sub" v-else-if="item.children">
          <component :is="parts.SubTrigger" :disabled="item.disabled">
            <AnyIcon v-if="item.icon" :icon="item.icon" />{{ item.label }}
          </component>
          <component :is="parts.SubContent">
            <MenuEntries :items="item.children" :kind="kind" @select="(child, event) => emit('select', child, event)" />
          </component>
        </component>
        <Tooltip v-else :disabled="!blocked(item)">
          <TooltipTrigger as-child>
            <component :is="parts.Item" :as-child="!!(item.to || item.href) && !item.disabled" :disabled="item.disabled && !item.reason"
              :variant="item.color === 'error' ? 'destructive' : 'default'" v-blocked="blocked(item)"
              :class="cn(blocked(item) && 'opacity-50 focus:bg-transparent', item.description && 'items-start')" @select="choose(item, $event)">
              <RouterLink v-if="item.to && !item.disabled" :to="item.to">
                <AnyIcon v-if="item.icon" :icon="item.icon" />{{ item.label }}
                <component :is="parts.Shortcut" v-if="item.kbd">{{ item.kbd.join('+') }}</component>
              </RouterLink>
              <a v-else-if="item.href && !item.disabled" :href="item.href" target="_blank" rel="noopener">
                <AnyIcon v-if="item.icon" :icon="item.icon" />{{ item.label }}
                <component :is="parts.Shortcut" v-if="item.kbd">{{ item.kbd.join('+') }}</component>
              </a>
              <template v-else>
                <AnyIcon v-if="item.icon" :icon="item.icon" :class="item.description && 'mt-0.5'" />
                <span v-if="item.description" class="grid gap-0.5">{{ item.label }}<span class="text-xs text-muted-foreground">{{ item.description }}</span></span>
                <template v-else>{{ item.label }}</template>
                <component :is="parts.Shortcut" v-if="item.kbd">{{ item.kbd.join('+') }}</component>
              </template>
            </component>
          </TooltipTrigger>
          <TooltipContent v-if="item.reason" side="right">{{ item.reason }}</TooltipContent>
        </Tooltip>
      </template>
    </template>
  </TooltipProvider>
</template>
