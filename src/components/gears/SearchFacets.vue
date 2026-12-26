<script setup lang="ts">
// A search's facets (the Gears search with a search engine, SR5): each facet field's values among
// everything that matched, and how many have each, as buttons. Choosing one (`choose`) is for the
// caller to add it to the form as a criterion and search again (`searchChooseFacet`), which counts
// the other facets among what's left; one the form already has shows as chosen, and choosing it
// again takes it off. `fields` gives the facets' names and their values' (a choice's name, Yes or No).
import { ref } from 'vue'
import { cn } from 'cn'
import { Button } from '../ui/button'
import { searchFacetChosen, searchFacetLabel } from '../../lib/search'
import type { SearchFacetValue, SearchFormField, SearchFormValue } from '../../types'

const props = withDefaults(defineProps<{
  facets: SearchFacetValue[] | null | undefined
  fields: SearchFormField[]
  /** The form, for the values it has chosen. */
  value?: SearchFormValue | null
  /** How many of a facet's values show before "more". */
  shown?: number
  disabled?: boolean
  class?: string
}>(), { shown: 6 })

const emit = defineEmits<{ choose: [field: string, value: string] }>()

const open = ref(new Set<string>())
const fieldOf = (name: string) => props.fields.find(f => f.name === name)
const visible = (facet: SearchFacetValue) => open.value.has(facet.field) ? facet.values : facet.values.slice(0, props.shown)
const chosen = (facet: SearchFacetValue, value: string) => !!props.value && searchFacetChosen(props.value, facet.field, value)
function more(field: string) {
  open.value = new Set([...open.value, field])
}
</script>

<template>
  <div v-if="facets?.some(f => f.values.length)" data-slot="search-facets" :class="cn('flex flex-col gap-2', props.class)">
    <div v-for="facet in facets.filter(f => f.values.length)" :key="facet.field" class="flex flex-wrap items-center gap-1" role="group"
      :aria-label="fieldOf(facet.field)?.label ?? facet.field">
      <span class="me-1 text-xs text-muted-foreground">{{ fieldOf(facet.field)?.label ?? facet.field }}</span>
      <Button v-for="v in visible(facet)" :key="v.value" type="button" size="xs" :variant="chosen(facet, v.value) ? 'secondary' : 'outline'"
        :aria-pressed="chosen(facet, v.value)" :disabled="disabled" @click="emit('choose', facet.field, v.value)">
        {{ searchFacetLabel(fieldOf(facet.field), v.value) }}<span class="text-muted-foreground tabular-nums">{{ v.count }}</span>
      </Button>
      <Button v-if="facet.values.length > shown && !open.has(facet.field)" type="button" variant="ghost" size="xs" @click="more(facet.field)">
        {{ `${facet.values.length - shown} more` }}
      </Button>
    </div>
  </div>
</template>
