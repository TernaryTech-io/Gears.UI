<script setup lang="ts">
// The preview site's frame: AppShell (shadcn-vue's sidebar-07), its navigation the component
// pages by group.
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import {
  IconBox, IconComponents, IconDatabase, IconForms, IconLayoutSidebar, IconPalette, IconPlug, IconRocket,
  IconRoute, IconSettings, IconStack2
} from '@tabler/icons-vue'
import {
  AppShell, Breadcrumbs, ColorModeButton, CommandPalette, SearchButton, Toaster, TooltipProvider, useColorMode,
  type BreadcrumbStep, type CommandPaletteGroup, type NavSection
} from '@ternarytech-io/gears-ui'
import { groups, pages, type Group } from './registry'
import { version } from '../package.json'

useColorMode()
const route = useRoute()

const icons: Record<Group, object> = {
  Elements: IconComponents, Layout: IconLayoutSidebar, Navigation: IconRoute, Forms: IconForms, Overlays: IconStack2,
  Data: IconDatabase, Plugins: IconPlug, Studio: IconSettings
}

const nav = computed<NavSection[]>(() => [
  {
    items: [
      { label: 'Getting started', icon: IconRocket, to: '/', exact: true },
      { label: 'Foundations', icon: IconPalette, to: '/foundations' }
    ]
  },
  {
    label: 'Components',
    items: groups.filter(group => pages.some(p => p.group === group)).map(group => ({
      label: group,
      icon: icons[group] ?? IconBox,
      children: pages.filter(p => p.group === group).map(p => ({ label: p.name, to: `/components/${p.slug}` }))
    }))
  }
])

// The palette searches the site's pages.
const search = computed<CommandPaletteGroup[]>(() => [
  { id: 'site', label: 'Gears UI', items: [{ label: 'Getting started', icon: IconRocket, to: '/' }, { label: 'Foundations', icon: IconPalette, to: '/foundations' }] },
  ...groups.filter(group => pages.some(p => p.group === group)).map(group => ({
    id: group,
    label: group,
    items: pages.filter(p => p.group === group).map(p => ({
      label: p.name, icon: icons[group], to: `/components/${p.slug}`, keywords: [...p.components, ...p.replaces]
    }))
  }))
])

const current = computed(() => pages.find(p => p.slug === route.params.slug))
const trail = computed<BreadcrumbStep[]>(() => {
  if (current.value) return [{ label: 'Components', to: '/' }, { label: current.value.group }, { label: current.value.name }]
  if (route.path === '/foundations') return [{ label: 'Gears UI', to: '/' }, { label: 'Foundations' }]
  return [{ label: 'Gears UI' }, { label: 'Getting started' }]
})
</script>

<template>
  <TooltipProvider>
    <AppShell :nav="nav" brand="Gears UI" :tagline="`${version} · shadcn-vue`" logo="/gears-logo.png" storage-key="gears-ui-preview">
      <template #topbar>
        <Breadcrumbs :items="trail" />
      </template>
      <template #actions>
        <SearchButton label="Search the components…" class="hidden md:inline-flex" />
        <SearchButton collapsed class="md:hidden" />
        <ColorModeButton />
      </template>
      <main class="mx-auto w-full max-w-6xl px-4 pb-10 md:px-6">
        <RouterView :key="route.fullPath" />
      </main>
    </AppShell>
    <CommandPalette :groups="search" placeholder="Search the components…" />
    <Toaster />
  </TooltipProvider>
</template>
