<!-- An app's theme, applied to what's inside the scope: accent (or a custom #rrggbb), base grays, font, corners, density, and light or dark. ThemePanel sets them, a tile for each. -->
<script setup lang="ts">
import { ref } from 'vue'
import { Badge, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, ThemePanel, ThemeScope, type ThemeSettings } from '@ternarytech-io/gears-ui'

const theme = ref<ThemeSettings>({ accent: 'emerald', base: 'stone', font: 'inter', radius: 'default', density: 'comfortable' })
const charts = ['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4', 'bg-chart-5']
</script>

<template>
  <div class="grid gap-6 xl:grid-cols-[1fr_1fr]">
    <ThemePanel v-model="theme" :settings="['accent', 'base', 'font', 'radius', 'density', 'mode']" class="content-start" />
    <ThemeScope :theme="theme" class="rounded-2xl border p-6">
      <Card>
        <CardHeader>
          <CardTitle>Orders this week</CardTitle>
          <CardDescription>Across all stores</CardDescription>
        </CardHeader>
        <CardContent class="space-y-4">
          <div class="flex h-24 items-end gap-2">
            <div v-for="(h, i) in [40, 65, 50, 80, 55, 90, 70]" :key="i" class="flex-1 rounded-md" :class="charts[i % 5]" :style="{ height: `${h}%` }" />
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Badge variant="success">Shipped</Badge>
          </div>
        </CardContent>
      </Card>
    </ThemeScope>
  </div>
</template>
