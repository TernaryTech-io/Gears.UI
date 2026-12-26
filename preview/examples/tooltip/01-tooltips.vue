<!-- On hover and focus, on any side. The app wraps everything in one TooltipProvider (this site does, in its App.vue). -->
<script setup lang="ts">
import { IconCopy, IconDownload, IconTrash } from '@tabler/icons-vue'
import { Button, Kbd, Tooltip, TooltipContent, TooltipTrigger } from '@ternarytech-io/gears-ui'
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <Tooltip>
      <TooltipTrigger as-child><Button variant="outline" size="icon" aria-label="Copy"><IconCopy /></Button></TooltipTrigger>
      <TooltipContent>Copy</TooltipContent>
    </Tooltip>
    <Tooltip>
      <TooltipTrigger as-child><Button variant="outline" size="icon" aria-label="Download"><IconDownload /></Button></TooltipTrigger>
      <TooltipContent side="bottom">Download <Kbd>Ctrl</Kbd><Kbd>S</Kbd></TooltipContent>
    </Tooltip>
    <Tooltip>
      <TooltipTrigger as-child><Button variant="destructive" size="icon" aria-label="Delete"><IconTrash /></Button></TooltipTrigger>
      <TooltipContent side="right">Delete the model and its data</TooltipContent>
    </Tooltip>
  </div>
</template>
