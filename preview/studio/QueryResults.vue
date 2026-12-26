<script setup lang="ts">
// The query builder's results: a table of any columns (rows become objects keyed by position),
// what it took, paging for builder queries (the server's pages), and a button to fill the section.
import { computed } from 'vue'
import { IconMaximize, IconMinimize, IconTable } from '@tabler/icons-vue'
import {
  Button, Card, CardAction, CardHeader, CardTitle, DataTable, Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle,
  Tooltip, TooltipContent, TooltipTrigger, type DataTableColumn
} from '@ternarytech-io/gears-ui'
import type { QueryResult } from './mock'

const props = defineProps<{ result: QueryResult | null; paged: boolean; page: number; pageSize: number; maximized: boolean }>()
const emit = defineEmits<{ 'update:page': [page: number]; 'update:maximized': [maximized: boolean] }>()

type Row = Record<string, unknown>
const columns = computed<DataTableColumn<Row>[]>(() => (props.result?.columns ?? []).map((c, i) => ({ key: `c${i}`, label: c.name, sortable: false })))
const rows = computed<Row[]>(() => (props.result?.rows ?? []).map((r, index) => ({ index, ...Object.fromEntries(r.map((v, i) => [`c${i}`, v])) })))
const page = computed({ get: () => props.page, set: value => emit('update:page', value) })

const text = (value: unknown) => typeof value === 'object' ? JSON.stringify(value) : String(value)
</script>

<template>
  <Card class="min-h-0 flex-1 gap-0 overflow-hidden py-0">
    <CardHeader class="border-b py-3">
      <CardTitle>Results</CardTitle>
      <CardAction class="flex items-center gap-2 text-sm text-muted-foreground">
        <span v-if="result">
          <template v-if="result.affected !== null">{{ result.affected }} changed · </template>
          <template v-if="result.total !== null">{{ result.total }} matching · </template>
          <template v-else>{{ result.rows.length }} rows{{ result.truncated ? ' (more not shown)' : '' }} · </template>
          {{ result.milliseconds }} ms
        </span>
        <Tooltip>
          <TooltipTrigger as-child>
            <Button variant="ghost" size="icon-sm" :aria-label="maximized ? 'Restore the results' : 'Fill the section with the results'"
              @click="emit('update:maximized', !maximized)">
              <IconMinimize v-if="maximized" /><IconMaximize v-else />
            </Button>
          </TooltipTrigger>
          <TooltipContent>{{ maximized ? 'Restore' : 'Fill the section' }}</TooltipContent>
        </Tooltip>
      </CardAction>
    </CardHeader>

    <div v-if="result" class="min-h-0 flex-1 overflow-auto">
      <DataTable v-model:page="page" flush sticky row-key="index" :columns="columns" :rows="rows" :manual="paged" :total="result.total ?? rows.length"
        :page-size="paged ? pageSize : 0" :empty="result.affected !== null ? 'The query changed data and returned no rows.' : 'No rows match.'">
        <template #cell="{ value }">
          <span v-if="value === null || value === undefined" class="text-muted-foreground italic">null</span>
          <span v-else-if="typeof value === 'boolean'" :class="value ? 'text-success' : 'text-muted-foreground'">{{ value }}</span>
          <span v-else class="block max-w-80 truncate" :title="text(value)">{{ text(value) }}</span>
        </template>
      </DataTable>
    </div>
    <Empty v-else class="flex-1">
      <EmptyHeader>
        <EmptyMedia variant="icon"><IconTable /></EmptyMedia>
        <EmptyTitle>Run a query</EmptyTitle>
        <EmptyDescription>Results show here.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  </Card>
</template>
