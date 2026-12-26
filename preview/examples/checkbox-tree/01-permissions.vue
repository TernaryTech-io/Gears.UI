<!-- Checkboxes in a tree: a parent is checked when all its children are, partly checked when some are, and checking it checks them all. `collapsible` folds parents. v-model is the checked leaves. -->
<script setup lang="ts">
import { ref } from 'vue'
import { CheckboxTree, type CheckboxTreeItem } from '@ternarytech-io/gears-ui'

const items: CheckboxTreeItem[] = [
  { label: 'Models', value: 'models', children: [{ label: 'Read', value: 'models.read' }, { label: 'Change', value: 'models.write' }, { label: 'Delete', value: 'models.delete' }] },
  { label: 'Pages', value: 'pages', children: [{ label: 'Read', value: 'pages.read' }, { label: 'Publish', value: 'pages.publish', disabled: true }] },
  { label: 'Settings', value: 'settings' }
]
const granted = ref(['models.read', 'models.write'])
</script>

<template>
  <div class="grid max-w-2xl gap-4 sm:grid-cols-2">
    <CheckboxTree v-model="granted" :items="items" collapsible label="Permissions" />
    <p class="font-mono text-sm text-muted-foreground">{{ granted.join(', ') || 'Nothing' }}</p>
  </div>
</template>
