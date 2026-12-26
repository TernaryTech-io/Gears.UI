<!-- `zoom` starts it at a fit or a percent; `toolbar` and `download` can be switched off. A PDF that can't be read says so. -->
<script setup lang="ts">
import { PdfViewer } from '@ternarytech-io/gears-ui/viewers'
</script>

<template>
  <div class="grid gap-4 md:grid-cols-2">
    <PdfViewer src="/sample.pdf" zoom="page" :download="false" :height="360" label="Fit page" />
    <PdfViewer src="/missing.pdf" :height="360" label="A missing PDF" />
  </div>
</template>
