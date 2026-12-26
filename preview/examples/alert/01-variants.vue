<!-- An icon, a title and a description; in the default look, destructive, and Gears' success, warning and info. -->
<script setup lang="ts">
import { IconAlertTriangle, IconCircleCheck, IconCircleX, IconInfoCircle, IconTerminal2 } from '@tabler/icons-vue'
import { Alert, AlertDescription, AlertTitle } from '@ternarytech-io/gears-ui'
</script>

<template>
  <div class="grid gap-3 md:grid-cols-2">
    <Alert>
      <IconTerminal2 />
      <AlertTitle>Builds run on the server</AlertTitle>
      <AlertDescription>Each environment builds its own copy of the project.</AlertDescription>
    </Alert>
    <Alert variant="success">
      <IconCircleCheck />
      <AlertTitle>Build succeeded</AlertTitle>
      <AlertDescription>Online Shop 1.4.2 is running in Production.</AlertDescription>
    </Alert>
    <Alert variant="warning">
      <IconAlertTriangle />
      <AlertTitle>The certificate expires in 9 days</AlertTitle>
      <AlertDescription>Renew it before 28 December, or sign-ins will fail.</AlertDescription>
    </Alert>
    <Alert variant="info">
      <IconInfoCircle />
      <AlertTitle>A new version is ready</AlertTitle>
      <AlertDescription>Gears 2.1 adds connectors for SharePoint.</AlertDescription>
    </Alert>
    <Alert variant="destructive" class="md:col-span-2">
      <IconCircleX />
      <AlertTitle>The database can't be reached</AlertTitle>
      <AlertDescription>Check the connection string in Settings, then try again.</AlertDescription>
    </Alert>
  </div>
</template>
