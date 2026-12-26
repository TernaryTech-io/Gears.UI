<script setup lang="ts">
import { computed } from 'vue'
import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle, CodeView } from '@ternarytech-io/gears-ui'
import { legacyComponents, pages } from '../registry'
import { install, setup, usage } from './homeSnippets'

const replaced = computed(() => new Set(pages.flatMap(p => p.replaces)))
const remaining = computed(() => legacyComponents.filter(name => !replaced.value.has(name)))
</script>

<template>
  <div class="space-y-6">
    <div class="space-y-2">
      <h1 class="font-heading text-3xl font-semibold tracking-tight">Getting started</h1>
      <p class="text-muted-foreground">
        Vue components on <a href="https://www.shadcn-vue.com" target="_blank" class="text-primary underline-offset-4 hover:underline">shadcn-vue</a>
        for the Gears Studio and the apps it builds.
      </p>
    </div>

    <div class="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div class="min-w-0 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>What it is</CardTitle>
          </CardHeader>
          <CardContent class="space-y-3 text-sm">
            <p>
              shadcn-vue's components, on <a href="https://reka-ui.com" target="_blank" class="text-primary hover:underline">Reka UI</a>
              and Tailwind CSS v4, as its CLI writes them, plus Gears' own components built from them.
            </p>
            <ul class="list-disc space-y-1 pl-5">
              <li>Theme: preset <code class="font-mono">a2RMCurg</code>. Style Maia, base color Zinc, theme Blue, Figtree.</li>
              <li>Icons: <a href="https://tabler.io/icons" target="_blank" class="text-primary hover:underline">Tabler Icons</a>, from <code class="font-mono">@tabler/icons-vue</code>.</li>
              <li>Components are imported where they're used. Nothing is registered globally.</li>
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Set up</CardTitle></CardHeader>
          <CardContent class="space-y-3">
            <CodeView :code="install" language="bash" title="Install" size="sm" :wrap="false" />
            <CodeView :code="setup" language="typescript" title="vite.config.ts and main.ts" size="sm" :wrap="false" />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Use</CardTitle></CardHeader>
          <CardContent>
            <CodeView :code="usage" language="vue" title="Models.vue" size="sm" :wrap="false" />
          </CardContent>
        </Card>
      </div>

      <Card class="self-start">
        <CardHeader>
          <CardTitle>From 0.x</CardTitle>
          <CardDescription>
            {{ legacyComponents.length - remaining.length }} of {{ legacyComponents.length }} components have a replacement.
          </CardDescription>
        </CardHeader>
        <CardContent class="flex flex-wrap gap-1.5">
          <Badge v-for="name in remaining" :key="name" variant="outline" class="font-mono">{{ name }}</Badge>
        </CardContent>
      </Card>
    </div>
  </div>
</template>
