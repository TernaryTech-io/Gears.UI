<!-- Buttons joined in a row, with text and separators; or down, in a column. -->
<script setup lang="ts">
import { IconAlignCenter, IconAlignLeft, IconAlignRight, IconChevronDown, IconMinus, IconPlus } from '@tabler/icons-vue'
import { Button, ButtonGroup, ButtonGroupSeparator, ButtonGroupText } from '@ternarytech-io/gears-ui'
</script>

<template>
  <div class="flex flex-wrap items-start gap-6">
    <ButtonGroup>
      <Button variant="outline">Archive</Button>
      <Button variant="outline">Report</Button>
      <Button variant="outline">Snooze</Button>
    </ButtonGroup>
    <ButtonGroup>
      <Button variant="outline" size="icon" aria-label="Left"><IconAlignLeft /></Button>
      <Button variant="outline" size="icon" aria-label="Center"><IconAlignCenter /></Button>
      <Button variant="outline" size="icon" aria-label="Right"><IconAlignRight /></Button>
    </ButtonGroup>
    <ButtonGroup>
      <ButtonGroupText>Environment</ButtonGroupText>
      <Button variant="outline">Production <IconChevronDown /></Button>
    </ButtonGroup>
    <ButtonGroup>
      <Button>Deploy</Button>
      <ButtonGroupSeparator />
      <Button size="icon" aria-label="More"><IconChevronDown /></Button>
    </ButtonGroup>
    <ButtonGroup orientation="vertical">
      <Button variant="outline" size="icon" aria-label="Zoom in"><IconPlus /></Button>
      <Button variant="outline" size="icon" aria-label="Zoom out"><IconMinus /></Button>
    </ButtonGroup>
  </div>
</template>
