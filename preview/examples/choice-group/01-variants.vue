<!-- One choice from a few, all shown: a `list` of radios, `cards` with descriptions (shadcn-vue's choice cards), or `tiles` judged by eye, whose `preview` slot draws each. -->
<script setup lang="ts">
import { ref } from 'vue'
import { IconBrandDocker, IconDatabase, IconServer } from '@tabler/icons-vue'
import { ChoiceGroup, type SelectOption } from '@ternarytech-io/gears-ui'

const plan = ref('monthly')
const databases: SelectOption<string>[] = [
  { label: 'SQLite', value: 'sqlite', icon: IconDatabase, description: 'A file beside the server. Nothing to set up.' },
  { label: 'PostgreSQL', value: 'postgres', icon: IconServer, description: 'A database server of your own, for production.' },
  { label: 'In a container', value: 'docker', icon: IconBrandDocker, description: 'PostgreSQL started with the server.' }
]
const database = ref('sqlite')
const fonts = [
  { label: 'Figtree', value: 'figtree', family: "'Figtree Variable'" },
  { label: 'Noto Serif', value: 'noto-serif', family: "'Noto Serif Variable'" },
  { label: 'JetBrains Mono', value: 'jetbrains-mono', family: "'JetBrains Mono Variable'" }
]
const font = ref('figtree')
</script>

<template>
  <div class="grid gap-8">
    <ChoiceGroup v-model="plan" legend="Billing" orientation="horizontal" :items="[{ label: 'Monthly', value: 'monthly' }, { label: 'Yearly', value: 'yearly' }, { label: 'Never', value: 'never', disabled: true }]" />
    <ChoiceGroup v-model="database" legend="Database" variant="cards" :columns="3" :items="databases" />
    <ChoiceGroup v-model="font" legend="Font" variant="tiles" :items="fonts" class="max-w-md">
      <template #preview="{ item }">
        <span class="text-3xl" :style="{ fontFamily: fonts.find(f => f.value === item.value)?.family }">Aa</span>
      </template>
    </ChoiceGroup>
  </div>
</template>
