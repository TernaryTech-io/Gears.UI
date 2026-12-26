<script setup lang="ts">
// A file explorer over a data provider (ExplorerProvider: the Studio's server, an app's API, or
// anything): the drives and their folders in a Tree, the open folder's contents as a list or as
// cards, the path as Breadcrumbs, and a toolbar, split by a Resizable handle. v-model:location is
// where it is (a drive, a folder, the folders on the way), v-model:selection the chosen items' ids,
// v-model:view the list or the cards. Selection works with the mouse (Ctrl, Shift) and the keyboard
// (arrows, Shift, Ctrl+A); Enter opens a folder (a file emits `open`), F2 renames in place, Delete
// deletes (after asking), Ctrl+X and Ctrl+V move, Backspace goes up. Items drag onto folders (in the
// list or the tree) to move; files dropped from the computer upload, a queue with progress. Copy
// to… and Move to… send files to a folder of any drive (chosen in a dialog of the drives' folders),
// through the same queue. The context menu has the standard actions and `menu`'s own. The `info`
// slot is a side pane for the selection. What the provider can't do is left out. `results` shows
// found files (a search's) in the list instead of the folder's, until it's closed (`closeResults`,
// also when another folder is opened); "Show more" there asks for more (`moreResults`).
import { computed, onMounted, reactive, ref, watch } from 'vue'
import {
  IconAlertCircle, IconCircleCheck, IconCircleX, IconCopy, IconFolderOpen, IconFolderPlus, IconFolderShare, IconLayoutGrid,
  IconLayoutSidebarRightCollapse, IconLayoutSidebarRightExpand, IconList, IconPlugConnectedX, IconSearch, IconTrash, IconUpload, IconX
} from '@tabler/icons-vue'
import { cn } from 'cn'
import { Alert, AlertDescription } from '../ui/alert'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle
} from '../ui/alert-dialog'
import { Button } from '../ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '../ui/dialog'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '../ui/empty'
import { Input } from '../ui/input'
import { Progress } from '../ui/progress'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '../ui/resizable'
import { Spinner } from '../ui/spinner'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table'
import { ToggleGroup, ToggleGroupItem } from '../ui/toggle-group'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip'
import AnyIcon from './internal/AnyIcon.vue'
import Breadcrumbs from './Breadcrumbs.vue'
import ContextMenuArea from './ContextMenuArea.vue'
import Tree from './Tree.vue'
import type { BreadcrumbStep, DropdownItem, ExplorerDrive, ExplorerItem, ExplorerLocation, ExplorerProvider, IconRef, TreeNode, ExplorerResults } from '../../types'

const props = withDefaults(defineProps<{
  provider: ExplorerProvider
  /** More context menu groups for the items chosen (none for the folder's background). */
  menu?: (items: ExplorerItem[], location: ExplorerLocation) => DropdownItem[][]
  /** Remembers the tree's width per browser under this key. */
  storageKey?: string
  /** The explorer's accessible name. */
  label?: string
  /** Found files to list instead of the folder's: their heading (such as "Search results"), and whether there are more. */
  results?: ExplorerResults | null
}>(), { label: 'Files', results: null })

const location = defineModel<ExplorerLocation | null>('location', { default: null })
const selection = defineModel<string[]>('selection', { default: () => [] })
const view = defineModel<'list' | 'grid'>('view', { default: 'list' })
const emit = defineEmits<{ open: [item: ExplorerItem, location: ExplorerLocation]; changed: [location: ExplorerLocation]; closeResults: []; moreResults: [] }>()
defineSlots<{
  info?(scope: { items: ExplorerItem[]; location: ExplorerLocation | null }): unknown
  toolbar?(scope: { items: ExplorerItem[]; location: ExplorerLocation | null }): unknown
}>()

const drives = ref<ExplorerDrive[]>([])
const items = ref<ExplorerItem[]>([])
const cursor = ref<string | null>(null)
const loading = ref(false)
const problem = ref('')
const drive = computed(() => drives.value.find(d => d.id === location.value?.drive) ?? null)
// Nothing's made or uploaded into a list of found files.
const writable = computed(() => !!drive.value && !drive.value.readOnly && !drive.value.unavailable && !props.results)
const chosen = computed(() => items.value.filter(i => selection.value.includes(i.id)))

// ---- The tree: drives, then folders, each node's id "drive|folder" ("drive|" for its top) ----
const tree = ref<InstanceType<typeof Tree>>()
const treeSelected = ref<string | null>(null)
const treeExpanded = ref<string[]>([])
// Each folder node's place, to work out the path when it's chosen in the tree.
const places = new Map<string, { drive: string; folder: string | null; name: string; parent: string | null }>()
const nodeId = (driveId: string, folder: string | null) => `${driveId}|${folder ?? ''}`
const driveIcon = (d: ExplorerDrive): IconRef => d.icon ?? 'server-2'
const treeNodes = computed<TreeNode[]>(() => drives.value.map(d => ({
  id: nodeId(d.id, null), label: d.name, icon: driveIcon(d), leaf: !!d.unavailable, disabled: false
})))

