<!-- The Drawer, for phones: it comes up from the bottom and is dragged down to close. A form that's a Sheet on wide screens can be a Drawer on narrow ones. -->
<script setup lang="ts">
import { ref } from 'vue'
import {
  Button, Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger, RangeSlider
} from '@ternarytech-io/gears-ui'

const goal = ref(350)
</script>

<template>
  <Drawer>
    <DrawerTrigger as-child><Button variant="outline">Set a goal</Button></DrawerTrigger>
    <DrawerContent>
      <div class="mx-auto w-full max-w-sm">
        <DrawerHeader>
          <DrawerTitle>Daily goal</DrawerTitle>
          <DrawerDescription>Calories to burn each day.</DrawerDescription>
        </DrawerHeader>
        <div class="grid gap-4 p-4">
          <div class="text-center text-5xl font-semibold tabular-nums">{{ goal }}</div>
          <RangeSlider v-model="goal" :min="100" :max="800" :step="10" />
        </div>
        <DrawerFooter>
          <DrawerClose as-child><Button>Save</Button></DrawerClose>
          <DrawerClose as-child><Button variant="outline">Cancel</Button></DrawerClose>
        </DrawerFooter>
      </div>
    </DrawerContent>
  </Drawer>
</template>
