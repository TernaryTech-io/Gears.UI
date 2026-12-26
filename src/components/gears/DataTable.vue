<script setup lang="ts" generic="Row extends Record<string, any>">
// A table of rows on shadcn-vue's Table, with TanStack Table (v9) doing the work: sorting (a
// heading's button: up, down, off), a search across the columns (`searchable`), a filter on each
// column (`filterable`: is, is not, contains, greater than, …), pages (`page-size`, and `page-sizes`
// to choose), checkboxes to choose rows (`selectable`, Shift for a range) with `bulk-actions` for
// them, columns to hide (`column-toggle`), and editing in place (`editable`, on columns marked
// `editable`: click the cell, Enter or leave it to keep the change, Escape to drop it; each change
// emits `edit`). A column's `type` decides how its cells are written, aligned and sorted.
//
// By default it does all that to the rows it has. `manual` leaves the search, filters, sort and
// pages to the caller, who watches their models and passes one page of rows, and `total`.
//
// Slots: `{key}-cell` (row, value) and `cell` (row, column, value) draw cells, `{key}-header` a
// heading, `empty` the empty table, `actions` the toolbar's end, `bulk-actions` (selected) the
// footer's while rows are chosen. `flush` drops the border, for a table inside a Card.
import { computed, nextTick, ref, watch } from 'vue'
import {
  IconArrowDown, IconArrowUp, IconArrowsSort, IconChevronLeft, IconChevronRight, IconChevronsLeft, IconChevronsRight, IconColumns3,
  IconFilter, IconFilterCheck, IconSearch, IconX
} from '@tabler/icons-vue'
import {
  columnFilteringFeature, columnVisibilityFeature, createFilteredRowModel, createPaginatedRowModel, createSortedRowModel, functionalUpdate,
  globalFilteringFeature, rowPaginationFeature, rowSelectionFeature, rowSortingFeature, tableFeatures, useTable,
  type RowSelectionState, type SortingState, type Updater
} from '@tanstack/vue-table'
import { cn } from 'cn'
import { Button } from '../ui/button'
import { Checkbox } from '../ui/checkbox'
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuTrigger } from '../ui/dropdown-menu'
import { Input } from '../ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '../ui/input-group'
import { NativeSelect, NativeSelectOption } from '../ui/native-select'
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover'
import { Spinner } from '../ui/spinner'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table'
import type { DataTableColumn, TableEdit, TableFilter, TableFilterOperator, TableSort } from '../../types'

type Key = string | number

const props = withDefaults(defineProps<{
  columns: DataTableColumn<Row>[]
  rows: Row[]
  rowKey?: string | ((row: Row) => Key)
  title?: string
  subtitle?: string
  searchable?: boolean
  filterable?: boolean
  columnToggle?: boolean
  /** Choices for the rows per page, shown in the footer. */
  pageSizes?: number[]
  selectable?: boolean
  editable?: boolean
  manual?: boolean
  /** How many rows there are, for a `manual` table. */
  total?: number
  loading?: boolean
  empty?: string
  striped?: boolean
  /** Rows can be clicked; each click emits `select`. */
  clickable?: boolean
  /** The header stays in view while the table scrolls in a box of its own (give it a height). */
  sticky?: boolean
  flush?: boolean
}>(), { rowKey: 'id', empty: 'Nothing to show.' })

const emit = defineEmits<{ select: [row: Row]; edit: [edit: TableEdit<Row>] }>()
const sort = defineModel<TableSort | null>('sort', { default: null })
const search = defineModel<string>('search', { default: '' })
const page = defineModel<number>('page', { default: 1 })
/** Rows per page; 0 shows them all. */
const pageSize = defineModel<number>('pageSize', { default: 0 })
const selected = defineModel<Key[]>('selected', { default: () => [] })
const filters = defineModel<Record<string, TableFilter>>('filters', { default: () => ({}) })
const hidden = defineModel<string[]>('hidden', { default: () => [] })

// ---- Values, as text and for sorting ----
const valueOf = (row: Row, column: DataTableColumn<Row>) => column.value ? column.value(row) : row[column.key]
const keyOf = (row: Row): Key => typeof props.rowKey === 'function' ? props.rowKey(row) : row[props.rowKey]
const byKey = computed(() => new Map(props.columns.map(c => [c.key, c])))

