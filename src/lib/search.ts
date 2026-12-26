// The search form's rules (SearchForm, SearchResults): which comparisons take which values, what
// they're called, and how the form becomes the request the Gears server's search takes.
import type { SearchCriterion, SearchFieldType, SearchFilterCondition, SearchFilterGroup, SearchFormField, SearchFormModel, SearchFormValue, SearchOperator, SearchRequestValue } from '../types'

const labels: Record<SearchOperator, string> = {
  Equals: 'is', NotEquals: 'is not', Contains: 'contains', NotContains: "doesn't contain", StartsWith: 'starts with', EndsWith: 'ends with',
  GreaterThan: 'greater than', GreaterThanOrEqual: 'at least', LessThan: 'less than', LessThanOrEqual: 'at most', Between: 'between',
  In: 'is any of', NotIn: 'is none of', IsEmpty: 'is empty', IsNotEmpty: 'is not empty'
}
const dateLabels: Partial<Record<SearchOperator, string>> = {
  GreaterThan: 'after', GreaterThanOrEqual: 'on or after', LessThan: 'before', LessThanOrEqual: 'on or before'
}
const tagLabels: Partial<Record<SearchOperator, string>> = {
  Equals: 'has', NotEquals: "doesn't have", Contains: 'has one containing', NotContains: 'has none containing',
  In: 'has any of', NotIn: 'has none of', IsEmpty: 'has none', IsNotEmpty: 'has some'
}

const isDate = (type: SearchFieldType | undefined) => type === 'Date' || type === 'DateTime' || type === 'Time'

/** What a comparison is called, for its field: "after" for a date, "has" for a tag. */
export function searchOperatorLabel(operator: SearchOperator, field?: SearchFormField): string {
  if (field?.special === 'tags') return tagLabels[operator] ?? labels[operator]
  if (isDate(field?.type)) return dateLabels[operator] ?? labels[operator]
  return labels[operator]
}

/** How many values a comparison takes. */
export function searchValueKind(operator: SearchOperator): 'none' | 'one' | 'two' | 'many' {
  if (operator === 'IsEmpty' || operator === 'IsNotEmpty') return 'none'
  if (operator === 'Between') return 'two'
  if (operator === 'In' || operator === 'NotIn') return 'many'
  return 'one'
}

/** The comparison a field starts with: "contains" for text, "is" otherwise. */
export function searchDefaultOperator(field: SearchFormField | undefined): SearchOperator {
  if (!field) return 'Equals'
  if (field.special === 'tags' || field.choices?.length) return field.operators.includes('Equals') ? 'Equals' : field.operators[0]
  return field.operators.includes('Contains') ? 'Contains' : field.operators[0] ?? 'Equals'
}

/** A new criterion on a field. */
export function searchCriterion(field: SearchFormField | undefined): SearchCriterion {
  return { field: field?.name ?? '', operator: searchDefaultOperator(field), value: field?.type === 'Boolean' ? 'true' : '', values: [], property: '' }
}

/** Whether a criterion is filled in: one still missing its value (or a metadata property's name) is left out of the search. */
export function searchCriterionReady(c: SearchCriterion, field?: SearchFormField): boolean {
  if (!c.field) return false
  if (field?.special === 'metadata' && !c.property?.trim()) return false
  switch (searchValueKind(c.operator)) {
    case 'none': return true
    case 'two': return (c.values ?? []).filter(v => v.trim()).length === 2
    case 'many': return (c.values ?? []).some(v => v.trim())
    default: return !!c.value?.trim()
  }
}

/** The criteria that are filled in, as the server's filter: all of them must hold. Null for none. */
export function searchFilter(criteria: SearchCriterion[], fields: SearchFormField[]): SearchFilterGroup | null {
  const children: SearchFilterCondition[] = []
  for (const c of criteria) {
    const field = fields.find(f => f.name === c.field)
    if (!searchCriterionReady(c, field)) continue
    const kind = searchValueKind(c.operator)
    children.push({
      kind: 'condition',
      field: field?.special === 'metadata' ? `${c.field}.${c.property!.trim()}` : c.field,
      operator: c.operator,
      value: kind === 'one' ? c.value!.trim() : null,
      values: kind === 'two' || kind === 'many' ? (c.values ?? []).map(v => v.trim()).filter(v => v) : null
    })
  }
  return children.length ? { logic: 'And', children } : null
}

/** The form as the server's search request: its text, and its model with the criteria (and for the files the linked records'). */
export function searchRequest(value: SearchFormValue, fieldsOf: (model: string) => SearchFormField[], page?: { skip?: number; take?: number }): SearchRequestValue {
  const linked = value.linked.filter(l => l.model).map(l => ({ model: l.model, filter: searchFilter(l.criteria, fieldsOf(l.model)) }))
  return {
    text: value.text.trim() || null,
    targets: [{
      model: value.model, filter: searchFilter(value.criteria, fieldsOf(value.model)), linked: linked.length ? linked : null,
      sort: value.sort?.field ? [{ field: value.sort.field, descending: value.sort.descending }] : null
    }],
    ...page
  }
}

/** An empty form on a model. */
export function emptySearch(model = ''): SearchFormValue {
  return { model, text: '', criteria: [], linked: [], sort: null }
}

/** Whether the form has a facet's value chosen: a criterion "is" that value on its field. */
export function searchFacetChosen(value: SearchFormValue, field: string, facetValue: string): boolean {
  return value.criteria.some(c => c.field === field && c.operator === 'Equals' && (c.value ?? '').toLowerCase() === facetValue.toLowerCase())
}

/**
 * The form with a facet's value chosen (a criterion "is" that value: for a tag, "has" it), or
 * unchosen when it was. Running the search again counts the other facets among what's left.
 */
export function searchChooseFacet(value: SearchFormValue, field: string, facetValue: string): SearchFormValue {
  const chosen = searchFacetChosen(value, field, facetValue)
  const criteria = chosen
    ? value.criteria.filter(c => !(c.field === field && c.operator === 'Equals' && (c.value ?? '').toLowerCase() === facetValue.toLowerCase()))
    : [...value.criteria, { field, operator: 'Equals' as SearchOperator, value: facetValue, values: [], property: '' }]
  return { ...value, criteria }
}

/** A facet value as the form shows it: its choice's name, Yes or No, or the value itself. */
export function searchFacetLabel(field: SearchFormField | undefined, value: string): string {
  if (field?.type === 'Boolean') return value === 'true' ? 'Yes' : value === 'false' ? 'No' : value
  const choice = field?.choices?.find(c => c.key.toLowerCase() === value.toLowerCase())
  return choice?.name || value
}

/**
 * The orders a model's results can come in, for a sort menu: the best matches first when its search
 * ranks them (a search engine), the model's own order otherwise; then each field, up and down.
 * The value is `field:asc` or `field:desc`, empty for the first.
 */
export function searchSortItems(model: SearchFormModel | undefined): { label: string; value: string }[] {
  const first = { label: model?.capabilities?.relevance ? 'Best match' : 'Default order', value: '' }
  const fields = (model?.fields ?? []).filter(f => !f.special)
  return [first, ...fields.flatMap(f => {
    const [up, down] = f.type === 'Boolean' ? ['No first', 'Yes first']
      : isDate(f.type) ? ['oldest first', 'newest first']
      : f.type === 'Integer' || f.type === 'Decimal' || f.type === 'Double' ? ['lowest first', 'highest first'] : ['A to Z', 'Z to A']
    return [{ label: `${f.label}, ${up}`, value: `${f.name}:asc` }, { label: `${f.label}, ${down}`, value: `${f.name}:desc` }]
  })]
}
