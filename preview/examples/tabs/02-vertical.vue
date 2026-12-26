<!-- Down the side, for settings pages: `orientation="vertical"`. -->
<script setup lang="ts">
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@ternarytech-io/gears-ui'

const sections = ['General', 'Database', 'Email', 'Authentication']
</script>

<template>
  <Tabs default-value="General" orientation="vertical" class="max-w-lg">
    <TabsList variant="line">
      <TabsTrigger v-for="section in sections" :key="section" :value="section">{{ section }}</TabsTrigger>
    </TabsList>
    <TabsContent v-for="section in sections" :key="section" :value="section" class="text-sm text-muted-foreground">
      {{ section }} settings go here.
    </TabsContent>
  </Tabs>
</template>
