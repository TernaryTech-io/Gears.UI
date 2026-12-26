<!-- The presets `basic` and `minimal`, and a toolbar of its own: names in groups split by "|", as HugeRTE wrote them, so toolbars saved for 0.x keep working. Without `height`, the editor grows with its content. -->
<script setup lang="ts">
import { ref } from 'vue'
import { RichEditor } from '@ternarytech-io/gears-ui'

const basic = ref('<p>A <strong>basic</strong> toolbar.</p>')
const minimal = ref('')
const custom = ref('<blockquote><p>Every tool there is.</p></blockquote>')
</script>

<template>
  <div class="grid gap-4 md:grid-cols-2">
    <div class="space-y-1.5"><p class="text-sm font-medium">basic</p><RichEditor v-model="basic" toolbar="basic" label="Basic" /></div>
    <div class="space-y-1.5"><p class="text-sm font-medium">minimal</p><RichEditor v-model="minimal" toolbar="minimal" label="Minimal" placeholder="Write a note…" /></div>
    <div class="space-y-1.5 md:col-span-2">
      <p class="text-sm font-medium">Its own</p>
      <RichEditor v-model="custom" label="Everything"
        toolbar="undo redo | blocks | bold italic underline strikethrough inlinecode | bullist numlist outdent indent | blockquote codesample hr | alignleft aligncenter alignright alignjustify | link unlink image table | removeformat code" />
    </div>
  </div>
</template>
