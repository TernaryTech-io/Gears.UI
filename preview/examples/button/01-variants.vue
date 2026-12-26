<!-- The six variants. Icons go inside, as Tabler icon components. -->
<script setup lang="ts">
import { IconPlus, IconTrash } from '@tabler/icons-vue'
import { Button } from '@ternarytech-io/gears-ui'
</script>

<template>
  <div class="flex flex-wrap items-center gap-2">
    <Button><IconPlus /> New model</Button>
    <Button variant="secondary">Secondary</Button>
    <Button variant="outline">Outline</Button>
    <Button variant="ghost">Ghost</Button>
    <Button variant="destructive"><IconTrash /> Delete</Button>
    <Button variant="link">Link</Button>
  </div>
</template>
