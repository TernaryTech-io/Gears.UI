<!-- A panel that slides in from an edge (`side`: right, left, top or bottom), for details or a form beside the page. -->
<script setup lang="ts">
import {
  Button, FormField, Input, Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger, Textarea
} from '@ternarytech-io/gears-ui'

const sides = ['right', 'left', 'top', 'bottom'] as const
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <Sheet v-for="side in sides" :key="side">
      <SheetTrigger as-child><Button variant="outline" class="capitalize">{{ side }}</Button></SheetTrigger>
      <SheetContent :side="side">
        <SheetHeader>
          <SheetTitle>New order</SheetTitle>
          <SheetDescription>From the {{ side }}.</SheetDescription>
        </SheetHeader>
        <div class="grid gap-4 px-6">
          <FormField label="Customer"><Input placeholder="Ada Lovelace" /></FormField>
          <FormField label="Notes"><Textarea /></FormField>
        </div>
        <SheetFooter>
          <SheetClose as-child><Button>Create</Button></SheetClose>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  </div>
</template>
