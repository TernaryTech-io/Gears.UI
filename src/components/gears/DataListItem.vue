<script setup lang="ts">
// One label and its value in a DataList. The value is `value`, or the slot for anything else (a
// badge, avatars, a progress bar); empty, it's a dash so it doesn't look missing. `copy` adds a
// button that copies the value.
import { computed } from 'vue'
import CopyButton from './CopyButton.vue'

const props = defineProps<{ label: string; value?: string | number | boolean | null; copy?: boolean }>()
const text = computed(() => props.value == null || props.value === '' ? '' : typeof props.value === 'boolean' ? (props.value ? 'Yes' : 'No') : String(props.value))
</script>

<template>
  <div data-slot="data-list-item" class="grid min-w-0 content-start gap-1 group-data-[horizontal]/data-list:grid-cols-[var(--data-list-label)_1fr] group-data-[horizontal]/data-list:gap-3">
    <dt class="text-sm text-muted-foreground">{{ label }}</dt>
    <dd class="flex min-w-0 items-center gap-1.5 text-sm">
      <slot v-if="$slots.default" />
      <template v-else-if="copy && text"><code class="min-w-0 truncate font-mono text-[0.8125rem]">{{ text }}</code></template>
      <template v-else>{{ text || '–' }}</template>
      <CopyButton v-if="copy && text" :text="text" icon-only size="icon-xs" variant="ghost" :label="`Copy the ${label.toLowerCase()}`" />
    </dd>
  </div>
</template>
