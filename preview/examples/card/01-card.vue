<!-- A header (title, description, an action), content and a footer. `size="sm"` tightens it. -->
<script setup lang="ts">
import { IconDots, IconPlus } from '@tabler/icons-vue'
import { Button, Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@ternarytech-io/gears-ui'
</script>

<template>
  <div class="grid gap-4 md:grid-cols-2">
    <Card>
      <CardHeader>
        <CardTitle>Models</CardTitle>
        <CardDescription>Online Shop</CardDescription>
        <CardAction><Button size="icon-sm" variant="ghost" aria-label="More"><IconDots /></Button></CardAction>
      </CardHeader>
      <CardContent class="text-sm text-muted-foreground">Products, Orders and Customers, with 42 properties.</CardContent>
      <CardFooter><Button><IconPlus /> New model</Button></CardFooter>
    </Card>
    <Card size="sm">
      <CardHeader>
        <CardTitle>Small</CardTitle>
        <CardDescription>For panels and lists of cards.</CardDescription>
      </CardHeader>
      <CardContent class="text-sm text-muted-foreground">Less padding, the same parts.</CardContent>
    </Card>
  </div>
</template>
