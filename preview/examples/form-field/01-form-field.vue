<!-- A labelled field around one control: the label points at it, `hint` sits at the label's end, `description` under it, and `error` replaces the description and marks the control invalid. shadcn-vue's controls take the id and state from the slot (`v-bind="attrs"`); Gears' own pick them up by themselves. -->
<script setup lang="ts">
import { computed, ref } from 'vue'
import { FormField, Input, SelectMenu, Textarea } from '@ternarytech-io/gears-ui'

const name = ref('Online Shop')
const slug = ref('online shop')
const database = ref<string | null>(null)
const notes = ref('')
const slugError = computed(() => /^[a-z0-9-]+$/.test(slug.value) ? undefined : 'Only lowercase letters, digits and dashes')
</script>

<template>
  <div class="grid max-w-md gap-6">
    <FormField v-slot="{ attrs }" label="Name" required>
      <Input v-bind="attrs" v-model="name" />
    </FormField>
    <FormField v-slot="{ attrs }" label="Address" hint="gears.example.com/…" description="Where the application is served." :error="slugError">
      <Input v-bind="attrs" v-model="slug" />
    </FormField>
    <FormField label="Database" description="Where its data is kept." :error="database ? undefined : true">
      <SelectMenu v-model="database" :items="['SQLite', 'PostgreSQL', 'SQL Server', 'MySQL']" placeholder="Choose a database" />
    </FormField>
    <FormField v-slot="{ attrs }" label="Notes" hint="Optional">
      <Textarea v-bind="attrs" v-model="notes" placeholder="Anything the team should know" />
    </FormField>
  </div>
</template>
