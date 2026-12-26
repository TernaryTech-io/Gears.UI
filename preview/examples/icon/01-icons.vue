<!-- A fixed icon is imported from @tabler/icons-vue. An icon whose name comes from data (saved pages, app menus) is an Icon with a name; it loads the first time it's shown. Old names that Tabler renamed still work (box-seam is now package), and filled icons end in -filled. Browse them at tabler.io/icons. -->
<script setup lang="ts">
import { IconDatabase, IconPlug, IconRocket } from '@tabler/icons-vue'
import { Button, Icon } from '@ternarytech-io/gears-ui'

const saved = ['layout-dashboard', 'users', 'shopping-cart', 'chart-bar', 'settings', 'box-seam', 'star-filled', 'heart-filled']
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center gap-4">
      <IconDatabase />
      <IconPlug class="size-5 text-primary" />
      <IconRocket class="size-8" :stroke="1.5" />
    </div>
    <div class="flex flex-wrap items-center gap-2">
      <Button v-for="name in saved" :key="name" variant="outline"><Icon :name="name" /> {{ name }}</Button>
    </div>
  </div>
</template>
