<script setup lang="ts">
// Shows its content at a screen's width (`width`, in pixels), scaled down to fit: a preview of a
// whole page, such as an application's layout, in a smaller space. It fills its parent's height;
// the content scrolls inside it, and fixed or sticky parts stay inside the frame. The slot gets `scale`.
import { computed, ref } from 'vue'
import { useElementSize } from '@vueuse/core'
import { provideContained } from '../../lib/shell'

const props = withDefaults(defineProps<{ width?: number }>(), { width: 1440 })

provideContained()

const frame = ref<HTMLElement>()
const size = useElementSize(frame)

// Never larger than life.
const scale = computed(() => size.width.value ? Math.min(1, size.width.value / props.width) : 1)
const screen = computed(() => ({
  width: `${props.width}px`,
  height: `${size.height.value / scale.value}px`,
  transform: `scale(${scale.value})`
}))
</script>

<template>
  <div ref="frame" class="relative size-full overflow-hidden">
    <div class="absolute top-0 left-0 origin-top-left" :style="screen">
      <!-- The transform makes this the box that fixed parts are placed in. -->
      <div class="size-full transform-[translateZ(0)] overflow-auto">
        <slot :scale="scale" />
      </div>
    </div>
  </div>
</template>
