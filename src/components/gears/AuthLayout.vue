<script setup lang="ts">
// A page with one card in the middle and the brand above it: sign-in, setup, a password change.
// `above` goes between the brand and the card (a notice); `footer` under the card (a link back).
import { cn } from 'cn'
import { useContained } from '../../lib/shell'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'

defineProps<{ title: string; subtitle?: string; brand?: string; logo?: string; wide?: boolean }>()

// In a ScaledFrame, the frame's height rather than the window's.
const contained = useContained()
</script>

<template>
  <div :class="cn('flex flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10', contained ? 'min-h-full' : 'min-h-svh')">
    <div :class="cn('flex w-full flex-col gap-6', wide ? 'max-w-xl' : 'max-w-sm')">
      <div v-if="brand || logo || $slots.brand" class="flex justify-center">
        <slot name="brand">
          <span class="flex items-center gap-2 font-heading text-lg font-semibold">
            <img v-if="logo" :src="logo" alt="" class="size-8">
            {{ brand }}
          </span>
        </slot>
      </div>
      <slot name="above" />
      <Card>
        <CardHeader>
          <CardTitle class="text-xl">{{ title }}</CardTitle>
          <CardDescription v-if="subtitle">{{ subtitle }}</CardDescription>
        </CardHeader>
        <CardContent>
          <slot />
        </CardContent>
      </Card>
      <div v-if="$slots.footer" class="text-center text-sm text-muted-foreground">
        <slot name="footer" />
      </div>
    </div>
  </div>
</template>
