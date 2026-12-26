<script setup lang="ts">
// The element an item goes through: a RouterLink for `to`, an <a> for `href` (a new tab), else a
// button that runs `onSelect`. Used with `as-child` by the menu buttons.
import type { Target } from '../../../types'

defineProps<{ to?: Target; href?: string; onSelect?: () => void }>()
defineOptions({ inheritAttrs: false })
</script>

<template>
  <RouterLink v-if="to" :to="to" v-bind="$attrs"><slot /></RouterLink>
  <a v-else-if="href" :href="href" target="_blank" rel="noopener" v-bind="$attrs"><slot /></a>
  <button v-else type="button" v-bind="$attrs" @click="onSelect?.()"><slot /></button>
</template>
