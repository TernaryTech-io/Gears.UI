<!-- With `editable`, columns marked `editable` change in place: click the cell (or Enter on it), then Enter or leave it to keep the change, Escape to drop it. Each change emits `edit` with the row, the key and the new value, for the caller to save. `truncate` cuts long values to one line. -->
<script setup lang="ts">
import { ref } from 'vue'
import { DataTable, type DataTableColumn, type TableEdit } from '@ternarytech-io/gears-ui'

interface Product { sku: string; name: string; description: string; price: number; stock: number; available: string; active: boolean }
const rows = ref<Product[]>([
  { sku: 'KB-01', name: 'Keyboard', description: 'A mechanical keyboard with brown switches and a detachable cable', price: 89, stock: 14, available: '2026-03-01', active: true },
  { sku: 'MS-02', name: 'Mouse', description: 'Wireless, with a rechargeable battery', price: 39.5, stock: 0, available: '2026-05-15', active: false },
  { sku: 'MN-03', name: 'Monitor', description: '27 inches, 4K, with a stand that turns', price: 329, stock: 6, available: '2026-01-20', active: true }
])
const log = ref<string[]>([])
const columns: DataTableColumn<Product>[] = [
  { key: 'sku', label: 'SKU', width: '6rem' },
  { key: 'name', label: 'Name', editable: true },
  { key: 'description', label: 'Description', editable: true, truncate: '16rem' },
  { key: 'price', label: 'Price', type: 'number', editable: true },
  { key: 'stock', label: 'Stock', type: 'number', editable: true },
  { key: 'available', label: 'Available', type: 'date', editable: true },
  { key: 'active', label: 'Active', type: 'boolean', editable: true }
]
function save(edit: TableEdit<Product>) {
  Object.assign(edit.row, { [edit.key]: edit.value })
  log.value.unshift(`${edit.row.sku}.${edit.key} = ${JSON.stringify(edit.value)}`)
}
</script>

<template>
  <div class="grid gap-3">
    <DataTable :columns="columns" :rows="rows" row-key="sku" editable @edit="save" />
    <p class="font-mono text-xs text-muted-foreground">{{ log.slice(0, 3).join(' · ') || 'No changes yet' }}</p>
  </div>
</template>
