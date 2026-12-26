<script setup lang="ts">
// The search form's criteria for one model: a row each (field, comparison, value), with the value's
// input fitting the field: a choice from its values, yes or no, a date, a tag, a metadata property and
// its value. Edits the list in place. With `counts` (a search engine's facets), a choice says how many results have it.
import { computed } from 'vue'
import { IconPlus, IconX } from '@tabler/icons-vue'
import { Button } from '../../ui/button'
import { Input } from '../../ui/input'
import InputTags from '../InputTags.vue'
import SelectMenu from '../SelectMenu.vue'
import { searchCriterion, searchCriterionReady, searchDefaultOperator, searchOperatorLabel, searchValueKind } from '../../../lib/search'
import type { SearchCriterion, SearchFieldType, SearchFormField, SearchOperator } from '../../../types'

const props = withDefaults(defineProps<{
  criteria: SearchCriterion[]
  fields: SearchFormField[]
  addLabel?: string
  /** How many results have each value, by field, then by value (lowercased). */
  counts?: Record<string, Record<string, number>>
}>(), { addLabel: 'Add criterion' })

const fieldItems = computed(() => props.fields.map(f => ({ label: f.label, value: f.name })))
const fieldOf = (c: SearchCriterion) => props.fields.find(f => f.name === c.field)
const operatorItems = (c: SearchCriterion) => (fieldOf(c)?.operators ?? []).map(op => ({ label: searchOperatorLabel(op, fieldOf(c)), value: op }))
const choiceItems = (c: SearchCriterion) => (fieldOf(c)?.choices ?? []).map(ch => {
  const count = props.counts?.[c.field]?.[ch.key.toLowerCase()]
  return { label: ch.name || ch.key, value: ch.key, description: count === undefined ? undefined : `${count} found` }
})

function inputType(type: SearchFieldType | undefined) {
  switch (type) {
    case 'Date': return 'date'
    case 'DateTime': return 'datetime-local'
    case 'Time': return 'time'
    case 'Integer': case 'Decimal': case 'Double': return 'number'
    default: return 'text'
  }
}

function add() {
  // The next field not yet used, so each new row starts somewhere new.
  const used = new Set(props.criteria.map(c => c.field))
  props.criteria.push(searchCriterion(props.fields.find(f => !used.has(f.name)) ?? props.fields[0]))
}
function setField(c: SearchCriterion, name: string) {
  const field = props.fields.find(f => f.name === name)
  c.field = name
  if (!(field?.operators ?? []).includes(c.operator)) c.operator = searchDefaultOperator(field)
  c.value = field?.type === 'Boolean' ? 'true' : ''
  c.values = []
  c.property = ''
}
function setOperator(c: SearchCriterion, op: SearchOperator) {
  c.operator = op
  if (op === 'Between') c.values = [c.value ?? '', '']
  else if (op === 'In' || op === 'NotIn') c.values = c.value ? [c.value] : []
}
function setBetween(c: SearchCriterion, index: number, value: string) {
  const values = [...(c.values ?? ['', ''])]
  values[index] = value
  c.values = values
}
</script>

<template>
  <div data-slot="search-criteria" class="flex flex-col gap-2">
    <div v-for="(c, index) in criteria" :key="index" class="search-criterion" :data-ready="searchCriterionReady(c, fieldOf(c)) || undefined">
      <SelectMenu :model-value="c.field" :items="fieldItems" size="sm" searchable aria-label="Field" @update:model-value="setField(c, String($event))" />
      <SelectMenu :model-value="c.operator" :items="operatorItems(c)" size="sm" aria-label="Comparison" @update:model-value="setOperator(c, $event as SearchOperator)" />
      <!-- A metadata property's name comes before its value: Metadata is [author] [Jane]. -->
      <div :class="['min-w-0', { 'flex gap-1': fieldOf(c)?.special === 'metadata' }]">
        <Input v-if="fieldOf(c)?.special === 'metadata'" v-model="c.property" placeholder="Property" class="h-8 w-2/5 min-w-0 shrink-0" aria-label="Metadata property" />
        <div v-if="fieldOf(c)?.special === 'metadata' && searchValueKind(c.operator) === 'none'" class="flex-1" />
        <template v-if="searchValueKind(c.operator) === 'one'">
          <SelectMenu v-if="fieldOf(c)?.type === 'Boolean'" :model-value="c.value ?? 'true'" size="sm" aria-label="Value"
            :items="[{ label: 'Yes', value: 'true' }, { label: 'No', value: 'false' }]" @update:model-value="c.value = String($event)" />
          <SelectMenu v-else-if="fieldOf(c)?.choices?.length" :model-value="c.value || undefined" :items="choiceItems(c)" size="sm" searchable
            aria-label="Value" @update:model-value="c.value = $event == null ? '' : String($event)" />
          <Input v-else v-model="c.value" :type="inputType(fieldOf(c)?.type)" class="h-8 min-w-0 flex-1" aria-label="Value"
            :placeholder="fieldOf(c)?.special === 'tags' ? 'Tag' : 'Value'" />
        </template>
        <div v-else-if="searchValueKind(c.operator) === 'two'" class="flex min-w-0 items-center gap-1">
          <Input :model-value="c.values?.[0] ?? ''" :type="inputType(fieldOf(c)?.type)" class="h-8 min-w-0 flex-1" aria-label="From"
            @update:model-value="setBetween(c, 0, String($event))" />
          <span class="text-sm text-muted-foreground">and</span>
          <Input :model-value="c.values?.[1] ?? ''" :type="inputType(fieldOf(c)?.type)" class="h-8 min-w-0 flex-1" aria-label="To"
            @update:model-value="setBetween(c, 1, String($event))" />
        </div>
        <template v-else-if="searchValueKind(c.operator) === 'many'">
          <SelectMenu v-if="fieldOf(c)?.choices?.length" :model-value="c.values ?? []" :items="choiceItems(c)" multiple size="sm" aria-label="Values"
            @update:model-value="c.values = ($event as unknown[]).map(String)" />
          <InputTags v-else :model-value="c.values ?? []" placeholder="Type, then Enter" aria-label="Values" @update:model-value="c.values = $event" />
        </template>
      </div>
      <Button type="button" variant="ghost" size="icon-sm" aria-label="Remove criterion" @click="criteria.splice(index, 1)"><IconX /></Button>
    </div>
    <div>
      <Button type="button" variant="ghost" size="xs" :disabled="!fields.length" @click="add"><IconPlus />{{ addLabel }}</Button>
    </div>
  </div>
</template>

<style scoped>
/* A criterion on one line: field, comparison, then the value taking the rest. */
.search-criterion {
  display: grid;
  grid-template-columns: minmax(6rem, 9rem) minmax(7rem, 10rem) minmax(6rem, 1fr) auto;
  align-items: start;
  gap: 0.25rem;
}
.search-criterion > :deep(*) { min-width: 0; }
</style>
