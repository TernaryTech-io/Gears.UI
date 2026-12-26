// Shapes the Gears components take as data. They keep Gears UI 0.x's where the Studio and saved
// apps pass them: NavItem, TreeNode and PanelListItem as they were; BreadcrumbStep, CommandPaletteGroup
// and CommandPaletteItem were 0.x's BreadcrumbItem, CommandGroup and CommandItem (shadcn-vue has
// components of those names).
import type { Component } from 'vue'
import type { RouteLocationRaw } from 'vue-router'

/** A route (`to`), as vue-router takes it. */
export type Target = RouteLocationRaw

/** An icon: a Tabler icon's name (from data), or an icon component (`IconPlus`). */
export type IconRef = string | Component

export interface NavItem {
  label: string
  icon?: IconRef
  to?: Target
  /** A link outside the app. */
  href?: string
  /** Active only on this exact route, not on routes under it. */
  exact?: boolean
  badge?: string | number
  children?: NavItem[]
  /** Children shown open at first. They open anyway when one of them is the current route. */
  defaultOpen?: boolean
  onSelect?: () => void
}

/** Navigation in groups, each with an optional label, as sidebar-07 has (Platform, Projects). */
export interface NavSection {
  label?: string
  items: NavItem[]
}

export interface BreadcrumbStep {
  label: string
  icon?: IconRef
  to?: Target
  href?: string
  onSelect?: () => void
}

export interface CommandPaletteItem {
  label: string
  icon?: IconRef
  /** Shown after the label, smaller; searched too (a project's namespace, a page's section). */
  suffix?: string
  /** More words that find the item without being shown. */
  keywords?: string[]
  /** A keyboard shortcut to show, such as ['Ctrl', 'B']. */
  shortcut?: string[]
  to?: Target
  onSelect?: () => void
}

export interface CommandPaletteGroup {
  id: string
  label?: string
  items: CommandPaletteItem[]
}

export interface TreeNode {
  id: string
  label: string
  icon?: IconRef
  /** The icon while the node is open (a folder that opens). */
  openIcon?: IconRef
  /** A node with no children to open; false (or children) makes it openable. Without either, it's openable until loaded. */
  leaf?: boolean
  children?: TreeNode[]
  disabled?: boolean
  /** Anything of the caller's: the tree only passes it back. */
  data?: unknown
}

export interface PanelListItem<T = string> {
  value: T
  label: string
  icon?: IconRef
  /** Small text at the item's end, such as a count or a tag. */
  trailing?: string
  /** A hint on hover. */
  title?: string
  /** Shown in the destructive color: something in it needs fixing. */
  invalid?: boolean
}

/** A choice for SelectMenu, ChoiceGroup and ListBox. Items can also be plain values. */
export interface SelectOption<T = unknown> {
  label: string
  value: T
  description?: string
  icon?: IconRef
  disabled?: boolean
  /** Items with the same group are listed together under it. */
  group?: string
}

/** An item of a CheckboxTree: a leaf, or a parent with children. */
export interface CheckboxTreeItem<T = string> {
  label: string
  value: T
  children?: CheckboxTreeItem<T>[]
  disabled?: boolean
}

/** A status or emphasis color, as 0.x's `color` props took it. */
export type StatusColor = 'primary' | 'neutral' | 'success' | 'warning' | 'error' | 'info'

/** An item of Dropdown, ContextMenuArea and SplitButton's menus. `label` items are headings. */
export interface DropdownItem {
  label?: string
  description?: string
  icon?: IconRef
  /** `label` items are headings; they can't be chosen. */
  type?: 'item' | 'label'
  /** `error` for a dangerous one (shadcn-vue's destructive). */
  color?: StatusColor
  /** A keyboard shortcut to show, such as ['Ctrl', 'C']. */
  kbd?: string[]
  /** A submenu. */
  children?: DropdownItem[] | DropdownItem[][]
  to?: Target
  href?: string
  disabled?: boolean
  /** Why it's disabled, shown on hover. */
  reason?: string
  onSelect?: (event: Event) => void
}

