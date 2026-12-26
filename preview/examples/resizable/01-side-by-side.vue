<!-- Panels with a handle between to drag (TSplitter in 0.x), across or down, nested as needed. `auto-save-id` remembers the sizes; `with-handle` shows a grip. -->
<script setup lang="ts">
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@ternarytech-io/gears-ui'
</script>

<template>
  <ResizablePanelGroup direction="horizontal" auto-save-id="example-splitter" class="min-h-72 rounded-xl ring-1 ring-border">
    <ResizablePanel :default-size="30" :min-size="20">
      <div class="flex h-full items-center justify-center p-6 text-sm font-medium">Files</div>
    </ResizablePanel>
    <ResizableHandle with-handle />
    <ResizablePanel :default-size="70">
      <ResizablePanelGroup direction="vertical">
        <ResizablePanel :default-size="65">
          <div class="flex h-full items-center justify-center p-6 text-sm font-medium">Editor</div>
        </ResizablePanel>
        <ResizableHandle />
        <ResizablePanel :default-size="35" :min-size="15">
          <div class="flex h-full items-center justify-center p-6 text-sm font-medium text-muted-foreground">Output</div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </ResizablePanel>
  </ResizablePanelGroup>
</template>
