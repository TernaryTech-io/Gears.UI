<script setup lang="ts">
// A search, built and then run (the Gears search, decision 7): the model to search (or the files),
// any text, and criteria on its properties, a row each with the comparisons that suit the field's
// type. The files can also be found by the records they're linked to. Nothing runs until Search
// is pressed (or Enter); `search` gets the request the Gears server's search takes
// (`searchRequest`). `models` is what the server's search schema lists; `searchable` narrows what
// can be searched (the others still give a linked record's fields), such as only the files.
// The results' order is chosen too: the best matches first with a search engine, or a field. With
// `facets` (the last search's, SR5), the criteria's choices show how many results have each.
import { computed, watch } from 'vue'
import { IconLink, IconSearch, IconX } from '@tabler/icons-vue'
import { cn } from 'cn'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Spinner } from '../ui/spinner'
import SelectMenu from './SelectMenu.vue'
import SearchCriteria from './internal/SearchCriteria.vue'
import { emptySearch, searchRequest, searchSortItems } from '../../lib/search'
import type { SearchFacetValue, SearchFormModel, SearchFormValue, SearchRequestValue } from '../../types'

const props = withDefaults(defineProps<{
  models: SearchFormModel[]
  /** The models that can be searched, by name; all of them when not given. */
  searchable?: string[]
  /** Searching: the button shows it, and a second search waits. */
  loading?: boolean
  /** Show the text box ("any text field contains"). */
  text?: boolean
  /** Offer the results' order (Sort by). */
  sortable?: boolean
  /** The last search's facets for this model: the criteria's choices show their counts. */
  facets?: SearchFacetValue[] | null
  submitLabel?: string
  class?: string
}>(), { text: true, sortable: true, submitLabel: 'Search' })

const model = defineModel<SearchFormValue>({ default: () => emptySearch() })
const emit = defineEmits<{ search: [request: SearchRequestValue, value: SearchFormValue]; clear: [] }>()

const chosen = computed(() => props.models.find(m => m.name === model.value.model))
const fieldsOf = (name: string) => props.models.find(m => m.name === name)?.fields ?? []
const offered = computed(() => props.searchable ? props.models.filter(m => props.searchable!.includes(m.name)) : props.models)
const modelItems = computed(() => offered.value.map(m => ({ label: m.label, value: m.name, group: m.kind === 'Files' ? undefined : m.source ?? undefined })))
// The models whose records the files are linked to, as far as the form offers them.
const sortItems = computed(() => searchSortItems(chosen.value))
const sortValue = computed(() => model.value.sort?.field ? `${model.value.sort.field}:${model.value.sort.descending ? 'desc' : 'asc'}` : '')
function setSort(value: string) {
  const [field, direction] = value.split(':')
  model.value.sort = field ? { field, descending: direction === 'desc' } : null
}
// Each facet's counts by value, for the criteria's choices.
const counts = computed(() => Object.fromEntries((props.facets ?? []).map(f => [f.field, Object.fromEntries(f.values.map(v => [v.value.toLowerCase(), v.count]))])))
const linkable = computed(() => (chosen.value?.linkable ?? []).filter(name => props.models.some(m => m.name === name))
  .map(name => ({ label: props.models.find(m => m.name === name)!.label, value: name })))

// The first model, until one's chosen; a model no longer offered goes back to it.
watch(offered, models => {
  if (!models.some(m => m.name === model.value.model)) model.value = emptySearch(models[0]?.name ?? '')
}, { immediate: true })

function choose(name: string) {
  if (name !== model.value.model) model.value = { ...emptySearch(name), text: model.value.text }
}
function addLink() {
  model.value.linked.push({ model: linkable.value[0]?.value ?? '', criteria: [] })
}
function submit() {
  if (props.loading || !model.value.model) return
  emit('search', searchRequest(model.value, fieldsOf), model.value)
}
function clear() {
  model.value = emptySearch(model.value.model)
  emit('clear')
}
</script>

<template>
  <form data-slot="search-form" :class="cn('flex flex-col gap-3', props.class)" role="search" @submit.prevent="submit">
    <div class="flex flex-wrap items-center gap-2">
      <SelectMenu v-if="offered.length > 1" :model-value="model.model" :items="modelItems" searchable class="w-56" aria-label="What to search"
        @update:model-value="choose(String($event))" />
      <span v-else-if="chosen" class="text-sm font-medium">{{ chosen.label }}</span>
      <Input v-if="text" v-model="model.text" type="search" class="min-w-48 flex-1" placeholder="Any text" aria-label="Any text" />
    </div>

    <SearchCriteria v-if="chosen" :criteria="model.criteria" :fields="chosen.fields" :counts="counts" />

    <div v-for="(link, index) in model.linked" :key="index" data-slot="search-link" class="flex flex-col gap-2 rounded-xl border bg-muted/40 p-3">
      <div class="flex items-center gap-2 text-sm">
        <IconLink class="size-4 text-muted-foreground" />
        <span class="text-muted-foreground">Linked to a</span>
        <SelectMenu :model-value="link.model" :items="linkable" size="sm" class="w-44" aria-label="Linked record's model"
          @update:model-value="link.model = String($event); link.criteria = []" />
        <span class="text-muted-foreground">record</span>
        <Button type="button" variant="ghost" size="icon-xs" class="ms-auto" aria-label="Remove linked record" @click="model.linked.splice(index, 1)"><IconX /></Button>
      </div>
      <SearchCriteria :criteria="link.criteria" :fields="fieldsOf(link.model)" add-label="Add criterion on the record" />
    </div>

    <div class="flex flex-wrap items-center gap-2">
      <Button v-if="linkable.length" type="button" variant="ghost" size="xs" @click="addLink"><IconLink />Linked record</Button>
      <div class="ms-auto flex flex-wrap items-center gap-2">
        <label v-if="sortable && chosen && sortItems.length > 1" class="flex items-center gap-2 text-sm text-muted-foreground">
          Sort by
          <SelectMenu :model-value="sortValue" :items="sortItems" size="sm" searchable class="w-48" aria-label="Sort by" @update:model-value="setSort(String($event ?? ''))" />
        </label>
        <Button type="button" variant="outline" @click="clear">Clear</Button>
        <Button type="submit" :disabled="!model.model">
          <Spinner v-if="loading" /><IconSearch v-else />{{ submitLabel }}
        </Button>
      </div>
    </div>
  </form>
</template>
