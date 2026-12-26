<script setup lang="ts">
// The theme's tokens, radii and type, and the preset's reference card, to compare the look with
// shadcn-vue's preset a2RMCurg in light and dark.
import { Card, CardContent, ThemeScope, themeDensities } from '@ternarytech-io/gears-ui'
import ReferenceCard from '../components/ReferenceCard.vue'

const surfaces = ['background', 'card', 'popover', 'primary', 'secondary', 'muted', 'accent', 'destructive']
const statuses = ['success', 'warning', 'info', 'destructive']
const lines = ['border', 'input', 'ring']
const charts = ['chart-1', 'chart-2', 'chart-3', 'chart-4', 'chart-5']
const sidebar = ['sidebar', 'sidebar-primary', 'sidebar-accent', 'sidebar-border', 'sidebar-ring']
const radii = ['rounded-sm', 'rounded-md', 'rounded-lg', 'rounded-xl', 'rounded-2xl', 'rounded-3xl', 'rounded-4xl']

const hasForeground = (token: string) => ['background', 'card', 'popover', 'primary', 'secondary', 'muted', 'accent'].includes(token)

</script>

<template>
  <div class="space-y-8">
    <div class="space-y-2">
      <h1 class="font-heading text-3xl font-semibold tracking-tight">Foundations</h1>
      <p class="text-muted-foreground">The theme's colors, corners and type. Switch the theme at the top right to see both.</p>
    </div>

    <section class="space-y-3">
      <h2 class="font-heading text-xl font-semibold">Reference</h2>
      <p class="text-sm text-muted-foreground">The preset's own sample card, built from the tokens, to compare with shadcn-vue's.</p>
      <ReferenceCard class="max-w-sm" />
    </section>

    <section class="space-y-3">
      <h2 class="font-heading text-xl font-semibold">Density</h2>
      <p class="text-sm text-muted-foreground">
        For apps that Gears builds (ThemeScope's <code class="font-mono">density</code>): the same card, compact, comfortable (Maia, the default)
        and spacious. Spacing and text size change; the corners and colors don't.
      </p>
      <div class="grid items-start gap-4 lg:grid-cols-3">
        <div v-for="d in themeDensities" :key="d.value" class="space-y-2">
          <div class="text-sm font-medium">{{ d.label }} <span class="font-normal text-muted-foreground">· {{ d.description }}</span></div>
          <ThemeScope :theme="{ density: d.value }" class="bg-transparent">
            <ReferenceCard />
          </ThemeScope>
        </div>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="font-heading text-xl font-semibold">Colors</h2>
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div v-for="token in surfaces" :key="token" class="overflow-hidden rounded-xl border">
          <div class="flex h-16 items-end p-2 text-sm font-medium"
            :style="{ background: `var(--${token})`, color: hasForeground(token) ? `var(--${token}-foreground)` : undefined }">
            Aa
          </div>
          <div class="px-2 py-1.5 font-mono text-xs">--{{ token }}</div>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div v-for="token in statuses" :key="token" class="overflow-hidden rounded-xl border">
          <div class="flex h-16 items-end p-2 text-sm font-medium" :style="{ background: `color-mix(in oklch, var(--${token}) 12%, transparent)`, color: `var(--${token})` }">
            Aa
          </div>
          <div class="px-2 py-1.5 font-mono text-xs">--{{ token }}</div>
        </div>
      </div>
      <div class="grid grid-cols-3 gap-3 sm:grid-cols-6">
        <div v-for="token in [...lines, ...charts]" :key="token" class="overflow-hidden rounded-xl border">
          <div class="h-10" :style="{ background: `var(--${token})` }" />
          <div class="px-2 py-1.5 font-mono text-xs">--{{ token }}</div>
        </div>
      </div>
      <div class="grid grid-cols-3 gap-3 sm:grid-cols-5">
        <div v-for="token in sidebar" :key="token" class="overflow-hidden rounded-xl border">
          <div class="h-10" :style="{ background: `var(--${token})` }" />
          <div class="px-2 py-1.5 font-mono text-xs">--{{ token }}</div>
        </div>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="font-heading text-xl font-semibold">Corners</h2>
      <p class="text-sm text-muted-foreground">All follow <code class="font-mono">--radius</code> (0.625rem).</p>
      <div class="flex flex-wrap gap-4">
        <div v-for="r in radii" :key="r" class="text-center">
          <div class="size-16 border-2 border-primary bg-primary/10" :class="r" />
          <div class="mt-1 font-mono text-xs">{{ r }}</div>
        </div>
      </div>
    </section>

    <section class="space-y-3">
      <h2 class="font-heading text-xl font-semibold">Type</h2>
      <Card>
        <CardContent class="space-y-3">
          <div class="font-heading text-4xl font-semibold tracking-tight">Heading, Figtree 4xl</div>
          <div class="font-heading text-2xl font-semibold">Heading, Figtree 2xl</div>
          <div class="font-heading text-lg font-medium">Heading, Figtree lg</div>
          <p>Body text, Figtree. The quick brown fox jumps over the lazy dog.</p>
          <p class="text-sm text-muted-foreground">Muted, small. The quick brown fox jumps over the lazy dog.</p>
          <p class="font-mono text-sm">Monospace, JetBrains Mono: const build = await project.build()</p>
        </CardContent>
      </Card>
    </section>
  </div>
</template>
