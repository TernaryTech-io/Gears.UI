<script setup lang="ts">
// A work section: a panel at the start with what the section works on (categories and models,
// saved queries, files) and a large work area beside it. The panel can be resized and hidden; with
// `storageKey` its width and whether it's hidden are remembered. On a phone the panel opens as a
// sheet from the side. Put it in a `flush` Page. The work area is padded, as a Page's content is. Slots: `panel` (the list), `panel-header` (above
// the list: a search), `panel-actions` (beside the title: a "New" button), and the work area.
import { ref } from 'vue'
import { useMediaQuery } from '@vueuse/core'
import { IconLayoutSidebarLeftCollapse, IconLayoutSidebarLeftExpand } from '@tabler/icons-vue'
import { Button } from '../ui/button'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '../ui/resizable'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '../ui/sheet'
import { Tooltip, TooltipContent, TooltipTrigger } from '../ui/tooltip'

withDefaults(defineProps<{
  title: string
  storageKey?: string
  /** The panel's first width, and its least and most, in percent of the section. */
  panelSize?: number
  panelMin?: number
  panelMax?: number
}>(), { panelSize: 22, panelMin: 14, panelMax: 45 })

const phone = useMediaQuery('(max-width: 767px)')
const panel = ref<{ collapse: () => void; expand: () => void; isCollapsed: boolean }>()
const hidden = ref(false)
const sheet = ref(false)
</script>

<template>
  <div v-if="phone" class="flex min-h-0 flex-1 flex-col">
    <div class="border-b px-2 py-1.5">
      <Button variant="ghost" size="sm" @click="sheet = true"><IconLayoutSidebarLeftExpand />{{ title }}</Button>
    </div>
    <Sheet v-model:open="sheet">
      <SheetContent side="left" class="flex w-72 flex-col gap-0 p-0">
        <SheetHeader class="border-b">
          <SheetTitle>{{ title }}</SheetTitle>
          <SheetDescription class="sr-only">{{ title }}</SheetDescription>
        </SheetHeader>
        <slot name="panel-header" />
        <div class="min-h-0 flex-1 overflow-auto" @click="sheet = false"><slot name="panel" /></div>
      </SheetContent>
    </Sheet>
    <div data-slot="section-layout-work" class="flex min-h-0 flex-1 flex-col gap-3 p-4"><slot /></div>
  </div>
  <ResizablePanelGroup v-else direction="horizontal" :auto-save-id="storageKey" class="min-h-0 flex-1">
    <ResizablePanel ref="panel" :default-size="panelSize" :min-size="panelMin" :max-size="panelMax" collapsible :collapsed-size="0"
      class="flex min-w-0 flex-col" @collapse="hidden = true" @expand="hidden = false">
      <aside v-show="!hidden" class="flex min-h-0 flex-1 flex-col" :aria-label="title">
        <div class="flex h-12 shrink-0 items-center gap-1 border-b pr-1.5 pl-4">
          <h2 class="min-w-0 flex-1 truncate font-heading font-semibold">{{ title }}</h2>
          <slot name="panel-actions" />
          <Tooltip>
            <TooltipTrigger as-child>
              <Button variant="ghost" size="icon-sm" aria-label="Hide the panel" @click="panel?.collapse()"><IconLayoutSidebarLeftCollapse /></Button>
            </TooltipTrigger>
            <TooltipContent>Hide the panel</TooltipContent>
          </Tooltip>
        </div>
        <slot name="panel-header" />
        <div class="min-h-0 flex-1 overflow-auto"><slot name="panel" /></div>
      </aside>
    </ResizablePanel>
    <ResizableHandle />
    <ResizablePanel :default-size="100 - panelSize" class="flex min-w-0 flex-col">
      <div v-if="hidden" class="px-2 pt-1.5">
        <Button variant="ghost" size="sm" @click="panel?.expand()"><IconLayoutSidebarLeftExpand />{{ title }}</Button>
      </div>
      <div data-slot="section-layout-work" class="flex min-h-0 flex-1 flex-col gap-3 p-4"><slot /></div>
    </ResizablePanel>
  </ResizablePanelGroup>
</template>
