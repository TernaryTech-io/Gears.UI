<!-- A dialog over the page, opened with v-model:open or a Dialog Trigger. Its size is a class on Dialog Content (`sm:max-w-lg`); the header, a scrolling body and the footer are its parts. Escape, the backdrop and the close button close it. -->
<script setup lang="ts">
import { ref } from 'vue'
import {
  Button, Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, FormField, Input
} from '@ternarytech-io/gears-ui'

const name = ref('Orders')
const open = ref(false)
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <Dialog>
      <DialogTrigger as-child><Button variant="outline">Rename</Button></DialogTrigger>
      <DialogContent class="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Rename the app</DialogTitle>
          <DialogDescription>The new name shows in the navigation and the browser's tab.</DialogDescription>
        </DialogHeader>
        <FormField label="Name"><Input v-model="name" /></FormField>
        <DialogFooter>
          <DialogClose as-child><Button variant="outline">Cancel</Button></DialogClose>
          <DialogClose as-child><Button>Save</Button></DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    <Button variant="outline" @click="open = true">Terms (long)</Button>
    <Dialog v-model:open="open">
      <DialogContent class="max-h-[85dvh] grid-rows-[auto_1fr_auto] sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Terms of use</DialogTitle>
          <DialogDescription>The body scrolls; the header and footer stay.</DialogDescription>
        </DialogHeader>
        <div class="-mx-6 overflow-y-auto px-6 text-sm text-muted-foreground">
          <p v-for="i in 20" :key="i" class="mb-3">Paragraph {{ i }}. The service is provided as is. You keep what you put in it, and you can take it out at any time.</p>
        </div>
        <DialogFooter><Button @click="open = false">I agree</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
