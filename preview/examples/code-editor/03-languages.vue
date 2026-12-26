<!-- Any language Monaco knows; switching it keeps the text. `line-numbers` and `word-wrap` can be turned off. -->
<script setup lang="ts">
import { ref } from 'vue'
import { Tabs, TabsList, TabsTrigger } from '@ternarytech-io/gears-ui'
import { CodeEditor } from '@ternarytech-io/gears-ui/code-editor'

const language = ref('json')
const samples: Record<string, string> = {
  json: '{\n  "find": "Orders_Order",\n  "filter": { "Paid": false },\n  "sort": { "Placed": -1 }\n}',
  sql: 'SELECT COUNT(*) FROM "Orders_Order" WHERE "Paid" = 0',
  csharp: 'var unpaid = db.Orders.Where(o => !o.Paid).Count();'
}
const text = ref(samples.json!)
const choose = (value: unknown) => { language.value = String(value ?? 'json'); text.value = samples[language.value]! }
</script>

<template>
  <div class="flex flex-col gap-2">
    <Tabs :model-value="language" @update:model-value="choose">
      <TabsList>
        <TabsTrigger value="json">JSON</TabsTrigger>
        <TabsTrigger value="sql">SQL</TabsTrigger>
        <TabsTrigger value="csharp">C#</TabsTrigger>
      </TabsList>
    </Tabs>
    <CodeEditor v-model="text" :language="language" :line-numbers="false" class="h-36" label="Sample" />
  </div>
</template>
