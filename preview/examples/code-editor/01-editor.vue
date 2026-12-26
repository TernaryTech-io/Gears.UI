<!-- An editable editor with completions (type “Pro” or “SEL”). Ctrl+Enter emits `run`. Monaco loads the first time an editor is shown; its colors and font are the theme's. -->
<script setup lang="ts">
import { ref } from 'vue'
import { CodeEditor, type CodeCompletion } from '@ternarytech-io/gears-ui/code-editor'

const sql = ref('SELECT "Name", "Price"\nFROM "Catalog_Product"\nWHERE "Stock" < 10\nORDER BY "Name"')
const ran = ref('')
const completions: CodeCompletion[] = [
  { label: 'Product', kind: 'table', detail: 'Catalog' },
  { label: 'Customer', kind: 'table', detail: 'Customers' },
  { label: 'Price', kind: 'field', detail: 'Decimal' },
  { label: 'Stock', kind: 'field', detail: 'Integer' },
  ...['SELECT', 'FROM', 'WHERE', 'ORDER BY', 'LIMIT'].map(k => ({ label: k, kind: 'keyword' as const }))
]
</script>

<template>
  <div class="flex flex-col gap-2">
    <CodeEditor v-model="sql" language="sql" :completions="completions" label="Query" class="h-48"
      @run="ran = new Date().toLocaleTimeString()" />
    <p class="text-sm text-muted-foreground" data-testid="editor-ran">{{ ran ? `Ctrl+Enter at ${ran}` : 'Press Ctrl+Enter in the editor.' }}</p>
  </div>
</template>
