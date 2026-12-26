<!-- A list that's always shown, to choose one or (`multiple`) several, on Reka UI's Listbox: arrows, Home and End move, Space or Enter chooses. `searchable` adds a search. -->
<script setup lang="ts">
import { ref } from 'vue'
import { ListBox } from '@ternarytech-io/gears-ui'

const zones = [
  { label: 'Berlin', value: 'Europe/Berlin', group: 'Europe' }, { label: 'London', value: 'Europe/London', group: 'Europe' },
  { label: 'Paris', value: 'Europe/Paris', group: 'Europe' }, { label: 'New York', value: 'America/New_York', group: 'America' },
  { label: 'Chicago', value: 'America/Chicago', group: 'America' }, { label: 'Tokyo', value: 'Asia/Tokyo', group: 'Asia' }
]
const zone = ref<string | null>('Europe/Berlin')
const fields = ref<string[]>(['name', 'email'])
</script>

<template>
  <div class="grid max-w-2xl gap-4 sm:grid-cols-2">
    <div class="grid gap-2">
      <ListBox v-model="zone" :items="zones" searchable label="Time zone" height="12rem" />
      <p class="text-sm text-muted-foreground">{{ zone ?? 'None' }}</p>
    </div>
    <div class="grid gap-2">
      <ListBox v-model="fields" :items="['name', 'email', 'phone', 'joined', 'orders']" multiple label="Fields" height="12rem" />
      <p class="text-sm text-muted-foreground">{{ fields.join(', ') || 'None' }}</p>
    </div>
  </div>
</template>
