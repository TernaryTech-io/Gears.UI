<script setup lang="ts">
// The Studio's frame, shadcn-vue's sidebar-07: a sidebar that folds to icons, and the page beside it
// with a top bar. The sidebar has the brand (or the `header` slot: a project switcher, say), the
// navigation (`nav`: links, or groups of links with labels, which scroll on a short screen), and at
// its foot, keeping their place, links (`footerNav`) and the `footer` slot (the user's menu). The top
// bar has the sidebar's toggle, then the `topbar` slot (breadcrumbs) and the `actions` slot at its
// end (search, the theme). Ctrl+B (⌘B) folds and unfolds it; the choice is remembered per
// `storageKey`. On a phone the sidebar slides in over the page.
// `v-model:open` follows the sidebar; set it to fold the sidebar for a while (a full-screen editor).
import { computed } from 'vue'
import { cn } from 'cn'
import { useLocalStorage } from '@vueuse/core'
import { Separator } from '../ui/separator'
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarProvider, SidebarRail, SidebarTrigger
} from '../ui/sidebar'
import NavMenu from './internal/NavMenu.vue'
import ItemLink from './internal/ItemLink.vue'
import { provideShell } from '../../lib/shell'
import type { NavItem, NavSection, Target } from '../../types'

const props = withDefaults(defineProps<{
  nav: NavItem[] | NavSection[]
  footerNav?: NavItem[]
  brand?: string
  tagline?: string
  logo?: string
  brandTo?: Target
  storageKey?: string
  /** What folding does: to icons (sidebar-07), away entirely, or not at all. */
  collapsible?: 'icon' | 'offcanvas' | 'none'
  variant?: 'sidebar' | 'floating' | 'inset'
  /** Whether the sidebar is open; unset, it's the remembered choice. */
  open?: boolean
}>(), { brandTo: '/', storageKey: 'gears-shell', collapsible: 'icon', variant: 'sidebar', open: undefined })

const emit = defineEmits<{ 'update:open': [open: boolean] }>()

const remembered = useLocalStorage(() => `${props.storageKey}:open`, true)

const sidebarOpen = computed({
  get: () => props.open ?? remembered.value,
  set: value => {
    if (props.open === undefined) remembered.value = value
    emit('update:open', value)
  }
})

// A `fill` Page inside asks for the screen's height exactly: the page scrolls in its own panels.
const { fill, nested, contained } = provideShell()

const sections = computed<NavSection[]>(() =>
  props.nav.length && 'items' in props.nav[0]! ? props.nav as NavSection[] : [{ items: props.nav as NavItem[] }])
</script>

<template>
  <SidebarProvider v-model:open="sidebarOpen" :keyboard-shortcut="!nested" :class="cn(contained && 'min-h-full')">
    <Sidebar :collapsible="collapsible" :variant="variant" :class="cn(contained && 'h-auto')">
      <SidebarHeader>
        <slot name="header">
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" as-child :tooltip="brand">
                <ItemLink :to="brandTo">
                  <img v-if="logo" :src="logo" alt="" class="size-8 shrink-0 rounded-lg">
                  <div class="grid flex-1 text-left text-sm leading-tight">
                    <span class="truncate font-heading font-semibold">{{ brand }}</span>
                    <span v-if="tagline" class="truncate text-xs text-muted-foreground">{{ tagline }}</span>
                  </div>
                </ItemLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </slot>
      </SidebarHeader>
      <SidebarContent>
        <NavMenu v-for="(section, i) in sections" :key="section.label ?? i" :label="section.label" :items="section.items" />
      </SidebarContent>
      <!-- The foot keeps its place: on a short screen only the navigation above it scrolls. -->
      <SidebarFooter v-if="footerNav?.length || $slots.footer">
        <NavMenu v-if="footerNav?.length" :items="footerNav" class="p-0" />
        <slot name="footer" />
      </SidebarFooter>
      <SidebarRail v-if="collapsible !== 'none'" />
    </Sidebar>
    <SidebarInset :class="cn('min-w-0', fill && !contained && 'h-svh overflow-hidden md:peer-data-[variant=inset]:h-[calc(100svh-1rem)]')">
      <header class="sticky top-0 z-10 flex h-16 shrink-0 items-center gap-2 rounded-t-[inherit] bg-background/80 px-4 backdrop-blur transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
        <template v-if="collapsible !== 'none'">
          <SidebarTrigger class="-ml-1" />
          <Separator orientation="vertical" class="mr-2 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-center" />
        </template>
        <div class="flex min-w-0 flex-1 items-center gap-2"><slot name="topbar" /></div>
        <div class="flex shrink-0 items-center gap-2"><slot name="actions" /></div>
      </header>
      <div :class="cn('flex min-w-0 flex-1 flex-col', fill && 'min-h-0')">
        <slot />
      </div>
    </SidebarInset>
  </SidebarProvider>
</template>
