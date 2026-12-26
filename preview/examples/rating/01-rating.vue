<!-- A rating as stars, hearts or circles: click one to choose it, again to clear it (`clearable`); arrows, Home and End change it. `color` is any CSS color. -->
<script setup lang="ts">
import { ref } from 'vue'
import { Rating } from '@ternarytech-io/gears-ui'

const stars = ref<number | null>(4)
const hearts = ref<number | null>(2)
</script>

<template>
  <div class="grid gap-4">
    <div class="flex items-center gap-3"><Rating v-model="stars" clearable /><span class="text-sm text-muted-foreground">{{ stars ?? 'Not rated' }}</span></div>
    <Rating v-model="hearts" shape="heart" color="var(--destructive)" size="lg" />
    <Rating :model-value="3" shape="circle" size="sm" readonly />
  </div>
</template>
