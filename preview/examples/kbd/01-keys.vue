<!-- Keys, alone or in a group, in text and in buttons. -->
<script setup lang="ts">
import { IconSearch } from '@tabler/icons-vue'
import { Button, Kbd, KbdGroup } from '@ternarytech-io/gears-ui'
</script>

<template>
  <div class="space-y-3 text-sm">
    <p>Press <KbdGroup><Kbd>Ctrl</Kbd><Kbd>K</Kbd></KbdGroup> to search, or <Kbd>Esc</Kbd> to close.</p>
    <Button variant="outline" class="w-64 justify-start text-muted-foreground">
      <IconSearch /> Search… <KbdGroup class="ml-auto"><Kbd>Ctrl</Kbd><Kbd>K</Kbd></KbdGroup>
    </Button>
  </div>
</template>