async function loadFolders(node: TreeNode): Promise<TreeNode[]> {
  const place = places.get(node.id) ?? { drive: node.id.split('|')[0]!, folder: null }
  const found: TreeNode[] = []
  let next: string | null = null
  // Folders come first: read pages until a file shows up.
  do {
    const page = await props.provider.list(place.drive, place.folder, next)
    const folders = page.items.filter(i => i.folder)
    for (const f of folders) {
      const id = nodeId(place.drive, f.id)
      places.set(id, { drive: place.drive, folder: f.id, name: f.name, parent: node.id })
      found.push({ id, label: f.name, icon: 'folder', openIcon: 'folder-open' })
    }
    next = folders.length === page.items.length ? page.cursor : null
  } while (next)
  return found
}
function pathTo(id: string): { id: string; name: string }[] {
  const path: { id: string; name: string }[] = []
  for (let at = places.get(id); at && at.folder; at = at.parent ? places.get(at.parent) : undefined)
    path.unshift({ id: at.folder, name: at.name })
  return path
}
function treeChose(node: TreeNode) {
  const [driveId] = node.id.split('|')
  const place = places.get(node.id)
  go({ drive: driveId!, folder: place?.folder ?? null, path: place ? pathTo(node.id) : [] })
}

// ---- Where it is ----
const go = (to: ExplorerLocation) => { location.value = to }
async function load(more = false) {
  const at = location.value
  if (props.results) {
    items.value = props.results.items
    cursor.value = null
    selection.value = selection.value.filter(id => items.value.some(i => i.id === id))
    return
  }
  if (!at || !drive.value || drive.value.unavailable) {
    items.value = []
    cursor.value = null
    return
  }
  loading.value = true
  problem.value = ''
  try {
    const page = await props.provider.list(at.drive, at.folder, more ? cursor.value : null)
    if (location.value !== at) return
    items.value = more ? [...items.value, ...page.items] : page.items
    cursor.value = page.cursor
    if (!more) selection.value = selection.value.filter(id => items.value.some(i => i.id === id))
  } catch (e) {
    problem.value = e instanceof Error ? e.message : 'The folder couldn\'t be read.'
  } finally {
    loading.value = false
  }
}
// Found files in the list, or the folder's again once they're closed.
watch(() => props.results, () => void load())
watch(location, async at => {
  // Opening a folder closes a list of found files.
  if (props.results) emit('closeResults')
  await load()
  if (!at) return
  treeSelected.value = nodeId(at.drive, at.folder)
  const ids = [nodeId(at.drive, null), ...at.path.map(p => nodeId(at.drive, p.id))]
  if (ids.length > 1) await tree.value?.reveal(ids)
}, { deep: true })

onMounted(async () => {
  try {
    drives.value = await props.provider.drives()
  } catch (e) {
    problem.value = e instanceof Error ? e.message : 'The drives couldn\'t be read.'
    return
  }
  if (!location.value || !drives.value.some(d => d.id === location.value!.drive)) {
    const first = drives.value.find(d => !d.unavailable) ?? drives.value[0]
    if (first) go({ drive: first.id, folder: null, path: [] })
  } else await load()
})

const crumbs = computed<BreadcrumbStep[]>(() => {
  if (props.results) return [{ label: props.results.label, icon: 'search' }]
  const at = location.value
  if (!at || !drive.value) return []
  return [
    { label: drive.value.name, icon: driveIcon(drive.value), onSelect: () => go({ drive: at.drive, folder: null, path: [] }) },
    ...at.path.map((p, i) => ({ label: p.name, onSelect: () => go({ drive: at.drive, folder: p.id, path: at.path.slice(0, i + 1) }) }))
  ]
})
function openItem(item: ExplorerItem) {
  const at = location.value
  if (!at) return
  if (item.folder) go({ drive: at.drive, folder: item.id, path: [...at.path, { id: item.id, name: item.name }] })
  else emit('open', item, at)
}
function up() {
  const at = location.value
  if (!at || !at.path.length) return
  const path = at.path.slice(0, -1)
  go({ drive: at.drive, folder: path.at(-1)?.id ?? null, path })
}
/** After a change: the list, and the tree's node for this folder. */
async function changed() {
  await load()
  const at = location.value
  if (!at) return
  await tree.value?.reload(nodeId(at.drive, at.folder))
  emit('changed', at)
}
async function attempt(what: string, work: () => Promise<unknown>) {
  problem.value = ''
  try {
    await work()
  } catch (e) {
    problem.value = e instanceof Error ? e.message : `${what} didn't work.`
  }
}

