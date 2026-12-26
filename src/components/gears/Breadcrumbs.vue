<script setup lang="ts">
// Where you are, a step at a time, from data (`items`): each step a link (`to`, `href`) or an action
// (`onSelect`); the last is the current page. A trail longer than `max` folds its middle into a
// menu (shadcn-vue's BreadcrumbEllipsis). For a fixed trail, Breadcrumb's parts can be used directly.
import { computed } from 'vue'
import {
  Breadcrumb, BreadcrumbEllipsis, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator
} from '../ui/breadcrumb'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu'
import AnyIcon from './internal/AnyIcon.vue'
import ItemLink from './internal/ItemLink.vue'
import type { BreadcrumbStep } from '../../types'

const props = withDefaults(defineProps<{ items: BreadcrumbStep[]; max?: number }>(), { max: 4 })

// The first, the folded middle, and the last (max - 1).
const folded = computed(() => props.items.length > props.max)
const first = computed(() => folded.value ? props.items.slice(0, 1) : [])
const middle = computed(() => folded.value ? props.items.slice(1, props.items.length - (props.max - 2)) : [])
const rest = computed(() => folded.value ? props.items.slice(props.items.length - (props.max - 2)) : props.items)
const shown = computed(() => [...first.value, ...rest.value])
</script>

<template>
  <Breadcrumb>
    <BreadcrumbList>
      <template v-for="(item, i) in shown" :key="`${i}-${item.label}`">
        <template v-if="folded && i === 1">
          <BreadcrumbItem>
            <DropdownMenu>
              <DropdownMenuTrigger class="flex items-center" aria-label="More">
                <BreadcrumbEllipsis class="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuItem v-for="hidden in middle" :key="hidden.label" as-child>
                  <ItemLink :to="hidden.to" :href="hidden.href" :on-select="hidden.onSelect">{{ hidden.label }}</ItemLink>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
        </template>
        <BreadcrumbItem>
          <BreadcrumbPage v-if="i === shown.length - 1" class="flex items-center gap-1.5">
            <AnyIcon v-if="item.icon" :icon="item.icon" class="size-4" />{{ item.label }}
          </BreadcrumbPage>
          <BreadcrumbLink v-else as-child>
            <ItemLink :to="item.to" :href="item.href" :on-select="item.onSelect" class="flex items-center gap-1.5">
              <AnyIcon v-if="item.icon" :icon="item.icon" class="size-4" />{{ item.label }}
            </ItemLink>
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator v-if="i < shown.length - 1" />
      </template>
    </BreadcrumbList>
  </Breadcrumb>
</template>
