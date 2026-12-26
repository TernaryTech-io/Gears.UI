<script setup lang="ts">
// An application's frame, laid out by its theme's layout settings (`theme`). The navigation runs down
// the left (shadcn-vue's sidebar: it can fold to icons, `navFoldable`, and float or inset the page,
// `navVariant`) or across the top (it can stay at the top as the page scrolls, `navSticky`, and float
// apart from the edges, `navFloating`; the links that don't fit are under More). The page's width
// (`container`): default, the content capped and centered; fluid, the full width; boxed, the whole
// page, navigation too, in a centered box with the background around it.
// The brand is the logo and name, or the `brand` slot; the links are `items`, or the `nav` slot for
// links of your own. `actions` go at the top bar's end, or at the foot of the sidebar. The `footer`
// slot is a footer under the content: at the window's bottom when the page is short, after the
// content when it's long. navColor/navText and footerColor/footerText color the navigation and the
// footer (unset, the theme's own), the same in light and dark mode. On a phone the links fold away
// behind a menu button, and close again on navigating. v-model:folded is the left navigation's fold.
import { computed, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useMediaQuery } from '@vueuse/core'
import { IconChevronRight, IconMenu2 } from '@tabler/icons-vue'
import { cn } from 'cn'
import { Button } from '../ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../ui/collapsible'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '../ui/sheet'
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarInset, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  SidebarProvider, SidebarRail, SidebarTrigger
} from '../ui/sidebar'
import AnyIcon from './internal/AnyIcon.vue'
import ItemLink from './internal/ItemLink.vue'
import NavMenu from './internal/NavMenu.vue'
import TopNav from './internal/TopNav.vue'
import { useActiveRoute } from '../../lib/route'
import { provideShell } from '../../lib/shell'
import type { ThemeSettings } from '../../theme'
import type { NavItem, NavSection, Target } from '../../types'

const props = withDefaults(defineProps<{
  theme?: ThemeSettings
  items?: NavItem[] | NavSection[]
  brand?: string
  logo?: string
  brandTo?: Target
}>(), { theme: () => ({}), items: () => [], brandTo: '/' })

const folded = defineModel<boolean>('folded', { default: false })

const top = computed(() => props.theme.nav === 'top')
const boxed = computed(() => props.theme.container === 'boxed')
const foldable = computed(() => !top.value && props.theme.navFoldable === true)
const variant = computed(() => props.theme.navVariant ?? 'sidebar')

// The content's width (capped at 80rem, as wide as boxed: a desktop's page, 1200 px and more, fits); the layout pads it, so a Page inside doesn't again.
const { fill, nested, contained } = provideShell({ pads: true })
const container = computed(() => cn('w-full px-4 md:px-6', props.theme.container !== 'fluid' && !boxed.value && 'mx-auto max-w-7xl'))

const sections = computed<NavSection[]>(() =>
  props.items.length && 'items' in props.items[0]! ? props.items as NavSection[] : [{ items: props.items as NavItem[] }])
const flat = computed(() => sections.value.flatMap(section => section.items))

// Left: open unless folded; one that can't fold stays open (on a phone it slides in either way).
const sidebarOpen = computed({
  get: () => !foldable.value || !folded.value,
  set: open => { if (foldable.value) folded.value = !open }
})

// The colors, as the sidebar's tokens (its hover and border follow from them) or the bar's own.
const navStyle = computed(() => {
  const { navColor, navText } = props.theme
  if (!navColor && !navText) return undefined
  return {
    ...(navColor ? { '--sidebar': navColor, '--gears-nav-bg': navColor } : {}),
    ...(navText ? { '--sidebar-foreground': navText, '--sidebar-accent-foreground': navText, '--gears-nav-text': navText } : {}),
    '--sidebar-accent': 'color-mix(in oklab, var(--sidebar-foreground) 10%, var(--sidebar))',
    '--sidebar-border': 'color-mix(in oklab, var(--sidebar-foreground) 15%, var(--sidebar))'
  }
})
const footerStyle = computed(() => ({ background: props.theme.footerColor || undefined, color: props.theme.footerText || undefined }))

const phone = useMediaQuery('(max-width: 767px)')
const menuOpen = ref(false)
const route = useRoute()
watch(() => route.fullPath, () => { menuOpen.value = false })
const { isActive, isWithin } = useActiveRoute()
const row = (active: boolean) => cn('flex h-9 w-full items-center gap-2 rounded-md px-2 text-left text-sm hover:bg-accent [&_svg]:size-4 [&_svg]:shrink-0',
  active && 'bg-accent font-medium')
</script>

