<!-- For checkboxes and radio items in a menu, Dropdown Menu's own parts. A Menubar is a row of them, for desktop-style apps. -->
<script setup lang="ts">
import { ref } from 'vue'
import {
  Button, DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem,
  DropdownMenuSeparator, DropdownMenuTrigger, Menubar, MenubarContent, MenubarItem, MenubarMenu, MenubarSeparator, MenubarShortcut, MenubarTrigger
} from '@ternarytech-io/gears-ui'

const statusBar = ref(true)
const panel = ref(false)
const position = ref('bottom')
</script>

<template>
  <div class="flex flex-wrap items-center gap-6">
    <DropdownMenu>
      <DropdownMenuTrigger as-child><Button variant="outline">View</Button></DropdownMenuTrigger>
      <DropdownMenuContent class="w-52" align="start">
        <DropdownMenuLabel>Show</DropdownMenuLabel>
        <DropdownMenuCheckboxItem v-model="statusBar">Status bar</DropdownMenuCheckboxItem>
        <DropdownMenuCheckboxItem v-model="panel">Panel</DropdownMenuCheckboxItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Panel position</DropdownMenuLabel>
        <DropdownMenuRadioGroup v-model="position">
          <DropdownMenuRadioItem value="top">Top</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="bottom">Bottom</DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="right">Right</DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
    <Menubar>
      <MenubarMenu>
        <MenubarTrigger>File</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>New tab <MenubarShortcut>Ctrl+T</MenubarShortcut></MenubarItem>
          <MenubarItem>New window <MenubarShortcut>Ctrl+N</MenubarShortcut></MenubarItem>
          <MenubarSeparator />
          <MenubarItem>Print… <MenubarShortcut>Ctrl+P</MenubarShortcut></MenubarItem>
        </MenubarContent>
      </MenubarMenu>
      <MenubarMenu>
        <MenubarTrigger>Edit</MenubarTrigger>
        <MenubarContent>
          <MenubarItem>Undo <MenubarShortcut>Ctrl+Z</MenubarShortcut></MenubarItem>
          <MenubarItem>Redo <MenubarShortcut>Ctrl+Y</MenubarShortcut></MenubarItem>
        </MenubarContent>
      </MenubarMenu>
    </Menubar>
    <span class="text-sm text-muted-foreground">status bar {{ statusBar ? 'on' : 'off' }}, panel {{ panel ? 'on' : 'off' }}, {{ position }}</span>
  </div>
</template>
