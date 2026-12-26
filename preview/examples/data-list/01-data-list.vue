<!-- Labels and their values, for detail panels: as many columns as fit (or `cols`), or each label beside its value (`horizontal`). Items come as data (a slot named by an item's `key` draws its value; `copy` adds a copy button) or as DataListItem children. Empty values are a dash. -->
<script setup lang="ts">
import { Badge, DataList, DataListItem, type DataListEntry } from '@ternarytech-io/gears-ui'

const items: DataListEntry[] = [
  { label: 'Order', value: '#1042' },
  { key: 'status', label: 'Status' },
  { label: 'Customer', value: 'Ada Lovelace' },
  { label: 'Placed', value: 'Dec 18, 2026' },
  { label: 'Tracking', value: '1Z999AA10123456784', copy: true },
  { label: 'Notes', value: '' }
]
</script>

<template>
  <div class="grid gap-8">
    <DataList :items="items">
      <template #status><Badge variant="success">Shipped</Badge></template>
    </DataList>
    <DataList horizontal :cols="1" label-width="8rem" gap="0.75rem" class="max-w-md">
      <DataListItem label="Plan" value="Team" />
      <DataListItem label="Seats" :value="12" />
      <DataListItem label="Renews" value="Jan 1, 2027" />
      <DataListItem label="Auto-renew" :value="true" />
    </DataList>
  </div>
</template>
