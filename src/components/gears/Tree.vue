<script setup lang="ts">
// A tree that opens and closes, such as folders, on Reka UI's Tree: v-model:selected is the chosen
// node's id, and v-model:expanded the open ones'. A node's children are its `children`, or, the
// first time it opens, what `load` gives (a node with neither is openable until loaded; `leaf` says
// it has none). Clicking a row chooses it; its chevron, Right and Left open and close it. Up and
// Down move, Home and End, Enter or Space chooses, typing jumps to a node it starts. Nodes can take
// drops (`droppable` says which, for a dragover) and be dragged (`draggable`), for moving things into
// folders. The `label` slot draws a row's text, `actions` its trailing buttons. `reload(id)` reads a
// node's children again; `reveal(ids)` opens a path and marks its last node chosen (without
// `select`, which is for a person's choice).
import { computed, reactive, ref, watch } from 'vue'
import { TreeItem, TreeRoot, type TreeItemSelectEvent, type TreeItemToggleEvent } from 'reka-ui'
import { cn } from 'cn'
import { IconChevronRight } from '@tabler/icons-vue'
import { Spinner } from '../ui/spinner'
import AnyIcon from './internal/AnyIcon.vue'
import type { TreeNode } from '../../types'

const props = withDefaults(defineProps<{
  nodes: TreeNode[]
  load?: (node: TreeNode) => Promise<TreeNode[]>
  /** Whether a drag over a node may drop there. */
  droppable?: (node: TreeNode, event: DragEvent) => boolean
  /** Whether a node can be dragged. */
  draggable?: (node: TreeNode) => boolean
  size?: 'sm' | 'md'
  /** The tree's accessible name. */
  label?: string
}>(), { size: 'md', label: 'Tree' })

const selected = defineModel<string | null>('selected', { default: null })
const expanded = defineModel<string[]>('expanded', { default: () => [] })
const emit = defineEmits<{
  select: [node: TreeNode]
  open: [node: TreeNode]
  drop: [drop: { node: TreeNode; event: DragEvent }]
  dragstart: [drag: { node: TreeNode; event: DragEvent }]
}>()
defineSlots<{
  label?(scope: { node: TreeNode; depth: number }): unknown
  actions?(scope: { node: TreeNode; depth: number }): unknown
}>()

// Children loaded (by id), loading, or failed.
const loaded = reactive(new Map<string, TreeNode[]>())
const loading = reactive(new Set<string>())
const failed = reactive(new Map<string, string>())
const over = ref<string | null>(null)

// Reka asks for a node's children: none for a leaf or one given none; [] for one still to load,
// which keeps it openable (and one loaded empty stays openable, showing "Empty").
function childrenOf(node: TreeNode): TreeNode[] | undefined {
  if (node.leaf === true) return undefined
  if (node.children) return node.children.length ? node.children : undefined
  return loaded.get(node.id) ?? []
}

// Every node known, by id: given, or loaded.
const known = computed(() => {
  const map = new Map<string, TreeNode>()
  const walk = (nodes: TreeNode[]) => {
    for (const node of nodes) {
      map.set(node.id, node)
      const children = node.children ?? loaded.get(node.id)
      if (children) walk(children)
    }
  }
  walk(props.nodes)
  return map
})
const isOpen = (node: TreeNode) => expanded.value.includes(node.id)
const selectedNode = computed(() => selected.value ? known.value.get(selected.value) : undefined)

async function fetch(node: TreeNode, again = false) {
  if (!props.load || node.children || node.leaf || (!again && loaded.has(node.id)) || loading.has(node.id)) return
  loading.add(node.id)
  failed.delete(node.id)
  try {
    loaded.set(node.id, await props.load(node))
  } catch (e) {
    failed.set(node.id, e instanceof Error ? e.message : 'It couldn\'t be read.')
  } finally {
    loading.delete(node.id)
  }
}

// A node that opens (by a person, by v-model:expanded or by reveal) loads its children.
watch(expanded, (now, before) => {
  for (const id of now) {
    if (before?.includes(id)) continue
    const node = known.value.get(id)
    if (!node) continue
    if (before) emit('open', node)
    void fetch(node)
  }
}, { immediate: true })

// A click chooses; only the chevron (and the keyboard) opens and closes.
function onToggle(event: TreeItemToggleEvent<TreeNode>) {
  if (event.detail.originalEvent.type === 'click') event.preventDefault()
}
function onSelect(event: TreeItemSelectEvent<TreeNode>) {
  event.preventDefault()
  const node = event.detail.value
  if (!node || node.disabled) return
  selected.value = node.id
  emit('select', node)
}
function toggle(node: TreeNode) {
  expanded.value = expanded.value.includes(node.id) ? expanded.value.filter(id => id !== node.id) : [...expanded.value, node.id]
}

