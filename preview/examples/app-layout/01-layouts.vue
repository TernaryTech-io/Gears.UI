<!-- An application's frame, laid out by its theme: change the settings to see each layout. Left navigation (it can fold to icons, and float or inset the page) or across the top (it can stay at the top and float; the links that don't fit go under More); the page capped, fluid or boxed; the navigation's colors. Shown in a ScaledFrame, as the Studio previews an app. -->
<script setup lang="ts">
import { computed, reactive } from 'vue'
import { IconBell, IconBuildingWarehouse, IconChartBar, IconFileInvoice, IconSpeakerphone, IconHome, IconPackage, IconReceipt, IconSettings, IconTruck, IconUsers } from '@tabler/icons-vue'
import {
  AppLayout, Button, Card, CardContent, CardHeader, CardTitle, ScaledFrame, ToggleGroup, ToggleGroupItem,
  themeContainers, themeNavVariants, themeNavs, type NavItem, type ThemeSettings
} from '@ternarytech-io/gears-ui'

const items: NavItem[] = [
  { label: 'Home', icon: IconHome, onSelect: () => {} },
  { label: 'Orders', icon: IconReceipt, badge: 3, onSelect: () => {} },
  { label: 'Catalog', icon: IconPackage, children: [{ label: 'Products', onSelect: () => {} }, { label: 'Categories', onSelect: () => {} }] },
  { label: 'Customers', icon: IconUsers, onSelect: () => {} },
  { label: 'Shipping', icon: IconTruck, onSelect: () => {} },
  { label: 'Reports', icon: IconChartBar, onSelect: () => {} },
  { label: 'Suppliers', icon: IconBuildingWarehouse, onSelect: () => {} },
  { label: 'Marketing', icon: IconSpeakerphone, children: [{ label: 'Campaigns', onSelect: () => {} }, { label: 'Coupons', onSelect: () => {} }] },
  { label: 'Invoices', icon: IconFileInvoice, onSelect: () => {} },
  { label: 'Settings', icon: IconSettings, onSelect: () => {} }
]

const theme = reactive<ThemeSettings>({ nav: 'left', navVariant: 'inset', navFoldable: true, container: 'default' })
const flags = computed({
  get: () => (['navFoldable', 'navSticky', 'navFloating'] as const).filter(key => theme[key]),
  set: (on: string[]) => { for (const key of ['navFoldable', 'navSticky', 'navFloating'] as const) theme[key] = on.includes(key) }
})
const colored = computed({
  get: () => theme.navColor ? 'navy' : 'theme',
  set: (value: string) => { theme.navColor = value === 'navy' ? '#1c3d6e' : undefined; theme.navText = value === 'navy' ? '#f1f5f9' : undefined }
})
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center gap-2 text-sm">
      <ToggleGroup v-model="theme.nav" type="single" variant="outline" size="sm">
        <ToggleGroupItem v-for="nav in themeNavs" :key="nav.value" :value="nav.value">{{ nav.label }}</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup v-if="theme.nav !== 'top'" v-model="theme.navVariant" type="single" variant="outline" size="sm">
        <ToggleGroupItem v-for="variant in themeNavVariants" :key="variant.value" :value="variant.value">{{ variant.label }}</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup v-model="theme.container" type="single" variant="outline" size="sm">
        <ToggleGroupItem v-for="container in themeContainers" :key="container.value" :value="container.value">{{ container.label }}</ToggleGroupItem>
      </ToggleGroup>
      <ToggleGroup v-model="flags" type="multiple" variant="outline" size="sm">
        <ToggleGroupItem v-if="theme.nav !== 'top'" value="navFoldable">Foldable</ToggleGroupItem>
        <template v-else>
          <ToggleGroupItem value="navSticky">Sticky</ToggleGroupItem>
          <ToggleGroupItem value="navFloating">Floating</ToggleGroupItem>
        </template>
      </ToggleGroup>
      <ToggleGroup v-model="colored" type="single" variant="outline" size="sm">
        <ToggleGroupItem value="theme">Theme colors</ToggleGroupItem>
        <ToggleGroupItem value="navy">Navy</ToggleGroupItem>
      </ToggleGroup>
    </div>
    <div class="h-[520px] overflow-hidden rounded-xl ring-1 ring-border">
      <ScaledFrame :width="1440">
        <AppLayout :theme="theme" :items="items" brand="Online Shop" logo="/gears-logo.png">
          <template #actions>
            <Button variant="ghost" size="icon" aria-label="Notifications"><IconBell /></Button>
          </template>
          <div class="grid gap-4 md:grid-cols-3">
            <Card v-for="stat in ['Orders today', 'Revenue', 'New customers']" :key="stat">
              <CardHeader><CardTitle class="text-sm font-medium text-muted-foreground">{{ stat }}</CardTitle></CardHeader>
              <CardContent class="font-heading text-2xl font-semibold">{{ stat.length * 7 }}</CardContent>
            </Card>
            <div v-for="i in 4" :key="i" class="h-40 rounded-xl bg-muted/50 md:col-span-3" />
          </div>
          <template #footer>© 2026 Online Shop · Built with Gears</template>
        </AppLayout>
      </ScaledFrame>
    </div>
  </div>
</template>
