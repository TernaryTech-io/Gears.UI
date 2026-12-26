<!-- Files dropped or chosen (TFileUpload and TDropzone in 0.x): kept in v-model for the page to send, or with a `url`, uploaded as they're added with their progress. `accept`, `max-files` and `max-filesize` (MB) leave out what doesn't fit, and `rejected` says which. -->
<script setup lang="ts">
import { ref } from 'vue'
import { FileUpload } from '@ternarytech-io/gears-ui'

const files = ref<File | File[] | null>([])
const refused = ref('')
</script>

<template>
  <div class="grid max-w-md gap-2">
    <FileUpload v-model="files" multiple accept=".csv,.xlsx,text/csv" :max-filesize="5" description="CSV or Excel, up to 5 MB each"
      @rejected="list => refused = `Left out: ${list.map(f => f.name).join(', ')}`" />
    <p v-if="refused" class="text-sm text-muted-foreground">{{ refused }}</p>
  </div>
</template>