<template>
  <!-- Down the left -->
  <div v-if="!top" :class="cn(boxed && 'bg-muted', contained && 'h-full')">
    <SidebarProvider v-model:open="sidebarOpen" :keyboard-shortcut="foldable && !nested" :style="navStyle"
      :class="cn(boxed && 'mx-auto max-w-7xl bg-background ring-1 ring-border', contained && 'min-h-full')">
      <Sidebar :collapsible="foldable ? 'icon' : 'offcanvas'" :variant="variant"
        :class="cn(contained && 'h-auto', boxed && 'left-[max(0px,calc((100%-80rem)/2))]')">
        <SidebarHeader>
          <slot name="brand" :folded="foldable && folded">
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton size="lg" as-child :tooltip="brand">
                  <ItemLink :to="brandTo">
                    <img v-if="logo" :src="logo" alt="" class="size-8 shrink-0 rounded-lg object-contain">
                    <span class="truncate font-heading font-semibold">{{ brand }}</span>
                  </ItemLink>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </slot>
        </SidebarHeader>
        <SidebarContent>
          <slot name="nav" orientation="vertical" :folded="foldable && folded">
            <NavMenu v-for="(section, i) in sections" :key="section.label ?? i" :label="section.label" :items="section.items" />
          </slot>
        </SidebarContent>
        <SidebarFooter v-if="$slots.actions"><slot name="actions" /></SidebarFooter>
        <SidebarRail v-if="foldable" />
      </Sidebar>
      <SidebarInset :class="cn('min-w-0', fill && !contained && 'h-svh overflow-hidden md:peer-data-[variant=inset]:h-[calc(100svh-1rem)]')">
        <header v-if="foldable || phone" class="flex h-12 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger class="-ml-1" />
          <span v-if="phone" class="truncate font-heading font-semibold">{{ brand }}</span>
        </header>
        <main :class="cn(container, 'flex flex-1 flex-col py-6', fill && 'min-h-0 py-4')"><slot /></main>
        <footer v-if="$slots.footer" :class="cn('border-t py-4 text-sm', !theme.footerText && 'text-muted-foreground')" :style="footerStyle">
          <div :class="container"><slot name="footer" /></div>
        </footer>
      </SidebarInset>
    </SidebarProvider>
  </div>

  <!-- Across the top -->
  <div v-else :class="cn('flex flex-col bg-background text-foreground', contained ? 'min-h-full' : 'min-h-svh', fill && !contained && 'h-svh', boxed && 'bg-muted')">
    <div :class="cn('flex flex-1 flex-col', boxed && 'mx-auto w-full max-w-7xl bg-background ring-1 ring-border', fill && 'min-h-0')">
      <header :style="navStyle"
        :class="cn('z-20 bg-(--gears-nav-bg,var(--sidebar)) text-(--gears-nav-text,var(--sidebar-foreground))',
          theme.navSticky && (theme.navFloating ? 'sticky top-4' : 'sticky top-0'),
          theme.navFloating ? 'mx-4 mt-4 rounded-xl shadow-sm ring-1 ring-sidebar-border' : 'border-b border-sidebar-border')">
        <div :class="cn(container, 'flex h-14 items-center gap-3')">
          <Button variant="ghost" size="icon" class="-ml-2 md:hidden" aria-label="Menu" :aria-expanded="menuOpen" @click="menuOpen = true">
            <IconMenu2 />
          </Button>
          <slot name="brand" :folded="false">
            <ItemLink :to="brandTo" class="flex shrink-0 items-center gap-2 font-heading font-semibold">
              <img v-if="logo" :src="logo" alt="" class="size-7 object-contain">
              <span v-if="brand" class="truncate">{{ brand }}</span>
            </ItemLink>
          </slot>
          <div class="hidden min-w-0 flex-1 md:flex">
            <slot name="nav" orientation="horizontal" :folded="false">
              <TopNav :items="flat" />
            </slot>
          </div>
          <div v-if="$slots.actions" class="ml-auto flex shrink-0 items-center gap-2"><slot name="actions" /></div>
        </div>
      </header>
      <Sheet v-model:open="menuOpen">
        <SheetContent side="left" class="w-72 gap-0 p-0">
          <SheetHeader class="border-b">
            <SheetTitle class="flex items-center gap-2 font-heading">
              <img v-if="logo" :src="logo" alt="" class="size-6 object-contain">{{ brand ?? 'Menu' }}
            </SheetTitle>
            <SheetDescription class="sr-only">The application's pages</SheetDescription>
          </SheetHeader>
          <nav class="flex flex-col gap-0.5 overflow-y-auto p-2">
            <template v-for="item in flat" :key="item.label">
              <ItemLink v-if="!item.children?.length" :to="item.to" :href="item.href" :on-select="item.onSelect" :class="row(isActive(item))">
                <AnyIcon v-if="item.icon" :icon="item.icon" />{{ item.label }}
              </ItemLink>
              <Collapsible v-else :default-open="isWithin(item)" class="group/collapsible">
                <CollapsibleTrigger :class="row(false)">
                  <AnyIcon v-if="item.icon" :icon="item.icon" />{{ item.label }}
                  <IconChevronRight class="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-90" />
                </CollapsibleTrigger>
                <CollapsibleContent class="ml-4 flex flex-col gap-0.5 border-l pl-2">
                  <ItemLink v-for="child in item.children" :key="child.label" :to="child.to" :href="child.href" :on-select="child.onSelect" :class="row(isActive(child))">
                    <AnyIcon v-if="child.icon" :icon="child.icon" />{{ child.label }}
                  </ItemLink>
                </CollapsibleContent>
              </Collapsible>
            </template>
          </nav>
        </SheetContent>
      </Sheet>
      <main :class="cn(container, 'flex flex-1 flex-col py-6', fill && 'min-h-0 py-4')"><slot /></main>
      <footer v-if="$slots.footer" :class="cn('border-t py-4 text-sm', !theme.footerText && 'text-muted-foreground')" :style="footerStyle">
        <div :class="container"><slot name="footer" /></div>
      </footer>
    </div>
  </div>
</template>
