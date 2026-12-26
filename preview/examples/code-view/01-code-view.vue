<!-- Code to read and copy, on shadcn-vue's Code Block with Shiki's highlighting: give `code` and its `language`, or a `value` to show as JSON. A `title` gives it a header with the copy button and any `actions`; `line-numbers`, `max-height`, and `wrap` (on by default). -->
<script setup lang="ts">
import { Button, CodeView } from '@ternarytech-io/gears-ui'

const order = { id: 1042, customer: { name: 'Ada Lovelace', email: 'ada@example.com' }, items: [{ sku: 'KB-01', qty: 1, price: 89 }], paid: true }
const yaml = `services:
  api:
    image: ternarytech/gears:1.0
    ports:
      - "8080:8080"
    environment:
      ConnectionStrings__Default: Host=db;Database=gears
`
const sql = 'SELECT customer, SUM(amount) AS total\nFROM orders\nWHERE placed >= DATE \'2026-01-01\'\nGROUP BY customer\nORDER BY total DESC;'
</script>

<template>
  <div class="grid gap-4 lg:grid-cols-2">
    <CodeView :value="order" />
    <CodeView :code="yaml" language="yaml" title="docker-compose.yml" line-numbers>
      <template #actions><Button size="xs" variant="ghost">Download</Button></template>
    </CodeView>
    <CodeView :code="sql" language="sql" title="Top customers" size="sm" class="lg:col-span-2" />
  </div>
</template>