/** Reads a node's children again (after one is added, renamed or moved). */
async function reload(id?: string) {
  if (!id) return
  const node = known.value.get(id)
  if (node) await fetch(node, true)
  else loaded.delete(id)
}
/**
 * Opens each node of a path, top first, loading as it goes, and marks the last as chosen. It
 * doesn't emit `select`: that's for a person's choice, and a reveal follows one made elsewhere.
 */
async function reveal(ids: string[]) {
  for (const [i, id] of ids.entries()) {
    const node = known.value.get(id)
    if (!node) return
    if (i < ids.length - 1) {
      if (!expanded.value.includes(id)) expanded.value = [...expanded.value, id]
      await fetch(node)
    } else selected.value = id
  }
}
defineExpose({ reload, reveal })

function dragOver(event: DragEvent, node: TreeNode) {
  if (!props.droppable?.(node, event)) return
  event.preventDefault()
  over.value = node.id
}
function dropped(event: DragEvent, node: TreeNode) {
  over.value = null
  if (!props.droppable?.(node, event)) return
  event.preventDefault()
  emit('drop', { node, event })
}

const indent = (level: number) => ({ paddingInlineStart: `${(level - 1) * 1.125 + 0.25}rem` })
</script>

<template>
  <TreeRoot v-slot="{ flattenItems }" v-model:expanded="expanded" :items="nodes" :get-key="node => node.id" :get-children="childrenOf"
    :model-value="selectedNode" :aria-label="label" :class="cn('flex flex-col gap-px p-1 outline-hidden', size === 'sm' ? 'text-xs' : 'text-sm')">
    <template v-for="item in flattenItems" :key="item._id">
      <TreeItem v-slot="{ isExpanded }" v-bind="item.bind" :disabled="item.value.disabled"
        :draggable="draggable?.(item.value) || undefined" :style="indent(item.level)"
        :class="cn('group/tree-item flex min-w-0 cursor-default items-center gap-1 rounded-md pr-1 outline-hidden select-none hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring aria-selected:bg-accent aria-selected:font-medium aria-selected:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:shrink-0',
          size === 'sm' ? 'h-7 [&_svg]:size-3.5' : 'h-8 [&_svg]:size-4',
          over === item.value.id && 'bg-primary/10 ring-1 ring-primary')"
        @toggle="onToggle" @select="onSelect"
        @dragover="dragOver($event, item.value)" @dragleave="over = over === item.value.id ? null : over"
        @drop="dropped($event, item.value)" @dragstart="emit('dragstart', { node: item.value, event: $event })">
        <button v-if="item.hasChildren" type="button" tabindex="-1" :aria-label="isExpanded ? 'Close' : 'Open'"
          class="flex size-5 items-center justify-center rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground"
          @click.stop="toggle(item.value)">
          <Spinner v-if="loading.has(item.value.id)" class="size-3.5" />
          <IconChevronRight v-else :class="cn('transition-transform', isExpanded && 'rotate-90')" />
        </button>
        <span v-else class="size-5 shrink-0" aria-hidden="true" />
        <AnyIcon v-if="item.value.icon" :icon="isExpanded && item.value.openIcon ? item.value.openIcon : item.value.icon" class="text-muted-foreground" />
        <span class="min-w-0 flex-1 truncate">
          <slot name="label" :node="item.value" :depth="item.level">{{ item.value.label }}</slot>
        </span>
        <span v-if="$slots.actions" class="flex shrink-0 items-center opacity-0 group-hover/tree-item:opacity-100 group-focus-visible/tree-item:opacity-100 group-aria-selected/tree-item:opacity-100"
          @click.stop @keydown.stop>
          <slot name="actions" :node="item.value" :depth="item.level" />
        </span>
      </TreeItem>
      <template v-if="isOpen(item.value) && !loading.has(item.value.id) && (failed.has(item.value.id) || loaded.get(item.value.id)?.length === 0)">
        <li role="none" :style="indent(item.level + 1)" :class="cn('flex items-center gap-1 py-1 pl-6 text-muted-foreground', failed.has(item.value.id) && 'text-destructive')">
          <template v-if="failed.has(item.value.id)">
            {{ failed.get(item.value.id) }}
            <button type="button" class="font-medium underline-offset-4 hover:underline" @click="fetch(item.value, true)">Try again</button>
          </template>
          <template v-else>Empty</template>
        </li>
      </template>
    </template>
  </TreeRoot>
</template>
