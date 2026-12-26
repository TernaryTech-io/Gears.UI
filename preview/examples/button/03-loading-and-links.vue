<!-- Busy: a Spinner in place of the icon, and the button disabled. A link that looks like a button: `as-child` around a RouterLink or an <a>. -->
<script setup lang="ts">
import { ref } from 'vue'
import { IconArrowRight, IconDeviceFloppy } from '@tabler/icons-vue'
import { Button, Spinner } from '@ternarytech-io/gears-ui'

const saving = ref(false)
function save() {
  saving.value = true
  setTimeout(() => { saving.value = false }, 1500)
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <Button :disabled="saving" @click="save">
      <Spinner v-if="saving" />
      <IconDeviceFloppy v-else />
      {{ saving ? 'Saving…' : 'Save' }}
    </Button>
    <Button variant="outline" as-child>
      <RouterLink to="/foundations">Foundations <IconArrowRight /></RouterLink>
    </Button>
    <Button variant="link" as-child>
      <a href="https://www.shadcn-vue.com/docs/components/button" target="_blank">shadcn-vue's Button</a>
    </Button>
  </div>
</template>