/** An image of a Lightbox. */
export interface LightboxImage {
  src: string
  alt?: string
  caption?: string
}

/** How a DataTable column's cells are written, aligned, sorted and edited. */
export type DataTableColumnType = 'text' | 'number' | 'date' | 'boolean'

/** A DataTable column: the key it reads, its heading, and how it sorts, filters, hides and edits. */
export interface DataTableColumn<Row = Record<string, unknown>> {
  key: string
  label?: string
  type?: DataTableColumnType
  /** By default numbers go to the end. */
  align?: 'start' | 'center' | 'end'
  width?: string
  /** On unless false. */
  sortable?: boolean
  /** With the table's `filterable`: whether this column has a filter (on unless false; not for a column without a label). */
  filterable?: boolean
  /** With the table's `columnToggle`: whether it can be hidden (on unless false). */
  hideable?: boolean
  /** Cells can be edited in place, when the table is `editable`. */
  editable?: boolean
  /** Long values are cut to one line at this width (CSS), with the whole value on hover. */
  truncate?: string
  /** The cell's value, when it isn't `row[key]`. */
  value?: (row: Row) => unknown
  /** Writes the value; by default numbers and dates in the browser's format, yes/no for booleans. */
  format?: (value: unknown, row: Row) => string
}

/** 0.x's names for a DataTable column. */
export type TableColumn<Row = Record<string, unknown>> = DataTableColumn<Row>
export type EditableTableColumn<Row = Record<string, unknown>> = DataTableColumn<Row>
export type EditableTableColumnType = DataTableColumnType

/** A DataTable's sort: one column, up or down. */
export interface TableSort {
  key: string
  direction: 'asc' | 'desc'
}

/** How a DataTable column filter compares a cell with its value. */
export type TableFilterOperator = 'equals' | 'notEquals' | 'contains' | 'greaterThan' | 'lessThan' | 'atLeast' | 'atMost'

export interface TableFilter {
  operator: TableFilterOperator
  value: string
}

/** A cell edited in place: the row, the column's key and the new value. */
export interface TableEdit<Row = Record<string, unknown>> {
  row: Row
  key: string
  value: unknown
}

/** A label and its value in a DataList (DataListItem is its component). `key` names the slot that draws the value; `copy` adds a copy button. */
export interface DataListEntry {
  key?: string
  label: string
  value?: string | number | boolean | null
  copy?: boolean
}
/** 0.x's name. */
export type DataGridItem = DataListEntry

/** A line of a LogView. */
export interface LogLine {
  id?: string | number
  time?: string
  text: string
  level?: 'error' | 'warning' | 'highlight' | 'muted'
}

/** What a Chart draws. */
export type ChartType = 'line' | 'area' | 'bar' | 'column' | 'pie' | 'donut'
/** A named list of values along a Chart's categories. */
export interface ChartSeries {
  name: string
  data: (number | null)[]
  /** A status color ('success') or any CSS color; by default the theme's next chart color. */
  color?: string
}

/** A place on a VectorMap: its name and [latitude, longitude]. */
export interface VectorMapMarker {
  name: string
  coords: [number, number]
}
/** A line between two VectorMap markers, by name. */
export interface VectorMapLine {
  from: string
  to: string
}
/** What a VectorMap's tooltip is about: a country (with its value) or a marker. */
export interface VectorMapTooltipItem {
  type: 'region' | 'marker'
  code?: string
  name: string
  value?: number
}

/** A drive of a FileExplorer: a top-level place files are kept (App files, a share, a bucket). */
export interface ExplorerDrive {
  id: string
  name: string
  icon?: IconRef
  /** Nothing can be added, renamed, moved or deleted in it. */
  readOnly?: boolean
  /** Why it can't be opened here; shown instead of its contents. */
  unavailable?: string | null
}

