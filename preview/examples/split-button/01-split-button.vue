<!-- A main action with a menu of others beside it. The button runs `click`; the arrow opens Dropdown's items. `loading` spins the main one; `menuDisabled` turns off only the menu. -->
<script setup lang="ts">
import { ref } from 'vue'
import { SplitButton, type DropdownItem } from '@ternarytech-io/gears-ui'

const last = ref('Nothing yet')
const saving = ref(false)
const items: DropdownItem[][] = [[{ label: 'Save as draft', icon: 'file-pencil' }, { label: 'Save and close', icon: 'door-exit' }], [{ label: 'Discard', icon: 'trash', color: 'error' }]]
function save() {
  saving.value = true
  setTimeout(() => { saving.value = false; last.value = 'Saved' }, 800)
}
</script>

<template>
  <div class="grid gap-4">
    <div class="flex flex-wrap items-center gap-3">
      <SplitButton label="Save" icon="device-floppy" :items="items" :loading="saving" @click="save" @select="item => last = item.label ?? ''" />
      <SplitButton label="Deploy" variant="outline" :items="items" @click="last = 'Deploy'" @select="item => last = item.label ?? ''" />
      <SplitButton label="Run" variant="secondary" size="sm" :items="items" menu-disabled />
    </div>
    <span class="text-sm text-muted-foreground">{{ last }}</span>
  </div>
</template>
