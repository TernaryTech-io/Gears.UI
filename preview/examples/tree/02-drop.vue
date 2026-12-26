<!-- Moving things into folders: `draggable` says which nodes can be dragged, `droppable` where they may drop; `drop` says what was dropped where. `reveal` opens a path and marks its end chosen. -->
<script setup lang="ts">
import { ref } from 'vue'
import { Button, Tree, type TreeNode } from '@ternarytech-io/gears-ui'

const nodes = ref<TreeNode[]>([
  { id: 'pages', label: 'Pages', icon: 'folder', openIcon: 'folder-open', children: [
    { id: 'shop', label: 'Shop', icon: 'folder', openIcon: 'folder-open', children: [{ id: 'cart', label: 'Cart', icon: 'layout', leaf: true }] }
  ] },
  { id: 'drafts', label: 'Drafts', icon: 'folder', openIcon: 'folder-open', children: [{ id: 'landing', label: 'Landing', icon: 'layout', leaf: true }] },
  { id: 'home', label: 'Home', icon: 'layout', leaf: true }
])
const tree = ref<InstanceType<typeof Tree>>()
const dragged = ref<TreeNode>()
const said = ref('Drag a page onto a folder.')

function remove(list: TreeNode[], id: string): boolean {
  const at = list.findIndex(node => node.id === id)
  if (at >= 0) { list.splice(at, 1); return true }
  return list.some(node => node.children && remove(node.children, id))
}
function drop({ node }: { node: TreeNode }) {
  if (!dragged.value || dragged.value.id === node.id) return
  remove(nodes.value, dragged.value.id)
  node.children = [...(node.children ?? []), dragged.value]
  said.value = `Moved ${dragged.value.label} into ${node.label}.`
}
</script>

<template>
  <div class="grid max-w-2xl gap-4 sm:grid-cols-2">
    <div class="rounded-xl ring-1 ring-border">
      <Tree ref="tree" :nodes="nodes" label="Pages" size="sm"
        :draggable="node => !!node.leaf" :droppable="node => !node.leaf && node.id !== dragged?.id"
        @dragstart="({ node }) => dragged = node" @drop="drop" />
    </div>
    <div class="space-y-3 text-sm text-muted-foreground">
      <p>{{ said }}</p>
      <Button variant="outline" size="sm" @click="tree?.reveal(['pages', 'shop', 'cart'])">Reveal Pages / Shop / Cart</Button>
    </div>
  </div>
</template>
