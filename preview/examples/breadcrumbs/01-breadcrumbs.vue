<!-- Where you are, a step at a time, from data: each step a link or an action, the last the current page. A trail longer than `max` (4) folds its middle into a menu. -->
<script setup lang="ts">
import { IconHome } from '@tabler/icons-vue'
import { Breadcrumbs, type BreadcrumbStep } from '@ternarytech-io/gears-ui'

const short: BreadcrumbStep[] = [{ label: 'Home', icon: IconHome, onSelect: () => {} }, { label: 'Models', onSelect: () => {} }, { label: 'Customer' }]
const long: BreadcrumbStep[] = [
  { label: 'Online Shop', onSelect: () => {} }, { label: 'Files', onSelect: () => {} }, { label: 'assets', onSelect: () => {} },
  { label: 'images', onSelect: () => {} }, { label: 'products', onSelect: () => {} }, { label: 'shoe.png' }
]
</script>

<template>
  <div class="space-y-4">
    <Breadcrumbs :items="short" />
    <Breadcrumbs :items="long" />
  </div>
</template>
