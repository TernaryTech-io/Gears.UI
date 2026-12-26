<script setup lang="ts">
// Applies an app's theme (ThemeSettings) to what's inside it: its accent, base grays, font, corners,
// density and, when set, light or dark. Its own background and text take the theme's colors.
//
// Dialogs, sheets, menus, selects, popovers and tooltips are put at the page's end (portaled), so
// they'd be outside the scope and take the page's theme. The scope keeps a layer at the end of
// <body> with the same theme, and tells Reka UI (ConfigProvider's teleportTo) to put them there.
// The layer is `display: contents`: it draws nothing, and what's in it is placed as before.
import { computed, ref } from 'vue'
import { ConfigProvider, injectConfigProviderContext } from 'reka-ui'
import { themeAttributes, type ThemeSettings } from '../../theme'

const props = withDefaults(defineProps<{ theme: ThemeSettings; as?: string }>(), { as: 'div' })

const attributes = computed(() => themeAttributes(props.theme))
// The page's own settings, if it has a ConfigProvider, are kept: only where things go changes.
const parent = injectConfigProviderContext(null)
const layer = ref<HTMLElement>()
</script>

<template>
  <component :is="as" v-bind="attributes" class="bg-background font-sans text-foreground" data-slot="theme-scope">
    <ConfigProvider :teleport-to="layer" :dir="parent?.dir?.value" :locale="parent?.locale?.value" :scroll-body="parent?.scrollBody?.value ?? true"
      :nonce="parent?.nonce?.value" :use-id="parent?.useId">
      <slot />
    </ConfigProvider>
    <Teleport to="body">
      <div ref="layer" v-bind="attributes" class="contents font-sans text-foreground" data-slot="theme-scope-layer" />
    </Teleport>
  </component>
</template>
