<!-- In a FormField, the editor takes its label, description and error. `disabled` makes it read-only; `focus` and `blur` are reported. -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import { FormField, Label, RichEditor, Switch } from '@ternarytech-io/gears-ui'

const body = ref('')
const locked = ref(false)
const events = ref<string[]>([])
const error = computed(() => body.value ? undefined : 'Write something first.')
</script>

<template>
  <div class="flex max-w-2xl flex-col gap-4">
    <div class="flex items-center gap-2"><Switch id="rich-locked" v-model="locked" /><Label for="rich-locked">Disabled</Label></div>
    <FormField label="Message" description="Sent to everyone on the list." :error="error">
      <RichEditor v-model="body" toolbar="basic" :disabled="locked" placeholder="Dear all…"
        @focus="events.push('focus')" @blur="events.push('blur')" />
    </FormField>
    <p class="text-sm text-muted-foreground" data-testid="rich-events">Events: {{ events.join(', ') || 'none' }}</p>
  </div>
</template>
