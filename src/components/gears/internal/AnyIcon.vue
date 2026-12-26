<script setup lang="ts">
// An IconRef: a Tabler icon's name (drawn by Icon) or an icon component.
import Icon from '../Icon.vue'
import type { IconRef } from '../../../types'

defineProps<{ icon: IconRef }>()
</script>

<template>
  <Icon v-if="typeof icon === 'string'" :name="icon" />
  <component :is="icon" v-else />
</template>