// ---- Selection ----
const focus = ref<string | null>(null)
let anchor: string | null = null
const itemsBox = ref<HTMLElement>()
function click(event: MouseEvent, item: ExplorerItem) {
  const ids = items.value.map(i => i.id)
  if (event.shiftKey && anchor) {
    const [a, b] = [ids.indexOf(anchor), ids.indexOf(item.id)].sort((x, y) => x - y)
    selection.value = ids.slice(a, b + 1)
  } else if (event.ctrlKey || event.metaKey) {
    selection.value = selection.value.includes(item.id) ? selection.value.filter(id => id !== item.id) : [...selection.value, item.id]
    anchor = item.id
  } else {
    selection.value = [item.id]
    anchor = item.id
  }
  focus.value = item.id
  itemsBox.value?.focus({ preventScroll: true })
}
function key(event: KeyboardEvent) {
  if (renaming.value || creating.value) return
  const list = items.value
  const at = list.findIndex(i => i.id === focus.value)
  const step = (by: number) => {
    const next = list[Math.max(0, Math.min(list.length - 1, at + by))]
    if (!next) return
    focus.value = next.id
    if (event.shiftKey && anchor) {
      const ids = list.map(i => i.id)
      const [a, b] = [ids.indexOf(anchor), ids.indexOf(next.id)].sort((x, y) => x - y)
      selection.value = ids.slice(a, b + 1)
    } else {
      selection.value = [next.id]
      anchor = next.id
    }
    document.getElementById(rowId(next.id))?.scrollIntoView({ block: 'nearest' })
  }
  const ctrl = event.ctrlKey || event.metaKey
  if (event.key === 'ArrowDown' || (view.value === 'grid' && event.key === 'ArrowRight')) step(1)
  else if (event.key === 'ArrowUp' || (view.value === 'grid' && event.key === 'ArrowLeft')) step(-1)
  else if (event.key === 'Home') step(-list.length)
  else if (event.key === 'End') step(list.length)
  else if (ctrl && event.key.toLowerCase() === 'a') selection.value = list.map(i => i.id)
  else if (event.key === 'Enter' && chosen.value.length === 1) openItem(chosen.value[0]!)
  else if (event.key === 'Backspace') up()
  else if (event.key === 'F2' && chosen.value.length === 1 && canRename(chosen.value[0]!)) startRename(chosen.value[0]!)
  else if (event.key === 'Delete' && chosen.value.length && canDelete(chosen.value)) askDelete(chosen.value)
  else if (ctrl && event.key.toLowerCase() === 'x' && chosen.value.length && canMove(chosen.value)) cut(chosen.value)
  else if (ctrl && event.key.toLowerCase() === 'v' && clipboard.value) void paste(location.value!.folder)
  else if (event.key === 'Escape') selection.value = []
  else return
  event.preventDefault()
}
const uid = Math.random().toString(36).slice(2, 8)
const rowId = (id: string) => `explorer-${uid}-${id}`

// ---- Actions ----
const canRename = (item: ExplorerItem) => !!props.provider.rename && writable.value && item.can?.rename !== false
const canMove = (list: ExplorerItem[]) => !!props.provider.move && writable.value && list.every(i => i.can?.move !== false)
const canDelete = (list: ExplorerItem[]) => !!props.provider.remove && writable.value && list.every(i => i.can?.delete !== false)

const renaming = ref<string | null>(null)
const newName = ref('')
function startRename(item: ExplorerItem) {
  renaming.value = item.id
  newName.value = item.name
}
async function finishRename(item: ExplorerItem) {
  if (renaming.value !== item.id) return
  const name = newName.value.trim()
  renaming.value = null
  itemsBox.value?.focus({ preventScroll: true })
  if (!name || name === item.name || !location.value) return
  await attempt('Renaming', async () => {
    await props.provider.rename!(location.value!.drive, item, name)
    await changed()
  })
}

const clipboard = ref<{ drive: string; items: ExplorerItem[] } | null>(null)
const cut = (list: ExplorerItem[]) => { clipboard.value = { drive: location.value!.drive, items: [...list] } }
async function paste(folder: string | null) {
  const held = clipboard.value
  const at = location.value
  if (!held || !at) return
  if (held.drive !== at.drive) {
    problem.value = 'Items move within their drive here.'
    return
  }
  clipboard.value = null
  await moveTo(held.items, folder)
}
async function moveTo(list: ExplorerItem[], folder: string | null) {
  const at = location.value
  if (!at || !list.length) return
  // A folder can't go into itself.
  const moving = list.filter(i => i.id !== folder)
  if (!moving.length) return
  await attempt('Moving', async () => {
    await props.provider.move!(at.drive, moving, folder)
    await changed()
    await tree.value?.reload(nodeId(at.drive, folder))
  })
}

// The list stays after the dialog closes: its Delete button closes it before the click arrives.
const deleting = ref<ExplorerItem[]>([])
const deleteOpen = ref(false)
function askDelete(list: ExplorerItem[]) {
  deleting.value = [...list]
  deleteOpen.value = true
}
async function confirmDelete() {
  const list = deleting.value
  deleteOpen.value = false
  if (!list.length || !location.value) return
  await attempt('Deleting', async () => {
    await props.provider.remove!(location.value!.drive, list)
    selection.value = []
    await changed()
  })
}

const creating = ref(false)
const folderName = ref('')
async function createFolder() {
  const name = folderName.value.trim()
  creating.value = false
  folderName.value = ''
  if (!name || !location.value) return
  await attempt('Making the folder', async () => {
    await props.provider.createFolder!(location.value!.drive, location.value!.folder, name)
    await changed()
  })
}

