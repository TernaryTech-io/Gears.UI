<!-- A work section: what it works on in a panel (here a PanelList of models), the work beside it. Drag the edge to resize the panel, or hide it; with `storage-key` both are remembered. On a phone the panel opens as a sheet. -->
<script setup lang="ts">
import { ref } from 'vue'
import { IconPlus, IconSearch, IconTable } from '@tabler/icons-vue'
import {
  Button, InputGroup, InputGroupAddon, InputGroupInput, PanelList, SectionLayout, Tooltip, TooltipContent, TooltipTrigger,
  type PanelListItem
} from '@ternarytech-io/gears-ui'

const models: PanelListItem[] = [
  { value: 'customer', label: 'Customer', icon: IconTable, trailing: '8' },
  { value: 'order', label: 'Order', icon: IconTable, trailing: '12' },
  { value: 'order-line', label: 'Order line', icon: IconTable, trailing: '5' },
  { value: 'product', label: 'Product', icon: IconTable, trailing: '9', invalid: true, title: 'A relation points to a model that was removed' }
]
const views: PanelListItem[] = [{ value: 'open-orders', label: 'Open orders', icon: 'eye' }]
const chosen = ref('customer')
const find = ref('')
</script>

<template>
  <div class="flex h-96 flex-col overflow-hidden rounded-xl bg-background ring-1 ring-border">
    <SectionLayout title="Models" storage-key="example-models">
      <template #panel-actions>
        <Tooltip>
          <TooltipTrigger as-child><Button variant="ghost" size="icon-sm" aria-label="New model"><IconPlus /></Button></TooltipTrigger>
          <TooltipContent>New model</TooltipContent>
        </Tooltip>
      </template>
      <template #panel-header>
        <div class="p-2 pb-0">
          <InputGroup class="h-8">
            <InputGroupInput v-model="find" placeholder="Find a model" />
            <InputGroupAddon><IconSearch /></InputGroupAddon>
          </InputGroup>
        </div>
      </template>
      <template #panel>
        <PanelList v-model="chosen" heading="Models" :items="models.filter(m => m.label.toLowerCase().includes(find.toLowerCase()))" empty="No model has that name" />
        <PanelList v-model="chosen" heading="Views" :items="views" />
      </template>
      <div class="flex flex-1 flex-col gap-2">
        <h3 class="font-heading text-lg font-semibold">{{ [...models, ...views].find(m => m.value === chosen)?.label }}</h3>
        <p class="text-sm text-muted-foreground">The chosen model's fields, relations and data go here.</p>
        <div class="flex-1 rounded-lg border border-dashed" />
      </div>
    </SectionLayout>
  </div>
</template>
