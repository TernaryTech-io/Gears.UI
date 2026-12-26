<script setup lang="ts">
// One component page: its examples, each live with its source under it.
import { computed, reactive } from 'vue'
import { IconCode, IconCodeOff } from '@tabler/icons-vue'
import { Badge, Button, Card, CardAction, CardDescription, CardHeader, CardTitle, CodeView } from '@ternarytech-io/gears-ui'
import { examples, pages } from '../registry'

const props = defineProps<{ slug: string }>()

const page = computed(() => pages.find(p => p.slug === props.slug))
const list = computed(() => examples(props.slug))
const shown = reactive(new Set<number>())

const toggle = (i: number) => shown.has(i) ? shown.delete(i) : shown.add(i)
</script>

<template>
  <div v-if="page" class="space-y-6">
    <div class="space-y-2">
      <div class="text-sm text-muted-foreground">{{ page.group }}</div>
      <h1 class="font-heading text-3xl font-semibold tracking-tight">{{ page.name }}</h1>
      <p class="text-muted-foreground">{{ page.description }}</p>
      <div class="flex flex-wrap gap-2 pt-1">
        <Badge v-for="name in page.components" :key="name" variant="secondary" class="font-mono">&lt;{{ name }}&gt;</Badge>
        <Badge v-for="name in page.replaces" :key="name" variant="outline" class="font-mono">replaces {{ name }}</Badge>
      </div>
    </div>

    <Card v-for="(example, i) in list" :key="example.title" class="gap-0 overflow-hidden py-0">
      <CardHeader class="border-b py-4">
        <CardTitle>{{ example.title }}</CardTitle>
        <CardDescription v-if="example.description">{{ example.description }}</CardDescription>
        <CardAction>
          <Button variant="ghost" size="sm" @click="toggle(i)">
            <IconCodeOff v-if="shown.has(i)" />
            <IconCode v-else />
            {{ shown.has(i) ? 'Hide code' : 'Show code' }}
          </Button>
        </CardAction>
      </CardHeader>
      <div class="p-6">
        <component :is="example.component" />
      </div>
      <div v-if="shown.has(i)" class="border-t p-4">
        <CodeView :code="example.source" language="vue" :label="`${example.title} source`" size="sm" :wrap="false" max-height="32rem" />
      </div>
    </Card>
    <p v-if="!list.length" class="text-muted-foreground">No examples yet.</p>
  </div>
</template>