// ---- The queue: uploads, copies and moves to other drives, one at a time, each cancelable ----
interface Job {
  id: number; kind: 'upload' | 'copy' | 'move'; name: string; size: number; sent: number; state: 'waiting' | 'sending' | 'done' | 'failed' | 'canceled'; error?: string
  abort: AbortController
  /** Where it goes. */
  drive: string; folder: string | null
  /** An upload's file. */
  file?: File
  /** A copy's or move's item, from where it is, and where it goes as people read it. */
  item?: ExplorerItem; from?: { drive: string; folder: string | null }; to?: string
}
const jobs = reactive<Job[]>([])
let jobIds = 0
let running = false
const picker = ref<HTMLInputElement>()
function queue(files: File[]) {
  const at = location.value
  if (!at || !props.provider.upload || !writable.value) return
  for (const file of files)
    jobs.push({ id: ++jobIds, kind: 'upload', name: file.name, size: file.size, sent: 0, state: 'waiting', abort: new AbortController(), drive: at.drive, folder: at.folder, file })
  void run()
}
async function run() {
  if (running) return
  running = true
  try {
    for (let next = jobs.find(u => u.state === 'waiting'); next; next = jobs.find(u => u.state === 'waiting')) {
      const job = next
      job.state = 'sending'
      try {
        if (job.kind === 'upload')
          await props.provider.upload!(job.drive, job.folder, job.file!, sent => { job.sent = sent }, job.abort.signal)
        else
          await (job.kind === 'copy' ? props.provider.copy! : props.provider.transfer!)(job.from!.drive, job.item!, job.drive, job.folder, job.abort.signal)
        job.state = 'done'
        job.sent = job.size
        const here = location.value
        const at = (place?: { drive: string; folder: string | null }) => !!place && here?.drive === place.drive && here.folder === place.folder
        if (at(job) || at(job.from)) await load()
      } catch (e) {
        if (job.abort.signal.aborted) job.state = 'canceled'
        else {
          job.state = 'failed'
          job.error = e instanceof Error ? e.message : job.kind === 'upload' ? 'It couldn\'t be uploaded.' : `It couldn't be ${job.kind === 'copy' ? 'copied' : 'moved'}.`
        }
      }
    }
  } finally {
    running = false
  }
}
function cancel(job: Job) {
  if (job.state === 'waiting') job.state = 'canceled'
  else if (job.state === 'sending') job.abort.abort()
}
function clearJobs() {
  for (let i = jobs.length - 1; i >= 0; i--)
    if (jobs[i]!.state !== 'waiting' && jobs[i]!.state !== 'sending') jobs.splice(i, 1)
}
function picked(event: Event) {
  const input = event.target as HTMLInputElement
  queue([...(input.files ?? [])])
  input.value = ''
}

// ---- Copy to… and Move to…: a folder of any drive, chosen in a dialog ----
const sending = ref<{ mode: 'copy' | 'move'; items: ExplorerItem[]; from: ExplorerLocation } | null>(null)
const sendOpen = computed({ get: () => !!sending.value, set: open => { if (!open) sending.value = null } })
const sendSelected = ref<string | null>(null)
const sendExpanded = ref<string[]>([])
// The drives a copy or move can go to: read-only and unavailable ones can't take files.
const sendNodes = computed<TreeNode[]>(() => drives.value.map(d => ({
  id: nodeId(d.id, null), label: d.name, icon: driveIcon(d), leaf: !!d.unavailable, disabled: d.readOnly || !!d.unavailable
})))
const canCopy = (list: ExplorerItem[]) => !!props.provider.copy && list.length > 0 && list.every(i => !i.folder)
const canSend = (list: ExplorerItem[]) => (!!props.provider.transfer || !!props.provider.move) && list.length > 0 && list.every(i => i.can?.move !== false)
function sendTo(mode: 'copy' | 'move', list: ExplorerItem[]) {
  const at = location.value
  if (!at) return
  sendSelected.value = nodeId(at.drive, at.folder)
  sendExpanded.value = [nodeId(at.drive, null), ...at.path.map(p => nodeId(at.drive, p.id))]
  sending.value = { mode, items: [...list], from: at }
}
const sendTarget = computed(() => {
  const id = sendSelected.value
  if (!id) return null
  const driveId = id.split('|')[0]!
  const target = drives.value.find(d => d.id === driveId)
  const place = places.get(id)
  return target ? { drive: driveId, folder: place?.folder ?? null, label: [target.name, ...(place ? pathTo(id).map(p => p.name) : [])].join(' / '), writable: !target.readOnly && !target.unavailable } : null
})
// Why the chosen folder won't do; null when it will.
const sendProblem = computed(() => {
  const job = sending.value
  const target = sendTarget.value
  if (!job || !target) return 'Choose a folder.'
  if (!target.writable) return 'That drive is read-only here.'
  if (job.mode === 'move' && target.drive === job.from.drive && target.folder === job.from.folder) return 'They\'re in this folder already.'
  if (job.mode === 'move' && target.drive !== job.from.drive) {
    if (!props.provider.transfer) return 'Items move within their drive here.'
    if (job.items.some(i => i.folder)) return 'Folders move within their drive; their files can go to another one.'
  }
  if (job.mode === 'move' && target.drive === job.from.drive && job.items.some(i => i.id === target.folder)) return 'A folder can\'t go inside itself.'
  return null
})
async function confirmSend() {
  const job = sending.value
  const target = sendTarget.value
  if (!job || !target || sendProblem.value) return
  sending.value = null
  // Within a drive, a move is the drive's own (folders too); otherwise each file is queued.
  if (job.mode === 'move' && target.drive === job.from.drive) {
    await moveTo(job.items, target.folder)
    return
  }
  for (const item of job.items)
    jobs.push({
      id: ++jobIds, kind: job.mode, name: item.name, size: item.size ?? 0, sent: 0, state: 'waiting', abort: new AbortController(),
      drive: target.drive, folder: target.folder, item, from: { drive: job.from.drive, folder: job.from.folder }, to: target.label
    })
  void run()
}

