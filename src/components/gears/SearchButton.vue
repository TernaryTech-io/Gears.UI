<script setup lang="ts">
// Opens the CommandPalette: a field-like button with the shortcut at its end, or with `collapsed`
// a square icon button (for narrow top bars).
import { IconSearch } from '@tabler/icons-vue'
import { Button } from '../ui/button'
import { Kbd, KbdGroup } from '../ui/kbd'
import { isMac, useCommandPalette } from '../../composables/useCommandPalette'

withDefaults(defineProps<{ label?: string; collapsed?: boolean }>(), { label: 'Search…' })

const { open } = useCommandPalette()
</script>

<template>
  <Button v-if="collapsed" variant="ghost" size="icon" :aria-label="label" aria-haspopup="dialog" @click="open = true"><IconSearch /></Button>
  <Button v-else variant="outline" aria-haspopup="dialog" class="w-full justify-start gap-2 bg-muted/50 pr-1.5 font-normal text-muted-foreground shadow-none sm:w-56"
    @click="open = true">
    <IconSearch />
    <span class="truncate">{{ label }}</span>
    <KbdGroup class="ml-auto hidden sm:inline-flex"><Kbd>{{ isMac ? '⌘' : 'Ctrl' }}</Kbd><Kbd>K</Kbd></KbdGroup>
  </Button>
</template>
