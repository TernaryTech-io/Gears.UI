<!-- Folders that open and close, on Reka UI's Tree. Children are given, or loaded the first time a node opens (`load`); a load that fails says so, with Try again. A click chooses (v-model:selected); the chevron, Right and Left open and close; typing jumps. `actions` are a row's trailing buttons. -->
<script setup lang="ts">
import { ref } from 'vue'
import { IconDots } from '@tabler/icons-vue'
import { Button, Tree, type TreeNode } from '@ternarytech-io/gears-ui'

const folder = (id: string, label: string, extra: Partial<TreeNode> = {}): TreeNode => ({ id, label, icon: 'folder', openIcon: 'folder-open', ...extra })
const file = (id: string, label: string): TreeNode => ({ id, label, icon: 'file', leaf: true })

const nodes: TreeNode[] = [
  folder('assets', 'assets', { children: [folder('images', 'images'), folder('fonts', 'fonts'), file('site.css', 'site.css')] }),
  folder('exports', 'exports'),
  folder('broken', 'unreadable'),
  file('readme', 'README.md')
]

// Loads after a moment, as a server would; "unreadable" fails, "fonts" is empty.
async function load(node: TreeNode): Promise<TreeNode[]> {
  await new Promise(resolve => setTimeout(resolve, 600))
  if (node.id === 'broken') throw new Error('Access is denied.')
  if (node.id === 'fonts') return []
  return [file(`${node.id}/a`, `${node.label}-1.png`), file(`${node.id}/b`, `${node.label}-2.png`)]
}

const selected = ref<string | null>('readme')
const expanded = ref(['assets'])
</script>

<template>
  <div class="grid max-w-2xl gap-4 sm:grid-cols-2">
    <div class="rounded-xl ring-1 ring-border">
      <Tree v-model:selected="selected" v-model:expanded="expanded" :nodes="nodes" :load="load" label="Files">
        <template #actions>
          <Button variant="ghost" size="icon-xs" aria-label="More"><IconDots /></Button>
        </template>
      </Tree>
    </div>
    <div class="text-sm text-muted-foreground">
      <div>Chosen: <span class="font-mono text-foreground">{{ selected ?? 'nothing' }}</span></div>
      <div>Open: <span class="font-mono text-foreground">{{ expanded.join(', ') || 'nothing' }}</span></div>
    </div>
  </div>
</template>
