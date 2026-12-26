<script setup lang="ts">
// Images shown large over the page, one at a time: v-model is the one shown (its index; null when
// closed). A Reka UI dialog (focus moves in and back, Escape or a click beside the image closes it)
// around shadcn-vue's Carousel: previous and next by the buttons, the arrow keys or a swipe, a
// counter and the image's caption. `loop` (on by default) goes round from the last to the first.
import { computed, ref, watch } from 'vue'
import { DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogRoot, DialogTitle } from 'reka-ui'
import { IconChevronLeft, IconChevronRight, IconX } from '@tabler/icons-vue'
import { Button } from '../ui/button'
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from '../ui/carousel'
import type { LightboxImage } from '../../types'

const props = withDefaults(defineProps<{ images: LightboxImage[]; loop?: boolean }>(), { loop: true })
const index = defineModel<number | null>({ default: null })

const open = computed({
  get: () => index.value != null && index.value >= 0 && index.value < props.images.length,
  set: (value: boolean) => { if (!value) index.value = null }
})
const many = computed(() => props.images.length > 1)
const shown = computed(() => (open.value ? props.images[index.value!] : undefined))

const api = ref<CarouselApi>()
function init(value: CarouselApi) {
  api.value = value
  value?.on('select', () => { index.value = value.selectedScrollSnap() })
}
// The model can change from outside while it's open (a thumbnail clicked behind it, say).
watch(index, i => { if (i != null && api.value && api.value.selectedScrollSnap() !== i) api.value.scrollTo(i, true) })
watch(open, now => { if (!now) api.value = undefined })

function key(event: KeyboardEvent) {
  // The Carousel handles the arrows itself while focus is inside it.
  if (event.defaultPrevented) return
  if (event.key === 'ArrowRight') api.value?.scrollNext()
  else if (event.key === 'ArrowLeft') api.value?.scrollPrev()
  else return
  event.preventDefault()
}
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-50 bg-black/85 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
      <DialogContent data-slot="lightbox" class="fixed inset-0 z-50 flex flex-col items-center justify-center gap-3 p-4 outline-none sm:px-20"
        @keydown="key" @click.self="index = null">
        <DialogTitle class="sr-only">{{ shown?.alt || shown?.caption || 'Image' }}</DialogTitle>
        <DialogDescription v-if="many" class="sr-only">Image {{ index! + 1 }} of {{ images.length }}</DialogDescription>
        <Carousel class="w-full max-w-6xl" :opts="{ loop, startIndex: index ?? 0, duration: 20 }" @init-api="init">
          <CarouselContent class="-ml-0">
            <CarouselItem v-for="(image, i) in images" :key="image.src + i" class="flex items-center justify-center pl-0"
              @click.self="index = null">
              <img :src="image.src" :alt="image.alt ?? ''" class="max-h-[calc(100dvh-8rem)] max-w-full rounded-lg object-contain shadow-2xl" draggable="false">
            </CarouselItem>
          </CarouselContent>
        </Carousel>
        <div v-if="shown?.caption || many" class="flex items-baseline gap-3 text-sm text-white/90">
          <span v-if="many" class="text-white/60 tabular-nums">{{ index! + 1 }} / {{ images.length }}</span>
          <span v-if="shown?.caption">{{ shown.caption }}</span>
        </div>
        <DialogClose as-child>
          <Button variant="ghost" size="icon" class="absolute top-4 right-4 rounded-full bg-white/10 text-white hover:bg-white/20 hover:text-white" aria-label="Close">
            <IconX />
          </Button>
        </DialogClose>
        <template v-if="many">
          <Button variant="ghost" size="icon-lg" aria-label="Previous image" :disabled="!loop && index === 0"
            class="absolute bottom-4 left-4 rounded-full bg-white/10 text-white hover:bg-white/20 hover:text-white sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2"
            @click="api?.scrollPrev()"><IconChevronLeft /></Button>
          <Button variant="ghost" size="icon-lg" aria-label="Next image" :disabled="!loop && index === images.length - 1"
            class="absolute right-4 bottom-4 rounded-full bg-white/10 text-white hover:bg-white/20 hover:text-white sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2"
            @click="api?.scrollNext()"><IconChevronRight /></Button>
        </template>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