// ---- Dragging: items onto folders (list or tree) to move; files from the computer to upload ----
const dragType = 'application/x-gears-explorer'
const over = ref<string | null>(null)
let dragged: ExplorerItem[] = []
function dragStart(event: DragEvent, item: ExplorerItem) {
  // The model updates only once the parent has it, so the items are worked out here, not read back.
  dragged = selection.value.includes(item.id) ? [...chosen.value] : [item]
  if (!selection.value.includes(item.id)) selection.value = [item.id]
  if (!canMove(dragged)) {
    event.preventDefault()
    return
  }
  event.dataTransfer?.setData(dragType, uid)
  if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move'
}
const carriesItems = (event: DragEvent) => event.dataTransfer?.types.includes(dragType) ?? false
const carriesFiles = (event: DragEvent) => event.dataTransfer?.types.includes('Files') ?? false
function rowDragOver(event: DragEvent, item: ExplorerItem) {
  if (item.folder && carriesItems(event) && !dragged.some(d => d.id === item.id)) {
    event.preventDefault()
    over.value = item.id
  }
}
async function rowDrop(event: DragEvent, item: ExplorerItem) {
  over.value = null
  if (!item.folder || !carriesItems(event)) return
  event.preventDefault()
  event.stopPropagation()
  await moveTo(dragged, item.id)
}
const areaOver = ref(false)
function areaDragOver(event: DragEvent) {
  if (carriesFiles(event) && writable.value && props.provider.upload) {
    event.preventDefault()
    areaOver.value = true
  }
}
function areaDrop(event: DragEvent) {
  areaOver.value = false
  if (!carriesFiles(event)) return
  event.preventDefault()
  queue([...(event.dataTransfer?.files ?? [])])
}
const treeDroppable = (node: TreeNode, event: DragEvent) =>
  carriesItems(event) && node.id.startsWith(`${location.value?.drive}|`) && !dragged.some(d => nodeId(location.value!.drive, d.id) === node.id)
const treeDrop = async ({ node }: { node: TreeNode; event: DragEvent }) => { await moveTo(dragged, places.get(node.id)?.folder ?? null) }

// ---- The context menu ----
function reasonFor(item: ExplorerItem, what: 'rename' | 'move' | 'delete') {
  if (drive.value?.readOnly) return 'The drive is read-only'
  return item.can?.[what] === false ? 'You may not' : undefined
}
function menuFor(event: MouseEvent): DropdownItem[][] {
  const row = (event.target as HTMLElement).closest<HTMLElement>('[data-item]')
  const at = location.value
  if (!at || drive.value?.unavailable) return []
  if (row) {
    const item = items.value.find(i => i.id === row.dataset.item)
    // A row outside the selection becomes it; the model updates only once the parent has it, so the list is worked out here.
    const list = !item ? chosen.value : selection.value.includes(item.id) ? chosen.value : [item]
    if (item && !selection.value.includes(item.id)) selection.value = [item.id]
    const one = list.length === 1 ? list[0]! : null
    const groups: DropdownItem[][] = [[
      ...(one ? [{ label: 'Open', icon: one.folder ? 'folder-open' : 'external-link', kbd: ['Enter'], onSelect: () => openItem(one) }] : []),
      ...(one && !one.folder && props.provider.href ? [{ label: 'Download', icon: 'download', onSelect: () => download(one) }] : [])
    ], [
      ...(props.provider.rename && one ? [{ label: 'Rename', icon: 'pencil', kbd: ['F2'], disabled: !canRename(one), reason: reasonFor(one, 'rename'), onSelect: () => startRename(one) }] : []),
      ...(props.provider.move ? [{ label: 'Cut', icon: 'scissors', kbd: ['Ctrl', 'X'], disabled: !canMove(list), reason: list.length === 1 ? reasonFor(list[0]!, 'move') : undefined, onSelect: () => cut(list) }] : []),
      ...(clipboard.value && one?.folder ? [{ label: 'Paste into', icon: 'clipboard', onSelect: () => void paste(one.id) }] : [])
    ], [
      ...(props.provider.copy ? [{ label: 'Copy to…', icon: 'copy', disabled: !canCopy(list), reason: list.some(i => i.folder) ? 'Folders can\'t be copied yet' : undefined,
        onSelect: () => sendTo('copy', list) }] : []),
      ...(props.provider.transfer || props.provider.move ? [{ label: 'Move to…', icon: 'folder-share', disabled: !canSend(list),
        reason: list.length === 1 ? reasonFor(list[0]!, 'move') : undefined, onSelect: () => sendTo('move', list) }] : [])
    ], ...(props.menu?.(list, at) ?? []), [
      ...(props.provider.remove ? [{ label: 'Delete', icon: 'trash', color: 'error' as const, kbd: ['Del'], disabled: !canDelete(list), reason: list.length === 1 ? reasonFor(list[0]!, 'delete') : undefined, onSelect: () => askDelete(list) }] : [])
    ]]
    return groups.filter(g => g.length)
  }
  // The folder's background.
  selection.value = []
  return [[
    ...(props.provider.createFolder ? [{ label: 'New folder', icon: 'folder-plus', disabled: !writable.value, onSelect: () => { creating.value = true } }] : []),
    ...(props.provider.upload ? [{ label: 'Upload files…', icon: 'upload', disabled: !writable.value, onSelect: () => picker.value?.click() }] : []),
    ...(clipboard.value ? [{ label: 'Paste', icon: 'clipboard', kbd: ['Ctrl', 'V'], onSelect: () => void paste(at.folder) }] : [])
  ], [{ label: 'Refresh', icon: 'refresh', onSelect: () => void load() }]].filter(g => g.length)
}
function download(item: ExplorerItem) {
  const href = props.provider.href?.(location.value!.drive, item)
  if (!href) return
  const a = document.createElement('a')
  a.href = href
  a.download = item.name
  a.click()
}

