<!-- Drag the handles to reorder; v-model follows. Here, a view's columns in a card. `sort` reports each move. -->
<script setup lang="ts">
import { ref } from 'vue'
import { Badge, Card, CardContent, CardHeader, CardTitle, Sortable, SortableHandle } from '@ternarytech-io/gears-ui'

const columns = ref([
  { id: 'name', label: 'Name', type: 'Text' },
  { id: 'sku', label: 'SKU', type: 'Text' },
  { id: 'price', label: 'Price', type: 'Decimal' },
  { id: 'stock', label: 'Stock', type: 'Integer' },
  { id: 'active', label: 'Active', type: 'Boolean' }
])
const last = ref('')
</script>

<template>
  <div class="grid gap-6 md:grid-cols-2">
    <Card class="gap-0 py-0">
      <CardHeader class="border-b py-4"><CardTitle>Columns</CardTitle></CardHeader>
      <CardContent class="px-0">
        <Sortable v-model="columns" item-key="id" handle class="divide-y" item-class="flex items-center gap-2 bg-card px-4 py-2.5 text-sm"
          @sort="m => { last = `Moved from ${m.from + 1} to ${m.to + 1}` }">
          <template #item="{ item, index }">
            <SortableHandle :label="`Drag ${item.label}`" />
            <span class="w-5 text-muted-foreground tabular-nums">{{ index + 1 }}</span>
            <span class="flex-1">{{ item.label }}</span>
            <Badge variant="secondary">{{ item.type }}</Badge>
          </template>
        </Sortable>
      </CardContent>
    </Card>
    <div class="space-y-2 text-sm">
      <p class="font-medium">Order</p>
      <code data-testid="sortable-order" class="rounded bg-muted px-1.5 py-0.5 font-mono">{{ columns.map(c => c.id).join(', ') }}</code>
      <p class="text-muted-foreground" data-testid="sortable-last">{{ last || 'Nothing moved yet.' }}</p>
    </div>
  </div>
</template>
