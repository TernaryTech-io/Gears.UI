<!-- With `filter` off, the caller searches (v-model:search), shows `loading` meanwhile, and passes what it found; the chosen ones keep their labels. -->
<script setup lang="ts">
import { ref, watch } from 'vue'
import { SelectMenu, type SelectOption } from '@ternarytech-io/gears-ui'

const people = ['Ada Lovelace', 'Alan Turing', 'Grace Hopper', 'Edsger Dijkstra', 'Barbara Liskov', 'Donald Knuth', 'Margaret Hamilton']
const search = ref('')
const loading = ref(false)
const found = ref<SelectOption<string>[]>([])
const chosen = ref<string[]>([])
let timer: ReturnType<typeof setTimeout>
watch(search, term => {
  loading.value = true
  clearTimeout(timer)
  timer = setTimeout(() => {
    found.value = people.filter(p => p.toLowerCase().includes(term.toLowerCase())).map(p => ({ label: p, value: p.split(' ')[1]!.toLowerCase() }))
    loading.value = false
  }, 400)
}, { immediate: true })
</script>

<template>
  <div class="grid max-w-md gap-2">
    <SelectMenu v-model="chosen" v-model:search="search" :items="found" :filter="false" :loading="loading" multiple searchable placeholder="Add reviewers" />
    <p class="text-sm text-muted-foreground">{{ chosen.join(', ') || 'Nobody yet' }}</p>
  </div>
</template>
