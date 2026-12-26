<script setup lang="ts">
// An app theme's layout, each choice drawn small: where the navigation is (`setting="nav"`), how the
// left navigation looks (`navVariant`), or the page's width (`container`).
import { computed } from 'vue'
import { cn } from 'cn'
import ChoiceGroup from '../ChoiceGroup.vue'
import { themeContainers, themeNavVariants, themeNavs } from '../../../theme'

const props = defineProps<{ setting: 'nav' | 'navVariant' | 'container'; disabled?: boolean }>()
const model = defineModel<string | undefined>()
const lists = { nav: themeNavs, navVariant: themeNavVariants, container: themeContainers }
const items = computed(() => lists[props.setting].map(o => ({ label: o.label, value: o.value as string })))
const fallback = { nav: 'left', navVariant: 'sidebar', container: 'default' }
const value = computed({ get: () => model.value ?? fallback[props.setting], set: (v: string | null | undefined) => { if (v) model.value = v } })
</script>

<template>
  <ChoiceGroup v-model="value" :items="items" variant="tiles" tile-width="6.5rem" :disabled="disabled">
    <template #preview="{ item }">
      <!-- A small drawing of the layout: navigation in the accent's tint, content in gray. -->
      <div :class="cn('flex size-full gap-1 bg-background p-1.5', setting === 'nav' && item.value === 'top' && 'flex-col',
        setting === 'navVariant' && item.value === 'inset' && 'bg-primary/15', setting === 'container' && item.value === 'boxed' && 'bg-muted px-4')">
        <template v-if="setting === 'container'">
          <div class="flex flex-1 flex-col gap-1 bg-background">
            <div class="h-2 rounded-sm bg-primary/40" />
            <div :class="cn('flex-1 rounded-sm bg-muted-foreground/20', item.value === 'default' && 'mx-3')" />
          </div>
        </template>
        <template v-else>
          <div :class="cn('rounded-sm bg-primary/40', setting === 'nav' && item.value === 'top' ? 'h-2' : 'w-4',
            setting === 'navVariant' && item.value === 'floating' && 'm-0.5 shadow-sm', setting === 'navVariant' && item.value === 'inset' && 'bg-transparent')" />
          <div :class="cn('flex-1 rounded-sm bg-muted-foreground/20', setting === 'navVariant' && item.value === 'inset' && 'bg-background shadow-sm')" />
        </template>
      </div>
    </template>
  </ChoiceGroup>
</template>