// ---- Showing things ----
function sizeOf(bytes?: number | null) {
  if (bytes == null) return ''
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) { value /= 1024; unit++ }
  return `${value.toFixed(value < 10 && unit > 0 ? 1 : 0)} ${units[unit]}`
}
const dateOf = (value?: string | null) => value ? new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : ''
function iconOf(item: ExplorerItem): IconRef {
  if (item.icon) return item.icon
  if (item.folder) return 'folder'
  const type = item.mimeType ?? ''
  if (type.startsWith('image/')) return 'photo'
  if (type === 'application/pdf') return 'file-type-pdf'
  if (type.startsWith('video/')) return 'movie'
  if (type.startsWith('audio/')) return 'music'
  if (type.includes('zip')) return 'file-zip'
  if (type.includes('sheet') || type.includes('csv')) return 'file-spreadsheet'
  if (type.startsWith('text/')) return 'file-text'
  return 'file'
}
const isCut = (item: ExplorerItem) => !!clipboard.value?.items.some(c => c.id === item.id)
const infoShown = ref(true)
const jobIcon = (u: Job) => u.state === 'done' ? IconCircleCheck : u.state === 'failed' ? IconAlertCircle : u.state === 'canceled' ? IconCircleX
  : u.kind === 'copy' ? IconCopy : u.kind === 'move' ? IconFolderShare : IconUpload
const setView = (v: unknown) => { if (v === 'list' || v === 'grid') view.value = v }
</script>

