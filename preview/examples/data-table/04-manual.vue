<!-- `manual` leaves the search, filters, sort and pages to the caller: it watches v-model:search, v-model:sort and v-model:page, fetches one page, and passes it as `rows` with `total`. `loading` dims the rows while the next page comes. -->
<script setup lang="ts">
import { ref, watch } from 'vue'
import { DataTable, type DataTableColumn, type TableSort } from '@ternarytech-io/gears-ui'
import { makeOrders, type Order } from '../../components/orders'

const all = makeOrders(240)
const search = ref('')
const sort = ref<TableSort | null>(null)
const page = ref(1)
const rows = ref<Order[]>([])
const total = ref(0)
const loading = ref(false)
const requests = ref(0)
const columns: DataTableColumn<Order>[] = [
  { key: 'id', label: 'Order', format: v => `#${v}` },
  { key: 'customer', label: 'Customer' },
  { key: 'status', label: 'Status' },
  { key: 'amount', label: 'Amount', type: 'number' }
]

// A pretend server: filters, sorts and pages, after a moment.
async function fetchPage() {
  loading.value = true
  requests.value++
  await new Promise(resolve => setTimeout(resolve, 300))
  const term = search.value.trim().toLowerCase()
  let found = term ? all.filter(o => o.customer.toLowerCase().includes(term) || o.status.toLowerCase().includes(term)) : all
  if (sort.value) {
    const { key, direction } = sort.value
    found = [...found].sort((a, b) => String(a[key as keyof Order]).localeCompare(String(b[key as keyof Order]), undefined, { numeric: true }) * (direction === 'asc' ? 1 : -1))
  }
  total.value = found.length
  rows.value = found.slice((page.value - 1) * 10, page.value * 10)
  loading.value = false
}
watch([search, sort, page], fetchPage, { immediate: true, deep: true })
</script>

<template>
  <div class="grid gap-3">
    <DataTable v-model:search="search" v-model:sort="sort" v-model:page="page" :columns="columns" :rows="rows" :total="total" :page-size="10"
      :loading="loading" searchable manual />
    <p class="text-sm text-muted-foreground">Requests: {{ requests }}</p>
  </div>
</template>