/** A file or folder in a FileExplorer. `can` says what the person may do with it (all, when unset). */
export interface ExplorerItem {
  id: string
  name: string
  folder: boolean
  size?: number | null
  /** When it was last changed or uploaded (ISO). */
  modifiedAt?: string | null
  mimeType?: string | null
  /** What the explorer shows as its kind: a file type's name, say. */
  kind?: string | null
  icon?: IconRef
  can?: { rename?: boolean; move?: boolean; delete?: boolean }
  /** Anything of the provider's: the explorer only passes it back. */
  data?: unknown
}

/** Where a FileExplorer is: a drive, a folder in it (null for its top), and the folders on the way. */
export interface ExplorerLocation {
  drive: string
  folder: string | null
  path: { id: string; name: string }[]
}

/** Found files a FileExplorer lists instead of a folder's (a search's): their heading, and whether more can be asked for. */
export interface ExplorerResults {
  label: string
  items: ExplorerItem[]
  more?: boolean
}

/** A page of a folder's contents: folders first, then files; `cursor` reads the next page (null for none). */
export interface ExplorerPage {
  items: ExplorerItem[]
  cursor: string | null
}

/**
 * What a FileExplorer works over: the Studio's server, an app's API, or anything else. Only
 * `drives` and `list` are needed; what's missing is left out of the menus and the toolbar.
 */
export interface ExplorerProvider {
  drives(): Promise<ExplorerDrive[]>
  /** A folder's contents (null for the drive's top), a page at a time. */
  list(drive: string, folder: string | null, cursor?: string | null): Promise<ExplorerPage>
  createFolder?(drive: string, parent: string | null, name: string): Promise<ExplorerItem>
  rename?(drive: string, item: ExplorerItem, name: string): Promise<ExplorerItem>
  /** Moves items into a folder of the same drive (null for its top). */
  move?(drive: string, items: ExplorerItem[], folder: string | null): Promise<void>
  remove?(drive: string, items: ExplorerItem[]): Promise<void>
  upload?(drive: string, folder: string | null, file: File, progress: (sent: number) => void, signal: AbortSignal): Promise<ExplorerItem>
  /** Copies a file into a folder of any drive (its own too; null for the top): Copy to…. One file a call, queued like uploads. */
  copy?(drive: string, item: ExplorerItem, toDrive: string, toFolder: string | null, signal: AbortSignal): Promise<ExplorerItem>
  /** Moves a file into a folder of another drive (null for its top): Move to…. Within a drive, Move to… uses `move`. */
  transfer?(drive: string, item: ExplorerItem, toDrive: string, toFolder: string | null, signal: AbortSignal): Promise<ExplorerItem>
  /** Where a file downloads from. */
  href?(drive: string, item: ExplorerItem): string
}

/** A completion a CodeEditor offers as people type. */
export interface CodeCompletion {
  label: string
  kind?: 'keyword' | 'table' | 'field' | 'function' | 'value' | 'snippet'
  /** What's inserted; the label when omitted. */
  insertText?: string
  detail?: string
}

/** A file a FileView or FileViewer shows. */
export interface ViewerFile {
  /** Its own key, when names repeat; the name otherwise. */
  id?: string
  name: string
  /** The content's address: shown by the browser (images, media, PDFs) or read (everything else). */
  src: string
  /** Its media type, when known; the name's extension decides otherwise. */
  type?: string | null
  size?: number | null
  /** Where Download gets it (the content's address by default); false for no Download. */
  download?: string | false
  /** Reads the content, for a source the browser can't just fetch (a header to send, another origin). */
  load?: () => Promise<Blob>
}

// Search (SearchForm, SearchResults): the shapes the Gears server's search and its schema use.

/** A field's type, which decides a criterion's value input. */
export type SearchFieldType = 'Key' | 'Text' | 'Integer' | 'Decimal' | 'Double' | 'Boolean' | 'DateTime' | 'Date' | 'Time' | 'Guid'

