<!-- Images large over the page: v-model is the one shown, null when closed. Arrow keys, a swipe or the buttons move between them; Escape, the close button or a click beside the image closes it. -->
<script setup lang="ts">
import { ref } from 'vue'
import { Lightbox, type LightboxImage } from '@ternarytech-io/gears-ui'

const scene = (a: string, b: string, sun: string) => 'data:image/svg+xml,' + encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1000"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="1600" height="1000" fill="url(#g)"/><circle cx="1150" cy="330" r="120" fill="${sun}"/><path d="M0 760 L380 480 L640 700 L980 420 L1600 820 L1600 1000 L0 1000Z" fill="#0f172a" opacity=".55"/></svg>`)
const images: LightboxImage[] = [
  { src: scene('#fde68a', '#f97316', '#fff7ed'), alt: 'Dawn', caption: 'Dawn over the ridge' },
  { src: scene('#7dd3fc', '#2563eb', '#fef9c3'), alt: 'Noon', caption: 'Noon' },
  { src: scene('#c4b5fd', '#be185d', '#fde68a'), alt: 'Dusk', caption: 'Dusk, from the north side' },
  { src: scene('#1e293b', '#020617', '#e2e8f0'), alt: 'Night' }
]
const shown = ref<number | null>(null)
</script>

<template>
  <div class="grid gap-3">
    <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <button v-for="(image, i) in images" :key="i" type="button" class="overflow-hidden rounded-xl ring-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        :aria-label="`Show ${image.alt}`" @click="shown = i">
        <img :src="image.src" :alt="image.alt" class="aspect-[8/5] w-full object-cover transition-transform hover:scale-105">
      </button>
    </div>
    <span class="text-sm text-muted-foreground">v-model: {{ shown ?? 'null' }}</span>
    <Lightbox v-model="shown" :images="images" />
  </div>
</template>
