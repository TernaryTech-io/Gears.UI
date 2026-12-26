<!-- AlertAction holds buttons at the end: an action, or a button that dismisses the alert. -->
<script setup lang="ts">
import { ref } from 'vue'
import { IconAlertTriangle, IconRefresh, IconX } from '@tabler/icons-vue'
import { Alert, AlertAction, AlertDescription, AlertTitle, Button } from '@ternarytech-io/gears-ui'

const shown = ref(true)
</script>

<template>
  <div class="space-y-3">
    <Alert variant="warning">
      <IconAlertTriangle />
      <AlertTitle>2 migrations are waiting</AlertTitle>
      <AlertDescription>Run them before the next build.</AlertDescription>
      <AlertAction><Button size="sm" variant="outline"><IconRefresh /> Run</Button></AlertAction>
    </Alert>
    <Alert v-if="shown">
      <AlertTitle>Welcome to the Studio</AlertTitle>
      <AlertDescription>Start by adding a model.</AlertDescription>
      <AlertAction>
        <Button size="icon-sm" variant="ghost" aria-label="Dismiss" @click="shown = false"><IconX /></Button>
      </AlertAction>
    </Alert>
    <Button v-else size="sm" variant="outline" @click="shown = true">Show it again</Button>
  </div>
</template>
