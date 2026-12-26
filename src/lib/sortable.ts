// Loads SortableJS the first time a Sortable or SortableTree is shown.
import type SortableType from 'sortablejs'

let loading: Promise<typeof SortableType> | undefined
export const loadSortable = () => loading ??= import('sortablejs').then(m => m.default)
