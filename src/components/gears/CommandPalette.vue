<script setup lang="ts">
// Search over pages and things, opened with Ctrl+K (⌘K on a Mac) or a SearchButton: type to filter
// the groups' items by label, suffix and keywords; arrow keys move, Enter opens. An item goes to its
// `to` or runs its `onSelect`. Put one in the app's frame. v-model:open is optional (the state is
// shared with SearchButton); watch it to load items when it opens. A palette of its own, besides the
// app's (for one part of a page), sets `shared` false: then only its v-model:open opens it.
import { computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useEventListener } from '@vueuse/core'
import {
  CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator, CommandShortcut
} from '../ui/command'
import AnyIcon from './internal/AnyIcon.vue'
import { useCommandPalette } from '../../composables/useCommandPalette'
import type { CommandPaletteGroup, CommandPaletteItem } from '../../types'

const props = withDefaults(defineProps<{
  groups: CommandPaletteGroup[]
  placeholder?: string
  empty?: string
  /** Toggle it with Ctrl+K / ⌘K. */
  shortcut?: boolean
  /** Opened by SearchButton and the app's Ctrl+K: the app's palette. */
  shared?: boolean
}>(), { placeholder: 'Search…', empty: 'No matches', shortcut: true, shared: true })

const model = defineModel<boolean>('open', { default: false })
const palette = useCommandPalette()
const open = computed({
  get: () => props.shared ? palette.open.value : model.value,
  set: value => { if (props.shared) palette.open.value = value; else model.value = value }
})
const toggle = () => { open.value = !open.value }
const router = useRouter()

// The model and the shared state follow each other.
watch(palette.open, value => { if (props.shared) model.value = value })
watch(model, value => { if (props.shared) palette.open.value = value })

function choose(item: CommandPaletteItem) {
  open.value = false
  if (item.onSelect) item.onSelect()
  else if (item.to) router.push(item.to)
}

useEventListener('keydown', (event: KeyboardEvent) => {
  if (props.shortcut && event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey) {
    event.preventDefault()
    toggle()
  }
})
</script>

<template>
  <CommandDialog v-model:open="open" :title="placeholder" description="Type to search; Enter opens">
    <CommandInput :placeholder="placeholder" />
    <CommandList>
      <CommandEmpty>{{ empty }}</CommandEmpty>
      <template v-for="(group, g) in groups" :key="group.id">
        <CommandSeparator v-if="g > 0 && group.items.length" />
        <CommandGroup v-if="group.items.length" :heading="group.label">
          <CommandItem v-for="(item, i) in group.items" :key="`${group.id}-${i}-${item.label}`" :value="`${group.id}-${i}`" @select="choose(item)">
            <AnyIcon v-if="item.icon" :icon="item.icon" class="text-muted-foreground" />
            <span class="truncate">{{ item.label }}</span>
            <span v-if="item.suffix" class="truncate text-xs text-muted-foreground">{{ item.suffix }}</span>
            <!-- Searched (the filter reads the item's text), not shown. -->
            <span v-if="item.keywords?.length" class="hidden">{{ item.keywords.join(' ') }}</span>
            <CommandShortcut v-if="item.shortcut?.length">{{ item.shortcut.join(' ') }}</CommandShortcut>
          </CommandItem>
        </CommandGroup>
      </template>
    </CommandList>
  </CommandDialog>
</template>
