<!-- Views of one thing, a tab each: shadcn-vue's Tabs, in its default (a pill) and `line` variants. -->
<script setup lang="ts">
import { IconBraces, IconDatabase, IconListDetails } from '@tabler/icons-vue'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@ternarytech-io/gears-ui'
</script>

<template>
  <div class="space-y-8">
    <Tabs default-value="fields" class="max-w-lg">
      <TabsList>
        <TabsTrigger value="fields"><IconListDetails />Fields</TabsTrigger>
        <TabsTrigger value="data"><IconDatabase />Data</TabsTrigger>
        <TabsTrigger value="api"><IconBraces />API</TabsTrigger>
      </TabsList>
      <TabsContent value="fields" class="text-sm text-muted-foreground">Name, email, joined, and five more.</TabsContent>
      <TabsContent value="data" class="text-sm text-muted-foreground">1,204 customers.</TabsContent>
      <TabsContent value="api" class="text-sm text-muted-foreground">GET, POST, PUT and DELETE at /api/customers.</TabsContent>
    </Tabs>
    <Tabs default-value="overview" class="max-w-lg">
      <TabsList variant="line">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="builds">Builds</TabsTrigger>
        <TabsTrigger value="logs">Logs</TabsTrigger>
        <TabsTrigger value="settings" disabled>Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="overview" class="text-sm text-muted-foreground">The application at a glance.</TabsContent>
      <TabsContent value="builds" class="text-sm text-muted-foreground">The last builds and their state.</TabsContent>
      <TabsContent value="logs" class="text-sm text-muted-foreground">What the server wrote.</TabsContent>
    </Tabs>
  </div>
</template>
