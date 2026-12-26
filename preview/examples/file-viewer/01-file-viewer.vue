<!-- Files opened over the page, one at a time: previous and next (or the arrow keys), Download, Share and close (or Escape). Share opens the `panel` slot beside the file, for the host's own sharing; Escape closes it first. Each kind's library loads the first time it's shown. -->
<script setup lang="ts">
import { ref } from 'vue'
import { IconX } from '@tabler/icons-vue'
import { Button, Item, ItemContent, ItemGroup, ItemMedia, ItemTitle, ItemDescription, Icon } from '@ternarytech-io/gears-ui'
import { FileViewer, sizeText, viewerKind, type ViewerFile } from '@ternarytech-io/gears-ui/viewers'

const files: ViewerFile[] = [
  { name: 'Sample.pdf', src: '/sample.pdf', size: 13264 },
  { name: 'expense-report.docx', src: '/viewer/expense-report.docx', size: 2354 },
  { name: 'expenses.xlsx', src: '/viewer/expenses.xlsx', size: 9141 },
  { name: 'expenses.csv', src: '/viewer/expenses.csv', size: 2493 },
  { name: 'README.md', src: '/viewer/README.md', size: 720 },
  { name: 'settings.json', src: '/viewer/settings.json', size: 167 },
  { name: 'gears-logo.png', src: '/gears-logo.png' },
  { name: 'archive.zip', src: '/missing.zip', size: 4_200_000 }
]
const icons: Record<string, string> = { pdf: 'file-type-pdf', docx: 'file-type-docx', xlsx: 'file-spreadsheet', csv: 'file-spreadsheet', markdown: 'markdown', text: 'file-text', image: 'photo', none: 'file-zip' }
const shown = ref<number | null>(null)
const panel = ref(false)
const shared = ref('')
</script>

<template>
  <div class="flex flex-col gap-2">
    <ItemGroup class="max-w-md gap-1">
      <Item v-for="(file, i) in files" :key="file.name" as="button" variant="outline" size="sm" class="text-left" @click="shown = i">
        <ItemMedia variant="icon"><Icon :name="icons[viewerKind(file)] ?? 'file'" /></ItemMedia>
        <ItemContent>
          <ItemTitle>{{ file.name }}</ItemTitle>
          <ItemDescription v-if="file.size != null">{{ sizeText(file.size) }}</ItemDescription>
        </ItemContent>
      </Item>
    </ItemGroup>
    <p v-if="shared" class="text-sm text-muted-foreground">Share asked for {{ shared }}.</p>
    <FileViewer v-model="shown" v-model:panel="panel" :files="files" :share="f => f.name !== 'archive.zip'" @share="f => shared = f.name">
      <template #panel="{ file, close }">
        <div class="flex flex-col gap-3 p-4">
          <div class="flex items-center gap-2">
            <h3 class="flex-1 font-medium">Share {{ file.name }}</h3>
            <Button variant="ghost" size="icon-sm" aria-label="Close sharing" @click="close"><IconX /></Button>
          </div>
          <p class="text-sm text-muted-foreground">The host's own sharing goes here: who can open the link, when it expires, and the links there are.</p>
        </div>
      </template>
    </FileViewer>
  </div>
</template>
