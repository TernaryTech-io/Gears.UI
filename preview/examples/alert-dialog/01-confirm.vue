<!-- A question that must be answered: the backdrop doesn't close it, and focus starts on Cancel. Alert Dialog Action runs the choice; `variant="destructive"` on it for one that can't be undone. -->
<script setup lang="ts">
import { ref } from 'vue'
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader,
  AlertDialogTitle, AlertDialogTrigger, Button
} from '@ternarytech-io/gears-ui'

const result = ref('Not asked yet')
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <AlertDialog>
      <AlertDialogTrigger as-child><Button variant="destructive">Delete the app</Button></AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Orders?</AlertDialogTitle>
          <AlertDialogDescription>Its pages, data and history go too. This can't be undone.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel @click="result = 'Kept'">Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" @click="result = 'Deleted'">Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    <span class="text-sm text-muted-foreground">{{ result }}</span>
  </div>
</template>
