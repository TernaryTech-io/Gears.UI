<script setup lang="ts">
// What a search found (the Gears search's result): each model's results under its name and how many
// match, a row each with its title and a few of its values (a file's tags as badges). Rows can be
// picked (`select`, e.g. to link a file to the record) and carry the caller's actions (the
// `actions` slot). A group with more than it shows offers "Show more" (`more`). `models` gives the
// fields' names and order, as the search schema lists them. From a search engine (SR5), a hit shows
// the passage that matched, and a group its facets (`SearchFacets`; choosing one is `facet`, for
// the caller to add to the form, `value`, and search again).
import { computed } from 'vue'
import { IconFile, IconSearch } from '@tabler/icons-vue'
import { cn } from 'cn'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '../ui/empty'
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemTitle } from '../ui/item'
import { Spinner } from '../ui/spinner'
import SearchFacets from './SearchFacets.vue'
import type { SearchFormModel, SearchFormValue, SearchGroupValue, SearchHitValue } from '../../types'

const props = withDefaults(defineProps<{
  /** The groups, as the search returned them; none until a search has run. */
  groups: SearchGroupValue[] | null
  models?: SearchFormModel[]
  /** How many of a hit's values to show beside its title. */
  values?: number
  /** Rows can be picked: each is a button, and `select` gets it. */
  selectable?: boolean
  loading?: boolean
  /** What's shown before anything is searched. */
  placeholder?: string
  /** Leave groups without results out (a search of everything). */
  hideEmpty?: boolean
  /** Show the groups' facets, when the search counted some. */
  facets?: boolean
  /** The form the results are of, for the facets it has chosen. */
  value?: SearchFormValue | null
  class?: string
}>(), { values: 3, placeholder: 'Choose what to search, and press Search.', facets: true })

const emit = defineEmits<{ select: [hit: SearchHitValue, group: SearchGroupValue]; more: [group: SearchGroupValue]; facet: [group: SearchGroupValue, field: string, value: string] }>()

const shown = computed(() => (props.groups ?? []).filter(g => !props.hideEmpty || g.hits.length > 0))
const found = computed(() => shown.value.some(g => g.hits.length > 0))
const modelOf = (group: SearchGroupValue) => props.models?.find(m => m.name === group.model)
const label = (group: SearchGroupValue) => modelOf(group)?.label ?? group.model

/** A hit's values beside its title: the model's fields in order, those with a value, not the title's or a file's tags. */
function details(group: SearchGroupValue, hit: SearchHitValue) {
  const fields = modelOf(group)?.fields ?? Object.keys(hit.values).map(name => ({ name, label: name, type: 'Text' as const, special: null }))
  return fields
    .filter(f => f.name !== group.titleField && !f.special && f.name !== 'Id')
    .map(f => ({ label: f.label, text: shownValue(hit.values[f.name], f.type) }))
    .filter(v => v.text !== '')
    .slice(0, props.values)
}
function shownValue(value: unknown, type?: string): string {
  if (value == null || value === '') return ''
  if (typeof value === 'boolean') return value ? 'Yes' : 'No'
  if (typeof value === 'string' && type === 'DateTime') {
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
  }
  if (typeof value === 'object') return Array.isArray(value) ? value.join(', ') : ''
  return String(value)
}
const tagsOf = (hit: SearchHitValue) => Array.isArray(hit.values.Tags) ? (hit.values.Tags as unknown[]).map(String) : []
</script>

<template>
  <div data-slot="search-results" :class="cn('flex flex-col gap-4', props.class)" :aria-busy="loading || undefined">
    <div v-if="loading && !groups" class="flex items-center gap-2 text-sm text-muted-foreground"><Spinner />Searching…</div>
    <Empty v-else-if="!groups" class="border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon"><IconSearch /></EmptyMedia>
        <EmptyDescription>{{ placeholder }}</EmptyDescription>
      </EmptyHeader>
    </Empty>
    <Empty v-else-if="!found" class="border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon"><IconSearch /></EmptyMedia>
        <EmptyTitle>Nothing found</EmptyTitle>
        <EmptyDescription>Try other words, or fewer criteria.</EmptyDescription>
      </EmptyHeader>
    </Empty>
    <template v-else>
      <section v-for="group in shown" :key="group.model" data-slot="search-group" :aria-label="label(group)" class="flex flex-col gap-1">
        <h3 class="flex items-baseline gap-2 px-1 text-sm font-medium">
          {{ label(group) }}
          <span class="text-xs font-normal text-muted-foreground">
            {{ group.hits.length < group.total ? `${group.hits.length} of ${group.total}` : group.total }}{{ group.truncated ? '+' : '' }}
          </span>
        </h3>
        <SearchFacets v-if="facets" :facets="group.facets" :fields="modelOf(group)?.fields ?? []" :value="value" :disabled="loading" class="mb-1 px-1"
          @choose="(field, v) => emit('facet', group, field, v)" />
        <p v-if="!group.hits.length" class="px-1 text-sm text-muted-foreground">None.</p>
        <ItemGroup v-else class="gap-1">
          <Item v-for="(hit, index) in group.hits" :key="hit.id ?? index" :as="selectable ? 'button' : 'div'" size="sm" variant="outline"
            :type="selectable ? 'button' : undefined" :class="selectable ? 'text-start hover:bg-muted' : undefined"
            @click="selectable && emit('select', hit, group)">
            <ItemMedia v-if="group.kind === 'Files'"><IconFile class="size-4 text-muted-foreground" /></ItemMedia>
            <ItemContent class="min-w-0">
              <ItemTitle class="truncate">{{ hit.title || hit.id || '(untitled)' }}</ItemTitle>
              <!-- The passage that matched (a search engine's), the matches marked. -->
              <p v-if="hit.highlight?.length" data-slot="search-highlight" class="line-clamp-2 text-sm text-muted-foreground">
                <template v-for="(part, i) in hit.highlight" :key="i"><mark v-if="part.match" class="rounded-sm bg-primary/15 px-0.5 text-foreground">{{ part.text }}</mark><template v-else>{{ part.text }}</template></template>
              </p>
              <ItemDescription v-if="details(group, hit).length || tagsOf(hit).length" class="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span v-for="d in details(group, hit)" :key="d.label" class="truncate"><span class="text-muted-foreground/80">{{ d.label }}:</span> {{ d.text }}</span>
                <Badge v-for="tag in tagsOf(hit)" :key="tag" variant="secondary">{{ tag }}</Badge>
              </ItemDescription>
            </ItemContent>
            <ItemActions v-if="$slots.actions" @click.stop><slot name="actions" :hit="hit" :group="group" /></ItemActions>
          </Item>
        </ItemGroup>
        <div v-if="group.hits.length < group.total">
          <Button type="button" variant="ghost" size="xs" :disabled="loading" @click="emit('more', group)">Show more</Button>
        </div>
      </section>
    </template>
  </div>
</template>