const numberFormat = new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 })
const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })
const dateTimeFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })
/** A cell as text: the column's format, else by its kind. */
function text(row: Row, column: DataTableColumn<Row>): string {
  const v = valueOf(row, column)
  if (column.format) return column.format(v, row)
  if (v == null || v === '') return '—'
  if (typeof v === 'boolean' || column.type === 'boolean') return v ? 'Yes' : 'No'
  if (column.type === 'number' && Number.isFinite(Number(v)) && String(v).trim() !== '') return numberFormat.format(Number(v))
  if (column.type === 'date') {
    // A date alone (2026-11-01) is that day where the reader is, with no time to show.
    const day = typeof v === 'string' ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(v) : null
    if (day) return dateFormat.format(new Date(Number(day[1]), Number(day[2]) - 1, Number(day[3])))
    const d = v instanceof Date ? v : new Date(String(v))
    return Number.isNaN(d.getTime()) ? String(v) : dateTimeFormat.format(d)
  }
  return String(v)
}
function compare(a: Row, b: Row, column: DataTableColumn<Row>) {
  const x = valueOf(a, column) as any
  const y = valueOf(b, column) as any
  if (x == null || x === '') return y == null || y === '' ? 0 : 1
  if (y == null || y === '') return -1
  if (column.type === 'number' || (typeof x === 'number' && typeof y === 'number')) return Number(x) - Number(y)
  if (column.type === 'date' || x instanceof Date) return new Date(x).getTime() - new Date(y).getTime()
  return String(x).localeCompare(String(y), undefined, { numeric: true })
}

// Text compares without case; numbers as numbers and dates as dates when both sides are one.
function matches(value: unknown, filter: TableFilter) {
  const term = filter.value.trim()
  if (!term) return true
  if (value == null || value === '') return filter.operator === 'notEquals'
  const shown = typeof value === 'boolean' ? (value ? 'yes' : 'no') : value instanceof Date ? value.toISOString() : String(value)
  const a = shown.toLowerCase()
  const b = term.toLowerCase()
  let order: number
  const x = typeof value === 'number' ? value : Number(shown)
  const y = Number(term)
  if (Number.isFinite(x) && Number.isFinite(y) && shown.trim() !== '') order = x - y
  else if ((value instanceof Date || /^\d{4}-\d{2}-\d{2}/.test(shown)) && Number.isFinite(Date.parse(term))) order = Date.parse(shown) - Date.parse(term)
  else order = a.localeCompare(b, undefined, { numeric: true })
  switch (filter.operator) {
    case 'equals': return order === 0 || a === b
    case 'notEquals': return !(order === 0 || a === b)
    case 'contains': return a.includes(b)
    case 'greaterThan': return order > 0
    case 'lessThan': return order < 0
    case 'atLeast': return order >= 0
    case 'atMost': return order <= 0
  }
}

// ---- The table ----
const features = tableFeatures({
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  columnFilteringFeature,
  globalFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  rowSelectionFeature,
  columnVisibilityFeature
})

const columnDefs = computed(() => props.columns.map(column => ({
  id: column.key,
  accessorFn: (row: Row) => valueOf(row, column),
  enableSorting: column.sortable !== false,
  sortDescFirst: false,
  sortFn: (a: { original: Row }, b: { original: Row }) => compare(a.original, b.original, column),
  enableColumnFilter: !!props.filterable && column.filterable !== false && (column.label ?? column.key) !== '',
  filterFn: Object.assign((row: { original: Row }, _id: string, filter: TableFilter) => matches(valueOf(row.original, column), filter),
    { autoRemove: (filter: TableFilter | undefined) => !filter?.value.trim() }),
  enableGlobalFilter: true,
  enableHiding: column.hideable !== false
})))

const active = (key: string) => !!filters.value[key]?.value.trim()
const sorting = computed<SortingState>(() => sort.value ? [{ id: sort.value.key, desc: sort.value.direction === 'desc' }] : [])
const rowSelection = computed<RowSelectionState>(() => Object.fromEntries(selected.value.map(k => [String(k), true])))

