<!-- Media, a title and a description, and actions: in a group, outlined or muted. -->
<script setup lang="ts">
import { IconChevronRight, IconDatabase, IconMail, IconPlug } from '@tabler/icons-vue'
import { Badge, Button, Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemMedia, ItemSeparator, ItemTitle } from '@ternarytech-io/gears-ui'

const connections = [
  { icon: IconDatabase, name: 'Orders database', detail: 'SQL Server · orders-prod', state: 'Connected' },
  { icon: IconMail, name: 'Mail', detail: 'SMTP · mail.example.com', state: 'Connected' },
  { icon: IconPlug, name: 'SharePoint', detail: 'Not signed in', state: 'Needs attention' }
]
</script>

<template>
  <div class="max-w-xl space-y-4">
    <ItemGroup class="rounded-xl border">
      <template v-for="(c, i) in connections" :key="c.name">
        <ItemSeparator v-if="i" />
        <Item>
          <ItemMedia variant="icon"><component :is="c.icon" /></ItemMedia>
          <ItemContent>
            <ItemTitle>{{ c.name }}</ItemTitle>
            <ItemDescription>{{ c.detail }}</ItemDescription>
          </ItemContent>
          <ItemActions>
            <Badge :variant="c.state === 'Connected' ? 'success' : 'warning'">{{ c.state }}</Badge>
            <Button size="icon-sm" variant="ghost" aria-label="Open"><IconChevronRight /></Button>
          </ItemActions>
        </Item>
      </template>
    </ItemGroup>
    <Item variant="muted" size="sm">
      <ItemContent><ItemTitle>Muted, small</ItemTitle></ItemContent>
      <ItemActions><Button size="sm" variant="outline">Open</Button></ItemActions>
    </Item>
  </div>
</template>
