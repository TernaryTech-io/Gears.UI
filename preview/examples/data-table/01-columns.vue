<!-- Columns name a key, a heading and a `type` (text, number, date, yes/no) that decides how cells are written, aligned and sorted. A heading's button sorts: up, down, off (v-model:sort). `{key}-cell` slots draw cells; `striped`, and `clickable` rows emit `select`. -->
<script setup lang="ts">
import { ref } from 'vue'
import { Badge, DataTable, type DataTableColumn, type TableSort } from '@ternarytech-io/gears-ui'
import { makeOrders, type Order } from '../../components/orders'

const rows = makeOrders(8)
const sort = ref<TableSort | null>({ key: 'placed', direction: 'desc' })
const chosen = ref<Order>()
const columns: DataTableColumn<Order>[] = [
  { key: 'id', label: 'Order', width: '6rem', format: v => `#${v}` },
  { key: 'customer', label: 'Customer' },
  { key: 'status', label: 'Status' },
  { key: 'placed', label: 'Placed', type: 'date' },
  { key: 'shipped', label: 'Shipped', type: 'boolean' },
  { key: 'amount', label: 'Amount', type: 'number', format: v => new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' }).format(Number(v)) }
]
const tone = (status: Order['status']) => status === 'Paid' ? 'success' : status === 'Failed' ? 'destructive' : status === 'Refunded' ? 'warning' : 'secondary'
</script>

<template>
  <div class="grid gap-3">
    <DataTable v-model:sort="sort" :columns="columns" :rows="rows" striped clickable @select="row => chosen = row">
      <template #status-cell="{ value }"><Badge :variant="tone(value)">{{ value }}</Badge></template>
    </DataTable>
    <p class="text-sm text-muted-foreground">sort: {{ sort ? `${sort.key} ${sort.direction}` : 'none' }} · select: {{ chosen ? `#${chosen.id}` : 'none' }}</p>
  </div>
</template>
