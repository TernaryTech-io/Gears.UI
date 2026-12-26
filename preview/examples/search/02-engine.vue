<!-- With a search engine: the best matches first (or a field's order), the passage that matched marked, and facets. Choosing a facet adds it as a criterion and searches again, so the other facets count what's left; the criteria's choices show the counts too. Here it's worked out in memory, as the Gears server's search would. -->
<script setup lang="ts">
import { ref } from 'vue'
import {
  SearchForm, SearchResults, emptySearch, searchChooseFacet, searchRequest,
  type SearchFacetValue, type SearchFormModel, type SearchFormValue, type SearchGroupValue, type SearchHighlightPart, type SearchRequestValue
} from '@ternarytech-io/gears-ui'

const text = ['Equals', 'NotEquals', 'Contains', 'NotContains', 'StartsWith', 'EndsWith', 'In', 'NotIn', 'IsEmpty', 'IsNotEmpty'] as const
const engine = { relevance: true, fuzzy: true, facetCounts: true, highlights: true, contents: false }
const models: SearchFormModel[] = [{
  name: 'Invoice', label: 'Invoice', kind: 'Records', titleField: 'Number', capabilities: engine, facets: ['StatusId', 'Vendor'],
  fields: [
    { name: 'Number', label: 'Number', type: 'Text', operators: [...text] },
    { name: 'Vendor', label: 'Vendor', type: 'Text', operators: [...text] },
    { name: 'StatusId', label: 'Status', type: 'Key', operators: ['Equals', 'NotEquals', 'In', 'NotIn'], choices: [{ key: 'Open', name: 'Open' }, { key: 'Paid', name: 'Paid' }] },
    { name: 'Amount', label: 'Amount', type: 'Decimal', operators: ['Equals', 'GreaterThan', 'LessThan'] }
  ]
}]
const invoices = [
  { Number: 'INV-1', Vendor: 'Acme Corp', StatusId: 'Paid', Amount: 120.5, Note: 'Acme roof repairs' },
  { Number: 'INV-2', Vendor: 'Acme Corp', StatusId: 'Open', Amount: 80, Note: 'Acme gutters' },
  { Number: 'INV-3', Vendor: 'Bold Ltd', StatusId: 'Paid', Amount: 42, Note: 'Bold paint for the Acme job' },
  { Number: 'INV-4', Vendor: 'Bold Ltd', StatusId: 'Open', Amount: 310, Note: 'Scaffolding' }
]

const value = ref<SearchFormValue>(emptySearch('Invoice'))
const groups = ref<SearchGroupValue[] | null>(null)
const facets = ref<SearchFacetValue[] | null>(null)
const fieldsOf = (name: string) => models.find(m => m.name === name)?.fields ?? []

// A word matches as typed, by its start, or a letter off (as the engine's typo tolerance does).
const near = (a: string, b: string) => a === b || a.startsWith(b) || (b.length > 3 && a.length === b.length && [...a].filter((c, i) => c !== b[i]).length === 1)
function marked(note: string, words: string[]): SearchHighlightPart[] {
  return note.split(/(\s+)/).map(piece => ({ text: piece, match: words.some(w => near(piece.toLowerCase(), w)) }))
}
function search(r: SearchRequestValue) {
  const words = (r.text ?? '').toLowerCase().split(/\s+/).filter(w => w)
  const criteria = (r.targets[0].filter?.children ?? []).filter(c => 'field' in c && c.operator === 'Equals')
  const found = invoices
    .map(i => ({ i, score: words.filter(w => i.Note.toLowerCase().split(/\s+/).concat(i.Vendor.toLowerCase().split(/\s+/)).some(t => near(t, w))).length }))
    .filter(({ i, score }) => (words.length === 0 || score === words.length)
      && criteria.every(c => 'value' in c && String(i[c.field as keyof typeof i]).toLowerCase() === String(c.value).toLowerCase()))
  const sort = r.targets[0].sort?.[0]
  found.sort((a, b) => sort
    ? (String(a.i[sort.field as keyof typeof a.i]) < String(b.i[sort.field as keyof typeof b.i]) ? -1 : 1) * (sort.descending ? -1 : 1)
    : b.score - a.score)
  const count = (field: 'StatusId' | 'Vendor') => Object.entries(found.reduce<Record<string, number>>((all, { i }) => ({ ...all, [i[field]]: (all[i[field]] ?? 0) + 1 }), {}))
    .map(([v, n]) => ({ value: v, count: n })).sort((a, b) => b.count - a.count)
  facets.value = [{ field: 'StatusId', values: count('StatusId') }, { field: 'Vendor', values: count('Vendor') }]
  groups.value = [{
    model: 'Invoice', kind: 'Records', titleField: 'Number', total: found.length, truncated: false, facets: facets.value,
    hits: found.map(({ i, score }) => ({ id: i.Number, title: i.Number, values: i, score, highlight: words.length ? marked(i.Note, words) : null }))
  }]
}
function choose(field: string, v: string) {
  value.value = searchChooseFacet(value.value, field, v)
  search(searchRequest(value.value, fieldsOf))
}
</script>

<template>
  <div class="grid max-w-3xl gap-4">
    <SearchForm v-model="value" :models="models" :facets="facets" @search="search" @clear="groups = null; facets = null" />
    <SearchResults :groups="groups" :models="models" :value="value" placeholder="Try acme, or a typo: acne." @facet="(_, field, v) => choose(field, v)" />
  </div>
</template>