<template>
  <div data-slot="file-explorer" role="region" :aria-label="label" class="flex h-full min-h-96 flex-col overflow-hidden rounded-xl border bg-background">
    <ResizablePanelGroup direction="horizontal" :auto-save-id="storageKey ? `${storageKey}:tree` : undefined" class="min-h-0 flex-1">
      <ResizablePanel :default-size="24" :min-size="12" class="min-w-0">
        <div class="h-full overflow-auto p-1.5">
          <Tree ref="tree" v-model:selected="treeSelected" v-model:expanded="treeExpanded" :nodes="treeNodes" :load="loadFolders"
            :droppable="treeDroppable" size="sm" :label="`${label}: folders`" @select="treeChose" @drop="treeDrop" />
        </div>
      </ResizablePanel>
      <ResizableHandle />
      <ResizablePanel :default-size="76" :min-size="40" class="flex min-w-0 flex-col">
        <div class="flex min-w-0 items-center gap-1 border-b px-2 py-1.5">
          <Breadcrumbs :items="crumbs" :max="5" class="min-w-0 flex-1 px-1" />
          <Button v-if="results" variant="ghost" size="sm" @click="emit('closeResults')"><IconX />Close results</Button>
          <slot name="toolbar" :items="chosen" :location="location" />
          <Tooltip v-if="provider.createFolder">
            <TooltipTrigger as-child>
              <Button variant="ghost" size="icon-sm" :disabled="!writable" aria-label="New folder" @click="creating = true"><IconFolderPlus /></Button>
            </TooltipTrigger>
            <TooltipContent>New folder</TooltipContent>
          </Tooltip>
          <Button v-if="provider.upload" variant="ghost" size="sm" :disabled="!writable" @click="picker?.click()"><IconUpload />Upload</Button>
          <input ref="picker" type="file" multiple class="hidden" @change="picked">
          <ToggleGroup :model-value="view" type="single" size="sm" aria-label="View" @update:model-value="setView">
            <ToggleGroupItem value="list" aria-label="List"><IconList /></ToggleGroupItem>
            <ToggleGroupItem value="grid" aria-label="Cards"><IconLayoutGrid /></ToggleGroupItem>
          </ToggleGroup>
          <Button v-if="$slots.info" variant="ghost" size="icon-sm" :aria-label="infoShown ? 'Hide details' : 'Show details'" @click="infoShown = !infoShown">
            <IconLayoutSidebarRightCollapse v-if="infoShown" /><IconLayoutSidebarRightExpand v-else />
          </Button>
        </div>
        <Alert v-if="problem" variant="destructive" class="m-2 mb-0 flex items-center gap-2 py-2">
          <IconAlertCircle />
          <AlertDescription class="flex-1">{{ problem }}</AlertDescription>
          <Button variant="ghost" size="icon-xs" aria-label="Dismiss" @click="problem = ''"><IconX /></Button>
        </Alert>
        <div class="flex min-h-0 flex-1">
          <div ref="itemsBox" data-slot="file-explorer-items" tabindex="0" :aria-label="`${label}: contents`"
            :class="cn('min-w-0 flex-1 overflow-auto outline-none focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:ring-inset',
              areaOver && 'bg-primary/5 ring-2 ring-primary ring-inset')"
            @keydown="key" @dragover="areaDragOver" @dragleave="areaOver = false" @drop="areaDrop">
            <ContextMenuArea :items="menuFor" class="min-h-full">
              <Empty v-if="drive?.unavailable" class="py-10">
                <EmptyHeader>
                  <EmptyMedia variant="icon"><IconPlugConnectedX /></EmptyMedia>
                  <EmptyTitle>{{ drive.name }} can't be opened here</EmptyTitle>
                  <EmptyDescription>{{ drive.unavailable }}</EmptyDescription>
                </EmptyHeader>
              </Empty>
              <div v-else-if="loading && !items.length" class="flex justify-center p-10"><Spinner /></div>
              <Empty v-else-if="results && !items.length" class="py-10">
                <EmptyHeader>
                  <EmptyMedia variant="icon"><IconSearch /></EmptyMedia>
                  <EmptyTitle>Nothing found</EmptyTitle>
                  <EmptyDescription>Try other words, or fewer criteria.</EmptyDescription>
                </EmptyHeader>
              </Empty>
              <Empty v-else-if="!items.length && !creating" class="py-10">
                <EmptyHeader>
                  <EmptyMedia variant="icon"><IconFolderOpen /></EmptyMedia>
                  <EmptyTitle>This folder is empty</EmptyTitle>
                  <EmptyDescription v-if="writable && provider.upload">Drop files here, or use Upload.</EmptyDescription>
                </EmptyHeader>
              </Empty>
              <template v-else>
                <div v-if="creating" class="flex items-center gap-2 px-3 py-1.5">
                  <IconFolderPlus class="size-4 text-primary" />
                  <Input v-model="folderName" class="h-8 max-w-xs" placeholder="New folder's name" aria-label="New folder's name" autofocus
                    @keydown.enter.stop="createFolder" @keydown.esc.stop="creating = false; folderName = ''" @blur="folderName.trim() ? createFolder() : (creating = false)" />
                </div>
                <Table v-if="view === 'list'" class="select-none">
                  <TableHeader class="sticky top-0 z-10 bg-background shadow-[0_1px_0_var(--border)]">
                    <TableRow class="hover:bg-transparent">
                      <TableHead class="pl-3">Name</TableHead>
                      <TableHead class="hidden md:table-cell">Kind</TableHead>
                      <TableHead class="text-right">Size</TableHead>
                      <TableHead class="hidden pr-3 lg:table-cell">Changed</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow v-for="item in items" :id="rowId(item.id)" :key="item.id" :data-item="item.id" :draggable="canMove([item]) || undefined"
                      :data-state="selection.includes(item.id) ? 'selected' : undefined" :aria-selected="selection.includes(item.id)"
                      :class="cn('cursor-default data-[state=selected]:bg-primary/10', focus === item.id && 'shadow-[inset_2px_0_0_var(--primary)]',
                        over === item.id && 'bg-primary/10 shadow-[inset_0_0_0_1px_var(--primary)]', isCut(item) && 'opacity-50')"
                      @click="click($event, item)" @dblclick="openItem(item)"
                      @dragstart="dragStart($event, item)" @dragover="rowDragOver($event, item)" @dragleave="over = null" @drop="rowDrop($event, item)">
                      <TableCell class="max-w-[32rem] py-1.5 pl-3">
                        <div class="flex min-w-0 items-center gap-2">
                          <AnyIcon :icon="iconOf(item)" :class="cn('size-4 shrink-0', item.folder ? 'text-primary' : 'text-muted-foreground')" />
                          <Input v-if="renaming === item.id" v-model="newName" class="h-7" :aria-label="`New name for ${item.name}`" autofocus
                            @click.stop @keydown.enter.stop="finishRename(item)" @keydown.esc.stop="renaming = null" @blur="finishRename(item)" />
                          <span v-else data-slot="file-explorer-name" class="truncate">{{ item.name }}</span>
                        </div>
                      </TableCell>
                      <TableCell class="hidden py-1.5 text-muted-foreground md:table-cell">{{ item.folder ? 'Folder' : item.kind ?? '' }}</TableCell>
                      <TableCell class="py-1.5 text-right whitespace-nowrap text-muted-foreground tabular-nums">{{ item.folder ? '' : sizeOf(item.size) }}</TableCell>
                      <TableCell class="hidden py-1.5 pr-3 whitespace-nowrap text-muted-foreground lg:table-cell">{{ dateOf(item.modifiedAt) }}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
                <div v-else class="grid select-none grid-cols-[repeat(auto-fill,minmax(8.5rem,1fr))] gap-2 p-2">
                  <div v-for="item in items" :id="rowId(item.id)" :key="item.id" :data-item="item.id" :draggable="canMove([item]) || undefined"
                    :aria-selected="selection.includes(item.id)"
                    :class="cn('flex min-w-0 cursor-default flex-col items-center gap-1 rounded-xl border border-transparent px-2 py-3 text-center hover:bg-muted',
                      selection.includes(item.id) && 'border-primary/50 bg-primary/10 hover:bg-primary/10', focus === item.id && 'ring-2 ring-ring/40',
                      over === item.id && 'border-primary', isCut(item) && 'opacity-50')"
                    @click="click($event, item)" @dblclick="openItem(item)"
                    @dragstart="dragStart($event, item)" @dragover="rowDragOver($event, item)" @dragleave="over = null" @drop="rowDrop($event, item)">
                    <AnyIcon :icon="iconOf(item)" :class="cn('size-8', item.folder ? 'text-primary' : 'text-muted-foreground')" />
                    <Input v-if="renaming === item.id" v-model="newName" class="h-7 text-center" :aria-label="`New name for ${item.name}`" autofocus
                      @click.stop @keydown.enter.stop="finishRename(item)" @keydown.esc.stop="renaming = null" @blur="finishRename(item)" />
                    <span v-else data-slot="file-explorer-name" class="max-w-full truncate text-[0.8125rem]">{{ item.name }}</span>
                    <span class="text-xs text-muted-foreground">{{ item.folder ? 'Folder' : sizeOf(item.size) }}</span>
                  </div>
                </div>
                <div v-if="cursor" class="p-2 text-center">
                  <Button variant="ghost" size="sm" :disabled="loading" @click="load(true)"><Spinner v-if="loading" />Show more</Button>
                </div>
                <div v-else-if="results?.more" class="p-2 text-center">
                  <Button variant="ghost" size="sm" @click="emit('moreResults')">Show more</Button>
                </div>
              </template>
            </ContextMenuArea>
          </div>
          <aside v-if="$slots.info && infoShown" data-slot="file-explorer-info" class="w-[24rem] flex-none overflow-auto border-l" :aria-label="`${label}: details`">
            <slot name="info" :items="chosen" :location="location" />
          </aside>
        </div>
        <div v-if="jobs.length" data-slot="file-explorer-jobs" role="region" class="max-h-44 overflow-auto border-t px-3 py-2" aria-label="Uploads">
          <div class="mb-1 flex items-center gap-2">
            <span class="flex-1 text-sm font-medium">{{ jobs.every(u => u.kind === 'upload') ? 'Uploads' : 'Uploads, copies and moves' }}</span>
            <Button variant="ghost" size="xs" @click="clearJobs">Clear finished</Button>
          </div>
          <div v-for="u in jobs" :key="u.id" class="flex items-center gap-2 py-0.5 text-sm">
            <component :is="jobIcon(u)" :class="cn('size-4 shrink-0', u.state === 'done' ? 'text-success' : u.state === 'failed' ? 'text-destructive' : 'text-muted-foreground')" />
            <span class="max-w-64 min-w-24 truncate">{{ u.name }}</span>
            <template v-if="u.kind === 'upload'">
              <Progress v-if="u.state === 'sending' || u.state === 'waiting'" :model-value="u.state === 'waiting' || !u.size ? 0 : Math.round((u.sent / u.size) * 100)"
                class="h-1.5 flex-1" :aria-label="`${u.name} sent`" />
              <span v-else class="flex-1 truncate text-muted-foreground">{{ u.state === 'failed' ? u.error : u.state === 'canceled' ? 'Canceled' : sizeOf(u.size) }}</span>
            </template>
            <span v-else class="flex flex-1 items-center gap-1 truncate text-muted-foreground">
              <Spinner v-if="u.state === 'sending'" class="size-3.5" />{{ u.state === 'failed' ? u.error : u.state === 'canceled' ? 'Canceled'
                : `${u.state === 'done' ? (u.kind === 'copy' ? 'Copied' : 'Moved') : u.state === 'waiting' ? 'Waiting' : (u.kind === 'copy' ? 'Copying' : 'Moving')} to ${u.to}` }}
            </span>
            <Button v-if="u.state === 'waiting' || u.state === 'sending'" variant="ghost" size="icon-xs" :aria-label="`Cancel ${u.name}`" @click="cancel(u)"><IconX /></Button>
          </div>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>

    <Dialog v-model:open="sendOpen">
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{{ sending?.mode === 'copy' ? 'Copy to…' : 'Move to…' }}</DialogTitle>
          <DialogDescription>
            {{ sending?.items.length === 1 ? sending.items[0]!.name : `${sending?.items.length} items` }}: choose the folder {{ sending?.mode === 'copy' ? 'for the copy' : 'to move to' }}.
          </DialogDescription>
        </DialogHeader>
        <div class="h-72 overflow-auto rounded-lg border p-1.5">
          <Tree v-model:selected="sendSelected" v-model:expanded="sendExpanded" :nodes="sendNodes" :load="loadFolders" size="sm" :label="`${label}: where to`" />
        </div>
        <p v-if="sendTarget" class="flex items-center gap-1.5 text-sm"><AnyIcon icon="folder" class="size-4 text-muted-foreground" />{{ sendTarget.label }}</p>
        <p v-if="sendProblem && sendTarget" class="text-sm text-destructive">{{ sendProblem }}</p>
        <DialogFooter>
          <Button variant="outline" @click="sending = null">Cancel</Button>
          <Button :disabled="!!sendProblem" @click="confirmSend">
            <IconCopy v-if="sending?.mode === 'copy'" /><IconFolderShare v-else />{{ sending?.mode === 'copy' ? 'Copy here' : 'Move here' }}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    <AlertDialog v-model:open="deleteOpen">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete?</AlertDialogTitle>
          <AlertDialogDescription>
            {{ deleting.length === 1 ? `Delete ${deleting[0]!.name}?` : `Delete these ${deleting.length} items?` }} This can't be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" @click="confirmDelete"><IconTrash />Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>