const table = useTable({
  features,
  columns: columnDefs as never,
  data: computed(() => props.rows),
  getRowId: (row: Row) => String(keyOf(row)),
  manualSorting: computed(() => props.manual),
  manualFiltering: computed(() => props.manual),
  manualPagination: computed(() => props.manual || !pageSize.value),
  rowCount: computed(() => props.manual ? props.total : undefined),
  autoResetPageIndex: false,
  getColumnCanGlobalFilter: () => true,
  // Shift on a checkbox (or a row) chooses the rows between it and the last one clicked.
  isRowRangeSelectionEvent: (event: { shiftKey?: boolean }) => !!event?.shiftKey,
  globalFilterFn: (row: { original: Row }, columnId: string, term: string) => {
    const column = byKey.value.get(columnId)
    return !!column && text(row.original, column).toLowerCase().includes(String(term).trim().toLowerCase())
  },
  state: computed(() => ({
    sorting: sorting.value,
    globalFilter: search.value,
    columnFilters: Object.entries(filters.value).filter(([key]) => active(key)).map(([id, value]) => ({ id, value })),
    pagination: { pageIndex: page.value - 1, pageSize: pageSize.value || Math.max(props.rows.length, 1) },
    rowSelection: rowSelection.value,
    columnVisibility: Object.fromEntries(hidden.value.map(k => [k, false]))
  })),
  onSortingChange: (updater: Updater<SortingState>) => {
    const next = functionalUpdate(updater, sorting.value)[0]
    sort.value = next ? { key: next.id, direction: next.desc ? 'desc' : 'asc' } : null
  },
  onRowSelectionChange: (updater: Updater<RowSelectionState>) => {
    const next = functionalUpdate(updater, rowSelection.value)
    // The keys keep their type: from the rows here, else as they were chosen (rows on other pages).
    const known = new Map<string, Key>([...selected.value.map(k => [String(k), k] as const), ...props.rows.map(r => [String(keyOf(r)), keyOf(r)] as const)])
    selected.value = Object.keys(next).filter(id => next[id]).map(id => known.get(id) ?? id)
  }
} as never) as any

const visibleColumns = computed(() => table.getVisibleLeafColumns().map((c: { id: string }) => byKey.value.get(c.id)!).filter(Boolean) as DataTableColumn<Row>[])
type ShownRow = { id: string; original: Row; getIsSelected: () => boolean; getToggleSelectedHandler: () => (e: unknown) => void }
const shownRows = computed<ShownRow[]>(() => table.getRowModel().rows)

// ---- Counts and pages ----
const count = computed<number>(() => props.manual ? props.total ?? props.rows.length : table.getFilteredRowModel().rows.length)
const pages = computed(() => pageSize.value ? Math.max(1, Math.ceil(count.value / pageSize.value)) : 1)
// A new search or filter starts at the first page; a page past the end moves back.
watch([search, filters], () => { page.value = 1 }, { deep: true })
watch(pages, last => { if (page.value > last) page.value = last })
watch(pageSize, () => { page.value = 1 })
const range = computed(() => {
  if (!count.value) return ''
  if (!pageSize.value) return `${count.value} row${count.value === 1 ? '' : 's'}`
  const from = (page.value - 1) * pageSize.value + 1
  return `${from}–${Math.min(from + pageSize.value - 1, count.value)} of ${count.value}`
})

// ---- Sorting ----
const sortOf = (key: string) => sort.value?.key === key ? sort.value.direction : null
function cycleSort(key: string) {
  const now = sortOf(key)
  sort.value = now === 'asc' ? { key, direction: 'desc' } : now === 'desc' ? null : { key, direction: 'asc' }
}
const canSort = (column: DataTableColumn<Row>) => column.sortable !== false
const align = (column: DataTableColumn<Row>) => (column.align ?? (column.type === 'number' ? 'end' : 'start'))
const alignClass = (column: DataTableColumn<Row>) => ({ start: 'text-left', center: 'text-center', end: 'text-right' })[align(column)]

// ---- Filters ----
const operators: { label: string; value: TableFilterOperator }[] = [
  { label: 'Is', value: 'equals' }, { label: 'Is not', value: 'notEquals' }, { label: 'Contains', value: 'contains' },
  { label: 'Greater than', value: 'greaterThan' }, { label: 'Less than', value: 'lessThan' }, { label: 'At least', value: 'atLeast' }, { label: 'At most', value: 'atMost' }
]
const canFilter = (column: DataTableColumn<Row>) => !!props.filterable && column.filterable !== false && (column.label ?? column.key) !== ''
const activeCount = computed(() => Object.keys(filters.value).filter(active).length)
function setFilter(key: string, change: Partial<TableFilter>) {
  filters.value = { ...filters.value, [key]: { ...(filters.value[key] ?? { operator: 'contains', value: '' }), ...change } }
}
function clearFilter(key: string) {
  const { [key]: _, ...rest } = filters.value
  filters.value = rest
}
const clearFilters = () => { filters.value = {} }

