<!-- Spinner is an icon that turns; size and color it with classes. -->
<script setup lang="ts">
import { Badge, Button, Spinner } from '@ternarytech-io/gears-ui'
</script>

<template>
  <div class="flex flex-wrap items-center gap-4">
    <Spinner />
    <Spinner class="size-6 text-primary" />
    <Spinner class="size-8 text-muted-foreground" />
    <Button disabled><Spinner /> Building…</Button>
    <Badge variant="info"><Spinner /> Queued</Badge>
  </div>
</template>
