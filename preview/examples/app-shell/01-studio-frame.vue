<!-- The Studio's frame, shadcn-vue's sidebar-07: navigation in labeled groups, links pinned to the foot, a project switcher in the header slot and the user's menu in the footer slot. Fold it with the button by the breadcrumbs, or by clicking the sidebar's edge. Here it's in a ScaledFrame; in an app it's the page. -->
<script setup lang="ts">
import {
  IconApi, IconBook, IconBox, IconChevronsDown, IconDatabase, IconFiles, IconHome, IconLayout, IconLifebuoy, IconLogout,
  IconSettings, IconUser, IconUsers
} from '@tabler/icons-vue'
import {
  AppShell, Avatar, AvatarFallback, Breadcrumbs, DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger, ScaledFrame, SearchButton, SidebarMenu, SidebarMenuButton, SidebarMenuItem,
  type NavItem, type NavSection
} from '@ternarytech-io/gears-ui'

const nav: NavSection[] = [
  {
    label: 'Online Shop',
    items: [
      { label: 'Overview', icon: IconHome, onSelect: () => {} },
      {
        label: 'Models', icon: IconDatabase, defaultOpen: true, children: [
          { label: 'Customer', onSelect: () => {} }, { label: 'Order', onSelect: () => {} }, { label: 'Product', onSelect: () => {} }
        ]
      },
      { label: 'Pages', icon: IconLayout, badge: 12, children: [{ label: 'Storefront', onSelect: () => {} }, { label: 'Checkout', onSelect: () => {} }] },
      { label: 'APIs', icon: IconApi, onSelect: () => {} },
      { label: 'Files', icon: IconFiles, onSelect: () => {} }
    ]
  },
  { label: 'Server', items: [{ label: 'Users', icon: IconUsers, onSelect: () => {} }, { label: 'Settings', icon: IconSettings, onSelect: () => {} }] }
]
const footerNav: NavItem[] = [
  { label: 'Documentation', icon: IconBook, href: 'https://www.shadcn-vue.com' },
  { label: 'Support', icon: IconLifebuoy, onSelect: () => {} }
]
</script>

<template>
  <div class="h-[560px] overflow-hidden rounded-xl ring-1 ring-border">
    <ScaledFrame :width="1280">
      <AppShell :nav="nav" :footer-nav="footerNav" storage-key="example-studio">
        <template #header>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" tooltip="Online Shop">
                <div class="flex size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground"><IconBox class="size-4" /></div>
                <div class="grid flex-1 text-left text-sm leading-tight">
                  <span class="truncate font-semibold">Online Shop</span>
                  <span class="truncate text-xs text-muted-foreground">Development</span>
                </div>
                <IconChevronsDown class="ml-auto" />
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </template>
        <template #footer>
          <SidebarMenu>
            <SidebarMenuItem>
              <DropdownMenu>
                <DropdownMenuTrigger as-child>
                  <SidebarMenuButton size="lg" class="data-[state=open]:bg-sidebar-accent">
                    <Avatar class="size-8 rounded-lg"><AvatarFallback class="rounded-lg">AL</AvatarFallback></Avatar>
                    <div class="grid flex-1 text-left text-sm leading-tight">
                      <span class="truncate font-medium">Ada Lovelace</span>
                      <span class="truncate text-xs text-muted-foreground">Administrator</span>
                    </div>
                  </SidebarMenuButton>
                </DropdownMenuTrigger>
                <DropdownMenuContent side="right" align="end" class="w-56">
                  <DropdownMenuLabel>Ada Lovelace</DropdownMenuLabel>
                  <DropdownMenuItem><IconUser />Account</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem><IconLogout />Sign out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </SidebarMenuItem>
          </SidebarMenu>
        </template>
        <template #topbar>
          <Breadcrumbs :items="[{ label: 'Online Shop', onSelect: () => {} }, { label: 'Models', onSelect: () => {} }, { label: 'Customer' }]" />
        </template>
        <template #actions>
          <SearchButton />
        </template>
        <div class="grid gap-4 p-4 md:grid-cols-3">
          <div v-for="i in 3" :key="i" class="aspect-video rounded-xl bg-muted/50" />
          <div class="min-h-80 rounded-xl bg-muted/50 md:col-span-3" />
        </div>
      </AppShell>
    </ScaledFrame>
  </div>
</template>
