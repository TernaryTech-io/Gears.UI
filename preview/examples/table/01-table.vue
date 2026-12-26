<!-- shadcn-vue's Table, for rows you lay out yourself: a caption, a header, the rows and a footer. For sorting, search, filters, pages, choosing rows or editing, use DataTable. -->
<script setup lang="ts">
import { Badge, Table, TableBody, TableCaption, TableCell, TableFooter, TableHead, TableHeader, TableRow } from '@ternarytech-io/gears-ui'
import { makeOrders } from '../../components/orders'

const orders = makeOrders(5)
const money = new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD' })
const total = orders.reduce((sum, o) => sum + o.amount, 0)
</script>

<template>
  <Table>
    <TableCaption>The last five orders.</TableCaption>
    <TableHeader>
      <TableRow>
        <TableHead class="w-24">Order</TableHead>
        <TableHead>Customer</TableHead>
        <TableHead>Status</TableHead>
        <TableHead class="text-right">Amount</TableHead>
      </TableRow>
    </TableHeader>
    <TableBody>
      <TableRow v-for="order in orders" :key="order.id">
        <TableCell class="font-medium">#{{ order.id }}</TableCell>
        <TableCell>{{ order.customer }}</TableCell>
        <TableCell><Badge :variant="order.status === 'Paid' ? 'success' : order.status === 'Failed' ? 'destructive' : 'secondary'">{{ order.status }}</Badge></TableCell>
        <TableCell class="text-right tabular-nums">{{ money.format(order.amount) }}</TableCell>
      </TableRow>
    </TableBody>
    <TableFooter>
      <TableRow>
        <TableCell colspan="3">Total</TableCell>
        <TableCell class="text-right tabular-nums">{{ money.format(total) }}</TableCell>
      </TableRow>
    </TableFooter>
  </Table>
</template>
