<!-- A choice from data: plain values, or { label, value, group, description, icon } objects; values keep their type. Plain, it's shadcn-vue's Select; `searchable` and `multiple` make it a Combobox. `clearable` goes back to nothing. -->
<script setup lang="ts">
import { ref } from 'vue'
import { IconBrandGithub, IconDatabase, IconMail } from '@tabler/icons-vue'
import { SelectMenu, type SelectOption } from '@ternarytech-io/gears-ui'

const sizes = [{ label: 'Small', value: 1 }, { label: 'Medium', value: 2 }, { label: 'Large', value: 3 }]
const size = ref<number | null>(2)
const connectors: SelectOption<string>[] = [
  { label: 'PostgreSQL', value: 'postgres', icon: IconDatabase, group: 'Databases', description: 'Tables and views' },
  { label: 'SQL Server', value: 'mssql', icon: IconDatabase, group: 'Databases' },
  { label: 'GitHub', value: 'github', icon: IconBrandGithub, group: 'Services', description: 'Repositories and issues' },
  { label: 'Email', value: 'smtp', icon: IconMail, group: 'Services' }
]
const connector = ref<string | null>(null)
const tags = ref<string[]>(['orders', 'customers'])
const tagItems = ['orders', 'customers', 'products', 'invoices', 'shipping', 'returns', 'reports']
</script>

<template>
  <div class="grid max-w-md gap-4">
    <SelectMenu v-model="size" :items="sizes" />
    <SelectMenu v-model="connector" :items="connectors" searchable clearable placeholder="Choose a connector" />
    <SelectMenu v-model="tags" :items="tagItems" multiple searchable clearable placeholder="Tags" />
    <p class="text-sm text-muted-foreground">size {{ size }} ({{ typeof size }}) · {{ connector ?? 'no connector' }} · {{ tags.join(', ') || 'no tags' }}</p>
  </div>
</template>
