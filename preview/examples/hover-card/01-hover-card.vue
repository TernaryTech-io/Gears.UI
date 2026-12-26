<!-- More about a link, shown while it's hovered or focused. -->
<script setup lang="ts">
import { Avatar, AvatarFallback, Button, HoverCard, HoverCardContent, HoverCardTrigger } from '@ternarytech-io/gears-ui'
</script>

<template>
  <HoverCard>
    <HoverCardTrigger as-child><Button variant="link">@online-shop</Button></HoverCardTrigger>
    <HoverCardContent class="w-72">
      <div class="flex gap-3">
        <Avatar><AvatarFallback>OS</AvatarFallback></Avatar>
        <div class="space-y-1 text-sm">
          <div class="font-medium">Online Shop</div>
          <p class="text-muted-foreground">Products, orders and customers, with a storefront API.</p>
          <p class="text-xs text-muted-foreground">Built 2 hours ago</p>
        </div>
      </div>
    </HoverCardContent>
  </HoverCard>
</template>
