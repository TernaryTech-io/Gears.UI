<!-- `searchable` searches every column; `filterable` puts a filter on each heading (is, is not, contains, greater than, …), and filters combine. `page-size` pages the rows, `page-sizes` lets the reader choose; `column-toggle` hides columns (v-model:hidden). `selectable` adds checkboxes (Shift picks a range) and shows `bulk-actions` for the chosen rows. -->
<script setup lang="ts">
import { ref } from 'vue'
import { IconTrash } from '@tabler/icons-vue'
import { Button, DataTable, useToast, type DataTableColumn, type TableFilter } from '@ternarytech-io/gears-ui'
import { makeOrders, type Order } from '../../components/orders'

const rows = ref(makeOrders(64))
const selected = ref<number[]>([])
const filters = ref<Record<string, TableFilter>>({ status: { operator: 'notEquals', value: 'Failed' } })
const hidden = ref<string[]>(['email'])
const { add } = useToast()
const columns: DataTableColumn<Order>[] = [
  { key: 'id', label: 'Order', width: '6rem', format: v => `#${v}` },
  { key: 'customer', label: 'Customer' },
  { key: 'email', label: 'Email' },
  { key: 'status', label: 'Status' },
  { key: 'placed', label: 'Placed', type: 'date' },
  { key: 'amount', label: 'Amount', type: 'number' }
]
function remove() {
  const count = selected.value.length
  rows.value = rows.value.filter(r => !selected.value.includes(r.id))
  selected.value = []
  add({ title: `Deleted ${count} order${count === 1 ? '' : 's'}`, color: 'success' })
}
</script>

<template>
  <DataTable v-model:selected="selected" v-model:filters="filters" v-model:hidden="hidden" :columns="columns" :rows="rows"
    title="Orders" subtitle="This year's, from every store." searchable filterable column-toggle selectable :page-size="10" :page-sizes="[10, 25, 50, 0]">
    <template #bulk-actions>
      <Button variant="destructive" size="xs" @click="remove"><IconTrash />Delete</Button>
    </template>
  </DataTable>
</template>
