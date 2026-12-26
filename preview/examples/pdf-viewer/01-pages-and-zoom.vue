<!-- A PDF drawn by PDF.js: pages, zoom (fit width, fit page or a percent), download and open in a new tab. `v-model:page` is the page shown. -->
<script setup lang="ts">
import { ref } from 'vue'
import { PdfViewer } from '@ternarytech-io/gears-ui/viewers'

const page = ref(1)
</script>

<template>
  <div class="flex flex-col gap-2">
    <PdfViewer v-model:page="page" src="/sample.pdf" file-name="Sample.pdf" :height="520" label="Sample document" />
    <p class="text-sm text-muted-foreground" data-testid="pdf-page">On page {{ page }}.</p>
  </div>
</template>
