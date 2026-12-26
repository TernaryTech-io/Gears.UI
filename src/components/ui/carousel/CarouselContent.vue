<script setup lang="ts">
// Gears edit: a function ref sets the carousel's element, for the CLI's `ref="carouselRef"` (the
// same at run time), which vue-tsc reads as carouselRef unused. Keep it when this file is
// overwritten by the shadcn-vue CLI.
import type { WithClassAsProps } from './interface'
import { cn } from 'cn'
import { useCarousel } from './useCarousel'

defineOptions({
  inheritAttrs: false,
})

const props = defineProps<WithClassAsProps>()

const carousel = useCarousel()
const { orientation } = carousel
</script>

<template>
  <div
    :ref="el => { carousel.carouselRef.value = el as HTMLElement }"
    data-slot="carousel-content"
    class="overflow-hidden"
  >
    <div
      :class="
        cn(
          'flex',
          orientation === 'horizontal' ? '-ml-4' : '-mt-4 flex-col',
          props.class,
        )"
      v-bind="$attrs"
    >
      <slot />
    </div>
  </div>
</template>
