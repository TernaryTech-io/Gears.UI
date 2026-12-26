<!-- Read-only, filling a card: `flush` drops the editor's own border. -->
<script setup lang="ts">
import { Badge, Card, CardAction, CardHeader, CardTitle } from '@ternarytech-io/gears-ui'
import { CodeEditor } from '@ternarytech-io/gears-ui/code-editor'

const code = `[DbModel("Catalog")]
public partial class Product : DbModel
{
    [Required]
    public string Name { get; set; } = "";

    public decimal Price { get; set; }

    public int Stock { get; set; }
}`
</script>

<template>
  <Card class="gap-0 overflow-hidden py-0">
    <CardHeader class="border-b py-3">
      <CardTitle class="font-mono text-sm">Catalog/Product.cs</CardTitle>
      <CardAction><Badge variant="secondary">Read-only</Badge></CardAction>
    </CardHeader>
    <CodeEditor :model-value="code" language="csharp" read-only flush label="Generated code" class="h-56" />
  </Card>
</template>
