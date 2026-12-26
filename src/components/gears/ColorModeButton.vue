<script setup lang="ts">
// Light, dark or the system's theme, from a menu. The button shows the theme in use.
import { IconCheck, IconDeviceDesktop, IconMoon, IconSun } from '@tabler/icons-vue'
import { Button } from '../ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu'
import { useColorMode, type ColorMode } from '../../composables/useColorMode'

const { preference, isDark } = useColorMode()

const modes: { value: ColorMode, label: string, icon: object }[] = [
  { value: 'light', label: 'Light', icon: IconSun },
  { value: 'dark', label: 'Dark', icon: IconMoon },
  { value: 'system', label: 'System', icon: IconDeviceDesktop }
]
</script>

<template>
  <DropdownMenu>
    <DropdownMenuTrigger as-child>
      <Button variant="ghost" size="icon" aria-label="Theme">
        <IconMoon v-if="isDark" />
        <IconSun v-else />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end">
      <DropdownMenuItem v-for="mode in modes" :key="mode.value" @select="preference = mode.value">
        <component :is="mode.icon" />
        {{ mode.label }}
        <IconCheck v-if="preference === mode.value" class="ml-auto" />
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
</template>
