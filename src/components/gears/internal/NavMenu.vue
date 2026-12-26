<script setup lang="ts">
// One group of a sidebar's navigation, sidebar-07's way: links, and items with children that open
// below them. Folded to icons, an item's label is its tooltip and its children open in a menu beside
// it (sidebar-07 leaves them out of reach until the sidebar unfolds). An item opens at first if it's
// `defaultOpen`, and whenever the route moves into it. On a phone, choosing a link closes the sidebar.
import { reactive, watch } from 'vue'
import { useRoute } from 'vue-router'
import { IconChevronRight } from '@tabler/icons-vue'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../../ui/collapsible'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '../../ui/dropdown-menu'
import {
  SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuBadge, SidebarMenuButton, SidebarMenuItem,
  SidebarMenuSub, SidebarMenuSubButton, SidebarMenuSubItem, useSidebar
} from '../../ui/sidebar'
import AnyIcon from './AnyIcon.vue'
import ItemLink from './ItemLink.vue'
import { useActiveRoute } from '../../../lib/route'
import type { NavItem } from '../../../types'

const props = defineProps<{ label?: string; items: NavItem[] }>()

const { state, isMobile, setOpenMobile } = useSidebar()
const { isActive, isWithin } = useActiveRoute()

const chosen = () => { if (isMobile.value) setOpenMobile(false) }

const opened = reactive(new Set(props.items.filter(item => item.defaultOpen).map(item => item.label)))
const route = useRoute()
watch(() => route.path, () => {
  for (const item of props.items) if (item.children?.length && isWithin(item)) opened.add(item.label)
}, { immediate: true })

const setOpened = (item: NavItem, open: boolean) => open ? opened.add(item.label) : opened.delete(item.label)
</script>

<template>
  <SidebarGroup>
    <SidebarGroupLabel v-if="label">{{ label }}</SidebarGroupLabel>
    <SidebarMenu>
      <template v-for="item in items" :key="item.label">
        <SidebarMenuItem v-if="!item.children?.length">
          <SidebarMenuButton as-child :is-active="isActive(item)" :tooltip="item.label">
            <ItemLink :to="item.to" :href="item.href" :on-select="item.onSelect" @click="chosen">
              <AnyIcon v-if="item.icon" :icon="item.icon" />
              <span>{{ item.label }}</span>
            </ItemLink>
          </SidebarMenuButton>
          <SidebarMenuBadge v-if="item.badge !== undefined">{{ item.badge }}</SidebarMenuBadge>
        </SidebarMenuItem>

        <SidebarMenuItem v-else-if="state === 'collapsed' && !isMobile">
          <DropdownMenu>
            <DropdownMenuTrigger as-child>
              <SidebarMenuButton :is-active="isWithin(item)" :tooltip="item.label">
                <AnyIcon v-if="item.icon" :icon="item.icon" />
                <span>{{ item.label }}</span>
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="right" align="start" :side-offset="4" class="min-w-48">
              <DropdownMenuLabel>{{ item.label }}</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem v-for="child in item.children" :key="child.label" as-child>
                <ItemLink :to="child.to" :href="child.href" :on-select="child.onSelect"
                  :class="isActive(child) && 'font-medium text-foreground'">
                  <AnyIcon v-if="child.icon" :icon="child.icon" />
                  {{ child.label }}
                </ItemLink>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>

        <Collapsible v-else as-child :open="opened.has(item.label)" class="group/collapsible" @update:open="setOpened(item, $event)">
          <SidebarMenuItem>
            <CollapsibleTrigger as-child>
              <SidebarMenuButton :tooltip="item.label">
                <AnyIcon v-if="item.icon" :icon="item.icon" />
                <span>{{ item.label }}</span>
                <IconChevronRight class="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
              </SidebarMenuButton>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub>
                <SidebarMenuSubItem v-for="child in item.children" :key="child.label">
                  <SidebarMenuSubButton as-child :is-active="isActive(child)">
                    <ItemLink :to="child.to" :href="child.href" :on-select="child.onSelect" @click="chosen">
                      <span>{{ child.label }}</span>
                    </ItemLink>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              </SidebarMenuSub>
            </CollapsibleContent>
          </SidebarMenuItem>
        </Collapsible>
      </template>
    </SidebarMenu>
  </SidebarGroup>
</template>
