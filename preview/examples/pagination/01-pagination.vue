<!-- Pages of a long list: shadcn-vue's Pagination on Reka UI. v-model:page is the page; `total` and `items-per-page` say how many there are, and the middle folds to ellipses. -->
<script setup lang="ts">
import { ref } from 'vue'
import {
  Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationNext, PaginationPrevious
} from '@ternarytech-io/gears-ui'

const page = ref(4)
</script>

<template>
  <div class="space-y-2">
    <Pagination v-slot="{ page: current }" v-model:page="page" :total="240" :items-per-page="20" :sibling-count="1" show-edges>
      <PaginationContent v-slot="{ items }">
        <PaginationPrevious />
        <template v-for="(item, index) in items" :key="index">
          <PaginationItem v-if="item.type === 'page'" :value="item.value" :is-active="item.value === current">{{ item.value }}</PaginationItem>
          <PaginationEllipsis v-else :index="index" />
        </template>
        <PaginationNext />
      </PaginationContent>
    </Pagination>
    <p class="text-sm text-muted-foreground">Orders {{ (page - 1) * 20 + 1 }}–{{ page * 20 }} of 240</p>
  </div>
</template>
