<!-- A search built and then run: the model, any text, criteria that suit each field's type, and for the files the records they're linked to. Here it searches made-up invoices and files in memory, as the Gears server's search would. -->
<script setup lang="ts">
import { ref } from 'vue'
import { SearchForm, SearchResults, type SearchFormModel, type SearchGroupValue, type SearchRequestValue } from '@ternarytech-io/gears-ui'

const text = ['Equals', 'NotEquals', 'Contains', 'NotContains', 'StartsWith', 'EndsWith', 'In', 'NotIn', 'IsEmpty', 'IsNotEmpty'] as const
const ordered = ['Equals', 'NotEquals', 'GreaterThan', 'GreaterThanOrEqual', 'LessThan', 'LessThanOrEqual', 'Between', 'IsEmpty', 'IsNotEmpty'] as const
const models: SearchFormModel[] = [
  {
    name: 'Invoice', label: 'Invoice', kind: 'Records', titleField: 'Number',
    fields: [
      { name: 'Number', label: 'Number', type: 'Text', operators: [...text] },
      { name: 'Vendor', label: 'Vendor', type: 'Text', operators: [...text] },
      { name: 'StatusId', label: 'Status', type: 'Key', operators: ['Equals', 'NotEquals', 'In', 'NotIn'], choices: [{ key: 'Open', name: 'Open' }, { key: 'Paid', name: 'Paid' }] },
      { name: 'InvoiceDate', label: 'Invoice Date', type: 'Date', operators: [...ordered] },
      { name: 'Amount', label: 'Amount', type: 'Decimal', operators: [...ordered] }
    ]
  },
  { name: 'Customer', label: 'Customer', kind: 'Records', titleField: 'Name', fields: [{ name: 'Name', label: 'Name', type: 'Text', operators: [...text] }] },
  {
    name: 'Files', label: 'Files', kind: 'Files', titleField: 'FileName', linkable: ['Customer', 'Invoice'],
    fields: [
      { name: 'FileName', label: 'Name', type: 'Text', operators: [...text] },
      { name: 'Tags', label: 'Tags', type: 'Text', operators: ['Equals', 'NotEquals', 'In', 'NotIn', 'IsEmpty', 'IsNotEmpty'], special: 'tags' },
      { name: 'Metadata', label: 'Metadata', type: 'Text', operators: ['Equals', 'Contains', 'StartsWith', 'IsEmpty', 'IsNotEmpty'], special: 'metadata' }
    ]
  }
]
const invoices = [
  { Number: 'INV-1', Vendor: 'Acme Corp', StatusId: 'Paid', InvoiceDate: '2026-02-15', Amount: 120.5 },
  { Number: 'INV-2', Vendor: 'Acme Corp', StatusId: 'Open', InvoiceDate: '2026-03-01', Amount: 80 },
  { Number: 'INV-4', Vendor: 'Bold Ltd', StatusId: 'Paid', InvoiceDate: '2026-04-01', Amount: 42 }
]

const groups = ref<SearchGroupValue[] | null>(null)
const request = ref<SearchRequestValue | null>(null)
function search(r: SearchRequestValue) {
  request.value = r
  const target = r.targets[0]
  // Only the text and the Vendor criteria are worked out here; the Gears server does the rest.
  const words = (r.text ?? '').toLowerCase().split(/\s+/).filter(w => w)
  const vendor = target.filter?.children.find(c => 'field' in c && c.field === 'Vendor')
  const hits = target.model === 'Invoice'
    ? invoices.filter(i => words.every(w => Object.values(i).some(v => String(v).toLowerCase().includes(w)))
      && (!vendor || !('value' in vendor) || i.Vendor.toLowerCase().includes(String(vendor.value).toLowerCase())))
      .map(i => ({ id: i.Number, title: i.Number, values: i }))
    : target.model === 'Files' ? [{ id: 'f1', title: 'invoice-1.pdf', values: { FileName: 'invoice-1.pdf', Tags: ['invoice', 'Paid'] } }] : []
  groups.value = [{ model: target.model, kind: target.model === 'Files' ? 'Files' : 'Records', titleField: models.find(m => m.name === target.model)!.titleField, total: hits.length, truncated: false, hits }]
}
</script>

<template>
  <div class="grid max-w-3xl gap-4">
    <SearchForm :models="models" @search="search" @clear="groups = null" />
    <SearchResults :groups="groups" :models="models" />
    <pre v-if="request" class="overflow-auto rounded-lg bg-muted p-3 text-xs">{{ JSON.stringify(request, null, 2) }}</pre>
  </div>
</template>
