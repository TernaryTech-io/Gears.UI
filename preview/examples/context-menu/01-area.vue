<!-- Right-click the area (or press the Menu key, or Shift+F10, on something focused in it). ContextMenuArea takes a Dropdown's items, or a function of the event, so each row gets its own menu; an empty list leaves the browser's own menu. -->
<script setup lang="ts">
import { ref } from 'vue'
import { ContextMenuArea, type DropdownItem } from '@ternarytech-io/gears-ui'

const last = ref('Nothing yet')
const files = ['report.pdf', 'budget.xlsx', 'notes.txt']
function itemsFor(event: MouseEvent): DropdownItem[][] {
  const row = (event.target as HTMLElement).closest<HTMLElement>('[data-file]')?.dataset.file
  if (!row) return []
  return [
    [{ type: 'label', label: row }, { label: 'Open', icon: 'file' }, { label: 'Rename', icon: 'pencil', kbd: ['F2'] }],
    [{ label: 'Delete', icon: 'trash', color: 'error', onSelect: () => { last.value = `Deleted ${row}` } }]
  ]
}
</script>

<template>
  <div class="grid gap-4 md:grid-cols-2">
    <ContextMenuArea :items="[[{ label: 'Back', kbd: ['Alt', '←'] }, { label: 'Reload', kbd: ['Ctrl', 'R'] }], [{ label: 'Save as…', icon: 'device-floppy' }, { label: 'Print', icon: 'printer', disabled: true, reason: 'No printer is set up.' }]]"
      class="flex h-40 items-center justify-center rounded-2xl border border-dashed text-sm text-muted-foreground"
      @select="item => last = item.label ?? ''">
      Right-click here
    </ContextMenuArea>
    <ContextMenuArea :items="itemsFor" class="rounded-2xl border p-2" @select="item => item.label !== 'Delete' && (last = item.label ?? '')">
      <div v-for="file in files" :key="file" :data-file="file" tabindex="0" class="rounded-lg px-3 py-2 text-sm hover:bg-muted focus:bg-muted focus:outline-none">{{ file }}</div>
      <p class="px-3 pt-2 text-xs text-muted-foreground">Rows have menus; the space around them doesn't.</p>
    </ContextMenuArea>
    <span class="text-sm text-muted-foreground">select: {{ last }}</span>
  </div>
</template>