/** A comparison a criterion makes. */
export type SearchOperator = 'Equals' | 'NotEquals' | 'Contains' | 'NotContains' | 'StartsWith' | 'EndsWith' | 'GreaterThan' | 'GreaterThanOrEqual'
  | 'LessThan' | 'LessThanOrEqual' | 'Between' | 'In' | 'NotIn' | 'IsEmpty' | 'IsNotEmpty'

/** A value to choose from: what's compared (`key`) and what's shown (`name`). */
export interface SearchChoice { key: string; name?: string | null; value?: string | null }

/** A field a criterion can name. `special` marks the files' tags (one tag per criterion) and metadata (a property's value). */
export interface SearchFormField {
  name: string
  label: string
  type: SearchFieldType
  operators: SearchOperator[]
  choices?: SearchChoice[] | null
  special?: 'tags' | 'metadata' | null
}

/** What a search can do: a search engine ranks, forgives typos, counts facets and marks matches; the database search doesn't. */
export interface SearchCapabilitiesValue { relevance: boolean; fuzzy: boolean; facetCounts: boolean; highlights: boolean; contents: boolean }

/**
 * A model the form can search, or the files (`kind: 'Files'`), which can also be found by `linkable` models' records.
 * `capabilities` says what its search can do now; `facets` the fields a search engine counts the values of.
 */
export interface SearchFormModel {
  name: string
  label: string
  kind: 'Records' | 'Files'
  source?: string | null
  titleField: string
  fields: SearchFormField[]
  linkable?: string[] | null
  capabilities?: SearchCapabilitiesValue | null
  facets?: string[] | null
}

/** One criterion: a field, a comparison and its value (`values` for is one of, is none of and between; `property` names a metadata property). */
export interface SearchCriterion { field: string; operator: SearchOperator; value?: string; values?: string[]; property?: string }

/** Files linked to a record of `model` meeting `criteria`. */
export interface SearchLinkCriteria { model: string; criteria: SearchCriterion[] }

/** The results' order: a field, up or down; none for the best matches first (with a search engine) or the model's own order. */
export interface SearchSortValue { field: string; descending: boolean }

/** What the search form holds: the model, any text, the criteria, for the files the linked records, and the order. */
export interface SearchFormValue { model: string; text: string; criteria: SearchCriterion[]; linked: SearchLinkCriteria[]; sort?: SearchSortValue | null }

/** A typed filter, as the server takes it. */
export interface SearchFilterCondition { kind: 'condition'; field: string; operator: SearchOperator; value?: string | null; values?: string[] | null }
export interface SearchFilterGroup { kind?: 'group'; logic: 'And' | 'Or'; children: (SearchFilterCondition | SearchFilterGroup)[] }

/** A search as the server takes it: the text, and one target (a model or the files) with its criteria. */
export interface SearchRequestValue {
  text: string | null
  targets: { model: string; filter: SearchFilterGroup | null; linked: { model: string; filter: SearchFilterGroup | null }[] | null; sort?: SearchSortValue[] | null }[]
  skip?: number
  take?: number
}

/** A piece of a highlighted passage: text, and whether it's what matched. */
export interface SearchHighlightPart { text: string; match: boolean }

/** A record or file a search found; from a search engine, with how well it matched and the passage that did (`highlight`). */
export interface SearchHitValue { id?: string | null; title?: string | null; values: Record<string, unknown>; score?: number | null; highlight?: SearchHighlightPart[] | null }

/** A facet: a field's values among everything a search matched, and how many have each (a search engine's). */
export interface SearchFacetValue { field: string; values: { value: string; count: number }[] }

/** One target's results: how many match, and this page of them. */
export interface SearchGroupValue {
  model: string
  kind: 'Records' | 'Files'
  source?: string | null
  titleField: string
  total: number
  truncated: boolean
  hits: SearchHitValue[]
  facets?: SearchFacetValue[] | null
}