// ---- Selection ----
const allState = computed<boolean | 'indeterminate'>(() => table.getIsAllPageRowsSelected() ? true : table.getIsSomePageRowsSelected() ? 'indeterminate' : false)
// TanStack's handler reads the new state from the event's target, as a native checkbox has it.
function toggleRow(row: ShownRow, event: MouseEvent) {
  row.getToggleSelectedHandler()({ target: { checked: !row.getIsSelected() }, shiftKey: event.shiftKey })
}
function clickRow(row: ShownRow, event: MouseEvent) {
  if (props.clickable) emit('select', row.original)
  else if (props.selectable) toggleRow(row, event)
}

// ---- Editing in place ----
const editing = ref<{ key: Key; column: string } | null>(null)
const draft = ref<string | boolean>('')
const root = ref<HTMLElement>()
const canEdit = (column: DataTableColumn<Row>) => !!(props.editable && column.editable)
const isEditing = (row: Row, column: DataTableColumn<Row>) => editing.value?.key === keyOf(row) && editing.value?.column === column.key

async function startEdit(row: Row, column: DataTableColumn<Row>) {
  if (!canEdit(column) || isEditing(row, column)) return
  const v = valueOf(row, column)
  draft.value = column.type === 'boolean' ? !!v : v == null ? '' : column.type === 'date' ? String(v).slice(0, 10) : String(v)
  editing.value = { key: keyOf(row), column: column.key }
  await nextTick()
  root.value?.querySelector<HTMLElement>('[data-cell-editor] input, [data-cell-editor] button')?.focus()
}
function commit(row: Row, column: DataTableColumn<Row>) {
  if (!isEditing(row, column)) return
  editing.value = null
  const before = valueOf(row, column)
  const raw = draft.value
  const next = column.type === 'number' ? (raw === '' ? null : Number(raw)) : column.type === 'boolean' ? raw === true : raw === '' ? null : raw
  if (column.type === 'number' && next !== null && !Number.isFinite(next)) return
  if (next === before || (next == null && (before == null || before === ''))) return
  emit('edit', { row, key: column.key, value: next })
}
const cancel = () => { editing.value = null }
const inputType = (column: DataTableColumn<Row>) => column.type === 'number' ? 'number' : column.type === 'date' ? 'date' : 'text'

const toolbar = computed(() => !!(props.title || props.searchable || props.columnToggle || activeCount.value))
const footer = computed(() => props.selectable || (!!pageSize.value && count.value > 0) || !!props.pageSizes)
const span = computed(() => visibleColumns.value.length + (props.selectable ? 1 : 0))
const emptyText = computed(() => props.rows.length && (search.value.trim() || activeCount.value) ? 'No rows match.' : props.empty)

defineExpose({ clearFilters, table })
</script>

