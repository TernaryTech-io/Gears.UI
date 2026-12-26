<!-- Search over pages and things: Ctrl+K (⌘K on a Mac) or a SearchButton opens it. Type to filter by label, suffix and keywords; Enter goes to an item's `to` or runs its `onSelect`. This site's own palette (the search at the top) searches its pages; this one has `shared` off, so only its button opens it. -->
<script setup lang="ts">
import { ref } from 'vue'
import { IconDatabase, IconLayout, IconMoon, IconPlus } from '@tabler/icons-vue'
import { Button, CommandPalette, type CommandPaletteGroup } from '@ternarytech-io/gears-ui'

const open = ref(false)
const ran = ref('')
const groups: CommandPaletteGroup[] = [
  {
    id: 'models', label: 'Models', items: [
      { label: 'Customer', icon: IconDatabase, suffix: 'Online Shop', keywords: ['people', 'buyers'], onSelect: () => { ran.value = 'Opened Customer' } },
      { label: 'Order', icon: IconDatabase, suffix: 'Online Shop', onSelect: () => { ran.value = 'Opened Order' } }
    ]
  },
  { id: 'pages', label: 'Pages', items: [{ label: 'Checkout', icon: IconLayout, suffix: 'Online Shop', onSelect: () => { ran.value = 'Opened Checkout' } }] },
  {
    id: 'actions', label: 'Actions', items: [
      { label: 'New model', icon: IconPlus, shortcut: ['Ctrl', 'M'], onSelect: () => { ran.value = 'New model' } },
      { label: 'Dark mode', icon: IconMoon, keywords: ['theme', 'night'], onSelect: () => { ran.value = 'Dark mode' } }
    ]
  }
]
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <Button variant="outline" @click="open = true">Open this palette</Button>
    <span class="text-sm text-muted-foreground">{{ ran || 'Try "people" or "night".' }}</span>
    <CommandPalette v-model:open="open" :groups="groups" :shared="false" :shortcut="false" placeholder="Search models, pages and actions…" />
  </div>
</template>
