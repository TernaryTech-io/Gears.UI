<!-- One image, such as a logo: ImageUpload checks it's `square` and between `min-size` and `max-size` pixels before taking it, and says why when it doesn't. v-model is the File, or the address of the current image. -->
<script setup lang="ts">
import { ref } from 'vue'
import { ImageUpload } from '@ternarytech-io/gears-ui'

const logo = ref<File | string | null>('/gears-logo.png')
</script>

<template>
  <ImageUpload v-model="logo" square :min-size="64" :max-size="2048" label="Square, 64 to 2,048 pixels a side" />
</template>
