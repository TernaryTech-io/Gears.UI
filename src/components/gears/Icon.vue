<script setup lang="ts">
// A Tabler icon by name (`<Icon name="database" />`), for names that come from data: a page's or an
// app's saved icons, a `nav` array. It draws the same <svg> as the @tabler/icons-vue components
// (`stroke` and `size` too), so the sizing rules in Button, Badge and the rest apply to it. Until the
// icons' data has loaded (once, the first time any is shown), an empty <svg> of the same size holds
// its place. Old names that Tabler renamed still work. With a fixed icon, import it instead:
// `import { IconPlus } from '@tabler/icons-vue'`.
import { shallowRef, watch } from 'vue'
import { loadIcon, loadedIcon, type IconData } from '../../lib/icons'

const props = withDefaults(defineProps<{
  name: string
  size?: number | string
  stroke?: number | string
}>(), { size: 24, stroke: 2 })

const icon = shallowRef<IconData | undefined>(loadedIcon(props.name))

watch(() => props.name, async name => {
  const ready = loadedIcon(name)
  icon.value = ready
  if (ready) return
  const loaded = await loadIcon(name)
  if (props.name === name) icon.value = loaded
}, { immediate: true })
</script>

<template>
  <svg v-if="icon?.kind === 'filled'" xmlns="http://www.w3.org/2000/svg" :width="size" :height="size" viewBox="0 0 24 24"
    fill="currentColor" stroke="none" :class="['tabler-icon', `tabler-icon-${name}`]" aria-hidden="true">
    <component :is="tag" v-for="([tag, attrs], i) in icon.node" :key="i" v-bind="attrs" />
  </svg>
  <svg v-else xmlns="http://www.w3.org/2000/svg" :width="size" :height="size" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" :stroke-width="stroke" stroke-linecap="round" stroke-linejoin="round"
    :class="['tabler-icon', `tabler-icon-${name}`]" aria-hidden="true" :data-icon-pending="icon ? undefined : ''">
    <template v-if="icon">
      <component :is="tag" v-for="([tag, attrs], i) in icon.node" :key="i" v-bind="attrs" />
    </template>
  </svg>
</template>
