<!-- shadcn-vue's Input and Textarea, and Input Group (TFieldGroup in 0.x) for icons, text and buttons around a field. -->
<script setup lang="ts">
import { ref } from 'vue'
import { IconAt, IconSearch, IconSend } from '@tabler/icons-vue'
import { Input, InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText, Textarea } from '@ternarytech-io/gears-ui'

const search = ref('')
</script>

<template>
  <div class="grid max-w-md gap-4">
    <Input placeholder="Model name" />
    <Input disabled placeholder="Disabled" />
    <Input aria-invalid="true" model-value="not an email" />
    <InputGroup>
      <InputGroupAddon><IconSearch /></InputGroupAddon>
      <InputGroupInput v-model="search" placeholder="Search models" />
      <InputGroupAddon align="inline-end"><InputGroupText>{{ search.length }}</InputGroupText></InputGroupAddon>
    </InputGroup>
    <InputGroup>
      <InputGroupAddon><InputGroupText>https://</InputGroupText></InputGroupAddon>
      <InputGroupInput placeholder="gears.example.com" />
      <InputGroupAddon align="inline-end"><IconAt /></InputGroupAddon>
    </InputGroup>
    <Textarea placeholder="A description of the model" />
    <InputGroup>
      <InputGroupInput placeholder="Ask about this model…" />
      <InputGroupAddon align="inline-end"><InputGroupButton size="icon-xs" aria-label="Send"><IconSend /></InputGroupButton></InputGroupAddon>
    </InputGroup>
  </div>
</template>
