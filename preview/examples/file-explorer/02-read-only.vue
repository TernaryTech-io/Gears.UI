<!-- A provider with only `drives` and `list` shows no New folder, Upload, Rename, Move or Delete: what it can't do is left out. Here it opens as cards (v-model:view), and a `toolbar` slot adds a button of the page's own. -->
<script setup lang="ts">
import { ref } from 'vue'
import { IconRefresh } from '@tabler/icons-vue'
import { Button, FileExplorer, type ExplorerItem, type ExplorerProvider } from '@ternarytech-io/gears-ui'

const photos: ExplorerItem[] = [
  { id: 'trips', name: 'Trips', folder: true },
  ...['harbor', 'lighthouse', 'market', 'ridge', 'station', 'valley', 'bridge', 'orchard'].map((name, i) => ({
    id: name, name: `${name}.jpg`, folder: false, size: 1_400_000 + i * 230_000, mimeType: 'image/jpeg', kind: 'JPEG', modifiedAt: `2026-0${(i % 9) + 1}-12T10:00:00Z`
  }))
]
const trips: ExplorerItem[] = [{ id: 'coast', name: 'coast.mp4', folder: false, size: 48_000_000, mimeType: 'video/mp4', kind: 'MP4' }]
const provider: ExplorerProvider = {
  drives: async () => [{ id: 'photos', name: 'Photos', icon: 'photo' }],
  list: async (_drive, folder) => ({ items: folder === 'trips' ? trips : folder ? [] : photos, cursor: null })
}
const view = ref<'list' | 'grid'>('grid')
const refreshed = ref(0)
</script>

<template>
  <div class="h-96">
    <FileExplorer v-model:view="view" :provider="provider" label="Photos">
      <template #toolbar>
        <Button variant="ghost" size="sm" @click="refreshed++"><IconRefresh />Synced {{ refreshed }}×</Button>
      </template>
    </FileExplorer>
  </div>
</template>
