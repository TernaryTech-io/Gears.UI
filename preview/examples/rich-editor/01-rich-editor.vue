<!-- The full toolbar (the default): blocks, marks, lists, a link, an image and a table, and the HTML itself. v-model is the HTML; the editor loads the first time it's shown. -->
<script setup lang="ts">
import { ref } from 'vue'
import { RichEditor } from '@ternarytech-io/gears-ui'

const html = ref('<h2>Release notes</h2><p>This release adds <strong>bulk editing</strong> and a faster <em>search</em>. See <a href="https://example.com">the guide</a>.</p><ul><li><p>Rows can be edited in place.</p></li><li><p>Filters remember their values.</p></li></ul><table><tbody><tr><th><p>Area</p></th><th><p>Change</p></th></tr><tr><td><p>Tables</p></td><td><p>Editing in place</p></td></tr></tbody></table>')
</script>

<template>
  <div class="grid gap-4 lg:grid-cols-[1fr_20rem]">
    <RichEditor v-model="html" label="Release notes" :height="360" statusbar />
    <div class="min-w-0 space-y-1.5 text-sm">
      <p class="font-medium">v-model</p>
      <pre data-testid="rich-html" class="max-h-80 overflow-auto rounded-lg bg-muted p-3 font-mono text-xs whitespace-pre-wrap break-all">{{ html }}</pre>
    </div>
  </div>
</template>
