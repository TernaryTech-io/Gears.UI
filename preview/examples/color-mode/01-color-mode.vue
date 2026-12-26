<!-- ColorModeButton chooses light, dark or the system's (it's at the top right of this site). useColorMode() gives the choice, the mode in use and toggle(); call it once at start-up to apply the saved choice. -->
<script setup lang="ts">
import { Button, ColorModeButton, useColorMode } from '@ternarytech-io/gears-ui'

const { preference, resolved, toggle } = useColorMode()
</script>

<template>
  <div class="flex flex-wrap items-center gap-4 text-sm">
    <ColorModeButton />
    <Button variant="outline" @click="toggle">Toggle</Button>
    <span class="text-muted-foreground">Chosen: {{ preference }} · in use: {{ resolved }}</span>
  </div>
</template>
