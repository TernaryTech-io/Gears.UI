<!-- Short notices, from anywhere: `useToast().add({ title, description, color, icon })`, shown by the app's Toaster (shadcn-vue's Sonner) at one place. They close after `duration` milliseconds (5 seconds; 0 keeps one until it's closed); `remove(id)` and `clear()` close them from code. -->
<script setup lang="ts">
import { ref } from 'vue'
import { Button, useToast } from '@ternarytech-io/gears-ui'

const { add, remove, clear } = useToast()
const kept = ref<number>()
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <Button variant="outline" @click="add({ title: 'Saved.' })">Plain</Button>
    <Button variant="outline" @click="add({ title: 'Order shipped', description: 'It arrives on Thursday.', color: 'success' })">Success</Button>
    <Button variant="outline" @click="add({ title: 'Running low', description: 'Three left in stock.', color: 'warning' })">Warning</Button>
    <Button variant="outline" @click="add({ title: 'Couldn\'t save', description: 'The server didn\'t answer.', color: 'error' })">Error</Button>
    <Button variant="outline" @click="add({ title: 'New version', description: 'Reload to get it.', color: 'info' })">Info</Button>
    <Button variant="outline" @click="kept = add({ title: 'Uploading…', description: 'Stays until it\'s closed.', duration: 0 })">Kept</Button>
    <Button variant="ghost" :disabled="!kept" @click="kept && remove(kept); kept = undefined">Close the kept one</Button>
    <Button variant="ghost" @click="clear()">Close all</Button>
  </div>
</template>
