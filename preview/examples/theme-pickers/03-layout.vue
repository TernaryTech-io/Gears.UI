<!-- An app's layout: where the navigation is, how the left navigation looks, and how wide pages are, each drawn small. One component, for the setting it's given. -->
<script setup lang="ts">
import { ref } from 'vue'
import { FormField, ThemeLayoutPicker } from '@ternarytech-io/gears-ui'

const nav = ref('left')
const navVariant = ref('sidebar')
const container = ref('default')
</script>

<template>
  <div class="grid gap-6">
    <FormField label="Navigation" :description="`v-model: ${nav}`"><ThemeLayoutPicker v-model="nav" setting="nav" /></FormField>
    <FormField label="Navigation look" :description="`v-model: ${navVariant}`"><ThemeLayoutPicker v-model="navVariant" setting="navVariant" /></FormField>
    <FormField label="Page width" :description="`v-model: ${container}`"><ThemeLayoutPicker v-model="container" setting="container" /></FormField>
  </div>
</template>
