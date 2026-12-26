<!-- The Studio's code section on the new parts, against mock data: the C# the model generates, read-only, with its files in the panel. A trial run for moving the Studio (U6). -->
<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { IconAlertCircle, IconFileCode } from '@tabler/icons-vue'
import {
  Alert, AlertTitle, Card, CardHeader, CardTitle, CardAction, Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle,
  PanelList, SectionLayout, Skeleton, type PanelListItem
} from '@ternarytech-io/gears-ui'
import { CodeEditor } from '@ternarytech-io/gears-ui/code-editor'
import { api, errorText } from '../../studio/mock'

const files = ref<{ path: string; content: string }[] | null>(null)
const selected = ref('')
const error = ref('')
const file = computed(() => files.value?.find(f => f.path === selected.value))
const items = computed<PanelListItem[]>(() => (files.value ?? []).map(f => ({ value: f.path, label: f.path, icon: 'file-code' })))

onMounted(async () => {
  try {
    files.value = await api.code()
    selected.value = files.value[0]?.path ?? ''
  } catch (e) {
    error.value = errorText(e, 'The code could not be loaded.')
  }
})
</script>

<template>
  <div class="flex h-[36rem] flex-col overflow-hidden rounded-xl bg-background ring-1 ring-border">
    <SectionLayout title="Code" storage-key="example-code">
      <template #panel>
        <PanelList v-model="selected" heading="Models/Generated" :items="items" />
      </template>

      <div class="flex min-h-0 flex-1 flex-col">
        <Alert v-if="error" variant="destructive"><IconAlertCircle /><AlertTitle>{{ error }}</AlertTitle></Alert>
        <Empty v-else-if="files && !files.length" class="border">
          <EmptyHeader>
            <EmptyMedia variant="icon"><IconFileCode /></EmptyMedia>
            <EmptyTitle>No code yet</EmptyTitle>
            <EmptyDescription>Saving the model generates the code.</EmptyDescription>
          </EmptyHeader>
        </Empty>
        <Card v-else-if="files" class="min-h-0 flex-1 gap-0 overflow-hidden py-0">
          <CardHeader class="border-b py-3">
            <CardTitle class="truncate font-mono text-sm">{{ file?.path }}</CardTitle>
            <CardAction class="text-sm text-muted-foreground">Read-only · edit through <code class="font-mono">gears clone</code></CardAction>
          </CardHeader>
          <CodeEditor :model-value="file?.content ?? ''" language="csharp" read-only flush label="Generated code" class="min-h-0 flex-1" />
        </Card>
        <Card v-else class="flex-1 gap-3 p-6">
          <Skeleton v-for="n in 8" :key="n" class="h-4" :style="{ width: `${90 - (n % 3) * 15}%` }" />
        </Card>
      </div>
    </SectionLayout>
  </div>
</template>
