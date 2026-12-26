<!-- A menu of pages and sub-pages: drag a page by its handle to reorder it, or into another page's sub-pages. Empty sub-page slots open while you drag. Two levels deep at most, so a page with sub-pages stays at the top. -->
<script setup lang="ts">
import { ref } from 'vue'
import { Icon, SortableHandle, SortableTree } from '@ternarytech-io/gears-ui'

interface Page { name: string; icon: string; children: Page[] }
const menu = ref<Page[]>([
  { name: 'Dashboard', icon: 'home', children: [] },
  { name: 'Orders', icon: 'receipt', children: [{ name: 'Open orders', icon: 'list', children: [] }, { name: 'Returns', icon: 'arrow-back-up', children: [] }] },
  { name: 'Customers', icon: 'users', children: [] },
  { name: 'Settings', icon: 'settings', children: [] }
])
const last = ref('')
const outline = (pages: Page[]): string => pages.map(p => p.children.length ? `${p.name} (${outline(p.children)})` : p.name).join(', ')
</script>

<template>
  <div class="flex flex-col gap-3">
    <SortableTree v-model="menu" item-key="name" handle class="max-w-md"
      @move="m => { last = `${m.item.name} → ${m.to.parent?.name ?? 'top'}, place ${m.to.index + 1}` }">
      <template #item="{ item }">
        <div class="flex items-center gap-2 rounded-lg border bg-card px-2 py-2 text-sm">
          <SortableHandle :label="`Drag ${item.name}`" />
          <Icon :name="item.icon" class="size-4 text-muted-foreground" />
          <span class="font-medium">{{ item.name }}</span>
        </div>
      </template>
    </SortableTree>
    <p class="text-sm text-muted-foreground" data-testid="tree-outline">{{ outline(menu) }}</p>
    <p class="text-sm text-muted-foreground" data-testid="tree-last">{{ last || 'Nothing moved yet.' }}</p>
  </div>
</template>
