<!-- An icon, a title, what goes here, and the action that fills it. Inside a card, or on its own with a dashed border. -->
<script setup lang="ts">
import { IconBox, IconPlus, IconUpload } from '@tabler/icons-vue'
import { Button, Card, Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@ternarytech-io/gears-ui'
</script>

<template>
  <div class="grid gap-4 md:grid-cols-2">
    <Card>
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon"><IconBox /></EmptyMedia>
          <EmptyTitle>No models yet</EmptyTitle>
          <EmptyDescription>Models describe your data: products, orders, customers.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent><Button><IconPlus /> New model</Button></EmptyContent>
      </Empty>
    </Card>
    <Empty class="border border-dashed">
      <EmptyHeader>
        <EmptyMedia variant="icon"><IconUpload /></EmptyMedia>
        <EmptyTitle>No files</EmptyTitle>
        <EmptyDescription>Drop files here, or upload them.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent><Button variant="outline">Upload</Button></EmptyContent>
    </Empty>
  </div>
</template>
