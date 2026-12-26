<!-- FileView is the file alone, filling its box. A file it can't read, or has no preview for, offers its download. -->
<script setup lang="ts">
import { FileView } from '@ternarytech-io/gears-ui/viewers'
</script>

<template>
  <div class="grid gap-4 md:grid-cols-2">
    <FileView :file="{ name: 'expenses.csv', src: '/viewer/expenses.csv' }" :height="300" class="rounded-xl border" />
    <FileView :file="{ name: 'backup.bak', src: '/viewer/expenses.csv', size: 2493 }" :height="300" class="rounded-xl border" />
  </div>
</template>
