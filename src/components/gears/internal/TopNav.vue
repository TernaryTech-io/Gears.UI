<script setup lang="ts">
// The links across a top bar, on shadcn-vue's NavigationMenu: each a link, or a menu of its
// children. The links that don't fit on the bar's line go under More.
import { computed, nextTick, ref, watch } from 'vue'
import { useElementSize } from '@vueuse/core'
import { IconChevronDown } from '@tabler/icons-vue'
import { cn } from 'cn'
import {
  NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger,
  navigationMenuTriggerStyle
} from '../../ui/navigation-menu'
import AnyIcon from './AnyIcon.vue'
import ItemLink from './ItemLink.vue'
import { useActiveRoute } from '../../../lib/route'
import type { NavItem } from '../../../types'

const props = defineProps<{ items: NavItem[] }>()

const { isActive, isWithin } = useActiveRoute()

// Each link's width is measured in a hidden copy of the line (More last), and as many as fit show.
const box = ref<HTMLElement>()
const measure = ref<HTMLElement>()
const { width } = useElementSize(box)
const shown = ref(props.items.length)

function refit() {
  if (!measure.value || !width.value) return
  const gap = 4
  const widths = [...measure.value.children].map(child => (child as HTMLElement).offsetWidth)
  const more = widths.pop() ?? 0
  if (widths.reduce((sum, w) => sum + w + gap, 0) <= width.value) {
    shown.value = props.items.length
    return
  }
  let used = more
  let count = 0
  for (const w of widths) {
    if (used + w + gap > width.value) break
    used += w + gap
    count++
  }
  shown.value = count
}
watch([width, () => props.items], () => nextTick(refit), { deep: true })

const visible = computed(() => props.items.slice(0, shown.value))
const rest = computed(() => props.items.slice(shown.value))

const link = 'flex-row items-center gap-2'
</script>

<template>
  <div ref="box" class="relative flex min-w-0 flex-1">
    <div ref="measure" aria-hidden="true" class="pointer-events-none invisible absolute flex">
      <span v-for="item in items" :key="item.label" :class="cn(navigationMenuTriggerStyle(), 'gap-2 [&_svg]:size-4')">
        <AnyIcon v-if="item.icon" :icon="item.icon" />{{ item.label }}<IconChevronDown v-if="item.children?.length" class="ml-1 size-3" />
      </span>
      <span :class="cn(navigationMenuTriggerStyle(), 'gap-1')">More<IconChevronDown class="ml-1 size-3" /></span>
    </div>
    <NavigationMenu :viewport="false" class="max-w-none justify-start">
      <NavigationMenuList class="gap-1">
        <NavigationMenuItem v-for="item in visible" :key="item.label">
          <template v-if="item.children?.length">
            <NavigationMenuTrigger :class="cn('gap-2 [&>svg:first-child]:size-4', isWithin(item) && 'bg-muted')">
              <AnyIcon v-if="item.icon" :icon="item.icon" />{{ item.label }}
            </NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul class="grid w-56 gap-1">
                <li v-for="child in item.children" :key="child.label">
                  <NavigationMenuLink as-child :active="isActive(child)">
                    <ItemLink :to="child.to" :href="child.href" :on-select="child.onSelect" :class="link"><AnyIcon v-if="child.icon" :icon="child.icon" />{{ child.label }}</ItemLink>
                  </NavigationMenuLink>
                </li>
              </ul>
            </NavigationMenuContent>
          </template>
          <NavigationMenuLink v-else as-child :active="isActive(item)">
            <ItemLink :to="item.to" :href="item.href" :on-select="item.onSelect" :class="cn(navigationMenuTriggerStyle(), 'gap-2 [&_svg]:size-4', isActive(item) && 'bg-muted')">
              <AnyIcon v-if="item.icon" :icon="item.icon" />{{ item.label }}
            </ItemLink>
          </NavigationMenuLink>
        </NavigationMenuItem>
        <NavigationMenuItem v-if="rest.length">
          <NavigationMenuTrigger :class="cn(rest.some(isWithin) && 'bg-muted')">More</NavigationMenuTrigger>
          <NavigationMenuContent class="right-0 left-auto">
            <ul class="grid max-h-[70svh] w-56 gap-1 overflow-y-auto">
              <template v-for="item in rest" :key="item.label">
                <template v-if="item.children?.length">
                  <li class="px-2 pt-2 pb-1 text-xs font-medium text-muted-foreground">{{ item.label }}</li>
                  <li v-for="child in item.children" :key="`${item.label}-${child.label}`">
                    <NavigationMenuLink as-child :active="isActive(child)">
                      <ItemLink :to="child.to" :href="child.href" :on-select="child.onSelect" :class="link"><AnyIcon v-if="child.icon" :icon="child.icon" />{{ child.label }}</ItemLink>
                    </NavigationMenuLink>
                  </li>
                </template>
                <li v-else>
                  <NavigationMenuLink as-child :active="isActive(item)">
                    <ItemLink :to="item.to" :href="item.href" :on-select="item.onSelect" :class="link"><AnyIcon v-if="item.icon" :icon="item.icon" />{{ item.label }}</ItemLink>
                  </NavigationMenuLink>
                </li>
              </template>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  </div>
</template>
