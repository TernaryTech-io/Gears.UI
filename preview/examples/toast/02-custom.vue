<!-- Any icon (a Tabler name or a component), `accent` for any CSS color on the icon and the edge, `onClick` to make it clickable, and `onClose` however it closes. -->
<script setup lang="ts">
import { ref } from 'vue'
import { Button, useToast } from '@ternarytech-io/gears-ui'

const { add } = useToast()
const log = ref<string[]>([])
function invite() {
  add({
    title: 'Ada invited you', description: 'Click to open the app.', icon: 'user-plus', accent: 'var(--chart-2)',
    onClick: () => log.value.unshift('clicked'), onClose: () => log.value.unshift('closed')
  })
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <Button variant="outline" @click="invite">Invite</Button>
    <Button variant="outline" @click="add({ title: 'Deployed', icon: 'rocket', accent: '#7c3aed' })">Custom accent</Button>
    <span class="text-sm text-muted-foreground">{{ log.join(', ') || 'Nothing yet' }}</span>
  </div>
</template>