<template>
  <div ref="root" data-slot="data-table" class="grid min-w-0 gap-3">
    <div v-if="toolbar || $slots.actions" class="flex flex-wrap items-center gap-2">
      <div v-if="title" class="mr-auto min-w-0">
        <h3 class="truncate font-heading text-base font-medium">{{ title }}</h3>
        <p v-if="subtitle" class="text-sm text-muted-foreground">{{ subtitle }}</p>
      </div>
      <InputGroup v-if="searchable" :class="cn('w-full sm:w-64', !title && 'mr-auto')">
        <InputGroupAddon><IconSearch /></InputGroupAddon>
        <InputGroupInput v-model="search" placeholder="Search…" aria-label="Search the rows" />
      </InputGroup>
      <Button v-if="activeCount" variant="ghost" size="sm" @click="clearFilters">
        <IconX />Clear {{ activeCount === 1 ? 'the filter' : `${activeCount} filters` }}
      </Button>
      <DropdownMenu v-if="columnToggle">
        <DropdownMenuTrigger as-child>
          <Button variant="outline" size="sm"><IconColumns3 />Columns</Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" class="min-w-44">
          <DropdownMenuLabel>Show</DropdownMenuLabel>
          <DropdownMenuCheckboxItem v-for="column in columns.filter(c => c.hideable !== false)" :key="column.key"
            :model-value="!hidden.includes(column.key)"
            @update:model-value="on => hidden = on ? hidden.filter(k => k !== column.key) : [...hidden, column.key]" @select.prevent>
            {{ column.label ?? column.key }}
          </DropdownMenuCheckboxItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <slot name="actions" />
    </div>

    <div :class="cn('min-w-0', !flush && 'overflow-hidden rounded-xl border', sticky && 'overflow-auto [&_[data-slot=table-container]]:overflow-visible')">
      <Table :class="cn(striped && '[&_tbody_tr:nth-child(even)]:bg-muted/40')">
        <TableHeader :class="cn(sticky && 'sticky top-0 z-10 bg-background shadow-[0_1px_0_var(--border)]')">
          <TableRow class="hover:bg-transparent">
            <TableHead v-if="selectable" class="w-10 pl-4">
              <Checkbox :model-value="allState" :disabled="!shownRows.length" aria-label="Select every row" @update:model-value="table.toggleAllPageRowsSelected(!table.getIsAllPageRowsSelected())" />
            </TableHead>
            <TableHead v-for="column in visibleColumns" :key="column.key" :class="cn(alignClass(column), 'first:pl-4 last:pr-4')"
              :style="column.width ? { width: column.width } : undefined"
              :aria-sort="sortOf(column.key) ? (sortOf(column.key) === 'asc' ? 'ascending' : 'descending') : undefined">
              <div :class="cn('flex items-center gap-1', align(column) === 'end' && 'justify-end', align(column) === 'center' && 'justify-center')">
                <slot :name="`${column.key}-header`" :column="column" :sort="sortOf(column.key)" :toggle-sort="() => cycleSort(column.key)">
                  <Button v-if="canSort(column)" variant="ghost" size="sm" class="-mx-2 h-7 px-2 font-medium" @click="cycleSort(column.key)">
                    {{ column.label ?? column.key }}
                    <IconArrowUp v-if="sortOf(column.key) === 'asc'" class="size-3.5" />
                    <IconArrowDown v-else-if="sortOf(column.key) === 'desc'" class="size-3.5" />
                    <IconArrowsSort v-else class="size-3.5 opacity-40" />
                  </Button>
                  <template v-else>{{ column.label ?? column.key }}</template>
                </slot>
                <Popover v-if="canFilter(column)">
                  <PopoverTrigger as-child>
                    <Button variant="ghost" size="icon-xs" :class="cn('text-muted-foreground', active(column.key) && 'text-primary')"
                      :aria-label="`Filter by ${column.label ?? column.key}`">
                      <IconFilterCheck v-if="active(column.key)" /><IconFilter v-else />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent align="start" class="grid w-64 gap-2 p-3">
                    <div class="text-sm font-medium">{{ column.label ?? column.key }}</div>
                    <NativeSelect :model-value="filters[column.key]?.operator ?? 'contains'" class="h-8 w-full"
                      :aria-label="`How to compare ${column.label ?? column.key}`"
                      @update:model-value="v => setFilter(column.key, { operator: v as TableFilterOperator })">
                      <NativeSelectOption v-for="op in operators" :key="op.value" :value="op.value">{{ op.label }}</NativeSelectOption>
                    </NativeSelect>
                    <Input :model-value="filters[column.key]?.value ?? ''" class="h-8" placeholder="Value" autofocus
                      :aria-label="`Filter value for ${column.label ?? column.key}`"
                      @update:model-value="v => setFilter(column.key, { value: String(v ?? '') })" />
                    <Button v-if="active(column.key)" variant="ghost" size="sm" class="justify-self-start" @click="clearFilter(column.key)"><IconX />Clear</Button>
                  </PopoverContent>
                </Popover>
              </div>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          <TableRow v-if="loading && !rows.length" class="hover:bg-transparent">
            <TableCell :colspan="span" class="py-10 text-center text-muted-foreground"><Spinner class="mx-auto" /></TableCell>
          </TableRow>
          <TableRow v-else-if="!shownRows.length" class="hover:bg-transparent">
            <TableCell :colspan="span" class="py-10 text-center text-muted-foreground"><slot name="empty">{{ emptyText }}</slot></TableCell>
          </TableRow>
          <TableRow v-for="row in shownRows" v-else :key="row.id" :data-state="selectable && row.getIsSelected() ? 'selected' : undefined"
            :class="cn((clickable || selectable) && 'cursor-pointer', loading && 'opacity-60')" @click="clickRow(row, $event)">
            <TableCell v-if="selectable" class="pl-4" @click.stop>
              <Checkbox :model-value="row.getIsSelected()" aria-label="Select the row" @click="toggleRow(row, $event)" />
            </TableCell>
            <TableCell v-for="column in visibleColumns" :key="column.key" :class="cn(alignClass(column), 'first:pl-4 last:pr-4', canEdit(column) && 'cursor-text')"
              @click="(event: MouseEvent) => { if (canEdit(column)) { event.stopPropagation(); startEdit(row.original, column) } }">
              <slot :name="`${column.key}-cell`" :row="row.original" :value="valueOf(row.original, column)">
                <slot name="cell" :row="row.original" :column="column" :value="valueOf(row.original, column)">
                  <div v-if="isEditing(row.original, column)" data-cell-editor class="-my-1" @click.stop>
                    <Checkbox v-if="column.type === 'boolean'" v-model="draft as boolean" :aria-label="column.label ?? column.key"
                      @update:model-value="commit(row.original, column)" @keydown.esc.prevent="cancel" />
                    <Input v-else v-model="draft as string" :type="inputType(column)" :class="cn('h-8 min-w-24', align(column) === 'end' && 'text-right')"
                      :aria-label="column.label ?? column.key" @keydown.enter.prevent="commit(row.original, column)" @keydown.esc.prevent="cancel"
                      @blur="commit(row.original, column)" />
                  </div>
                  <span v-else-if="canEdit(column)" role="button" tabindex="0"
                    :class="cn('-mx-1 inline-block rounded-md px-1 decoration-muted-foreground/50 decoration-dashed underline-offset-4 hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none',
                      column.truncate && 'truncate align-middle')"
                    :style="column.truncate ? { maxWidth: column.truncate } : undefined" :title="`${text(row.original, column)} (click to edit)`"
                    @keydown.enter.prevent="startEdit(row.original, column)">{{ text(row.original, column) }}</span>
                  <span v-else-if="column.truncate" class="inline-block truncate align-middle" :style="{ maxWidth: column.truncate }"
                    :title="text(row.original, column)">{{ text(row.original, column) }}</span>
                  <template v-else>{{ text(row.original, column) }}</template>
                </slot>
              </slot>
            </TableCell>
          </TableRow>
        </TableBody>
      </Table>
    </div>

    <!-- The selection and pages; with selectable rows it's always there, so choosing rows moves nothing. -->
    <div v-if="footer" class="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
      <template v-if="selectable && selected.length">
        <span class="font-medium">{{ selected.length }} selected</span>
        <Button variant="ghost" size="xs" @click="selected = []">Clear</Button>
        <slot name="bulk-actions" :selected="selected" />
      </template>
      <span v-else class="text-muted-foreground">{{ range || (selectable ? 'Select rows for more actions.' : '') }}</span>
      <div class="ml-auto flex items-center gap-4">
        <label v-if="pageSizes" class="flex items-center gap-2 text-muted-foreground">Rows per page
          <NativeSelect :model-value="String(pageSize)" class="h-8 w-20" @update:model-value="v => pageSize = Number(v)">
            <NativeSelectOption v-for="size in pageSizes" :key="size" :value="String(size)">{{ size || 'All' }}</NativeSelectOption>
          </NativeSelect>
        </label>
        <template v-if="pageSize && pages > 1">
          <span class="tabular-nums">Page {{ page }} of {{ pages }}</span>
          <div class="flex items-center gap-1">
            <Button variant="outline" size="icon-sm" class="hidden sm:inline-flex" :disabled="page <= 1" aria-label="First page" @click="page = 1"><IconChevronsLeft /></Button>
            <Button variant="outline" size="icon-sm" :disabled="page <= 1" aria-label="Previous page" @click="page = page - 1"><IconChevronLeft /></Button>
            <Button variant="outline" size="icon-sm" :disabled="page >= pages" aria-label="Next page" @click="page = page + 1"><IconChevronRight /></Button>
            <Button variant="outline" size="icon-sm" class="hidden sm:inline-flex" :disabled="page >= pages" aria-label="Last page" @click="page = pages"><IconChevronsRight /></Button>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>
