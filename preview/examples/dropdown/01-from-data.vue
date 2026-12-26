<!-- Dropdown draws a menu from data: groups (an array of arrays) split by separators, `label` headings, icons, shortcuts, a submenu, links (`to`, `href`), `color: 'error'` for a dangerous one, and a disabled one that says why on hover. -->
<script setup lang="ts">
import { ref } from 'vue'
import { Button, Dropdown, type DropdownItem } from '@ternarytech-io/gears-ui'

const last = ref('Nothing yet')
const items: DropdownItem[][] = [
  [{ type: 'label', label: 'Orders' }, { label: 'Edit', icon: 'pencil', kbd: ['Ctrl', 'E'] }, { label: 'Duplicate', icon: 'copy', kbd: ['Ctrl', 'D'] },
    { label: 'Move to', icon: 'folder', children: [[{ label: 'Archive' }, { label: 'Drafts' }], [{ label: 'New folder…', icon: 'plus' }]] }],
  [{ label: 'Open the docs', icon: 'external-link', href: 'https://www.shadcn-vue.com' }, { label: 'Share', icon: 'share', disabled: true, reason: 'Only the owner can share it.' }],
  [{ label: 'Delete', icon: 'trash', color: 'error', kbd: ['Del'] }]
]
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <Dropdown :items="items" label="Actions" @select="item => last = item.label ?? ''" />
    <Dropdown :items="items" align="end" @select="item => last = item.label ?? ''">
      <Button variant="ghost" size="icon" aria-label="More"><span class="text-lg leading-none">⋯</span></Button>
    </Dropdown>
    <span class="text-sm text-muted-foreground">select: {{ last }}</span>
  </div>
</template>
