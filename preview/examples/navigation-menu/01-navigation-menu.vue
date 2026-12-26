<!-- Links across a bar, with menus that open under them: shadcn-vue's NavigationMenu. AppLayout's top navigation is built on it. -->
<script setup lang="ts">
import { IconApi, IconDatabase, IconLayout } from '@tabler/icons-vue'
import {
  NavigationMenu, NavigationMenuContent, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuTrigger,
  navigationMenuTriggerStyle
} from '@ternarytech-io/gears-ui'

const build = [
  { title: 'Models', icon: IconDatabase, description: 'The data the application keeps.' },
  { title: 'Pages', icon: IconLayout, description: 'What people see, laid out.' },
  { title: 'APIs', icon: IconApi, description: 'Endpoints for other systems.' }
]
</script>

<template>
  <NavigationMenu>
    <NavigationMenuList>
      <NavigationMenuItem>
        <NavigationMenuTrigger>Build</NavigationMenuTrigger>
        <NavigationMenuContent>
          <ul class="grid w-96 gap-1">
            <li v-for="item in build" :key="item.title">
              <NavigationMenuLink href="#" class="flex-row items-start gap-3" @click.prevent>
                <component :is="item.icon" class="mt-0.5" />
                <div>
                  <div class="font-medium">{{ item.title }}</div>
                  <p class="text-muted-foreground">{{ item.description }}</p>
                </div>
              </NavigationMenuLink>
            </li>
          </ul>
        </NavigationMenuContent>
      </NavigationMenuItem>
      <NavigationMenuItem>
        <NavigationMenuLink href="#" :class="navigationMenuTriggerStyle()" @click.prevent>Deploy</NavigationMenuLink>
      </NavigationMenuItem>
      <NavigationMenuItem>
        <NavigationMenuLink href="#" :class="navigationMenuTriggerStyle()" @click.prevent>Docs</NavigationMenuLink>
      </NavigationMenuItem>
    </NavigationMenuList>
  </NavigationMenu>
</template>
