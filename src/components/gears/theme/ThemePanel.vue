<script setup lang="ts">
// An app's whole theme, as shadcn-vue's "create" panel lays it out: a tile for each setting with its
// name, its current value and a swatch, opening the setting's picker. v-model is the ThemeSettings.
// `settings` picks which tiles show, and in what order (all of them by default).
import { computed } from 'vue'
import { IconChevronRight } from '@tabler/icons-vue'
import { cn } from 'cn'
import { Popover, PopoverContent, PopoverTrigger } from '../../ui/popover'
import { Switch } from '../../ui/switch'
import { ToggleGroup, ToggleGroupItem } from '../../ui/toggle-group'
import ThemeAccentPicker from './ThemeAccentPicker.vue'
import ThemeBasePicker from './ThemeBasePicker.vue'
import ThemeDensityPicker from './ThemeDensityPicker.vue'
import ThemeFontPicker from './ThemeFontPicker.vue'
import ThemeLayoutPicker from './ThemeLayoutPicker.vue'
import ThemeRadiusPicker from './ThemeRadiusPicker.vue'
import ColorPicker from '../ColorPicker.vue'
import {
  defaultTheme, isCustomAccent, themeAccents, themeAccentSwatches, themeBases, themeBaseSwatches, themeContainers, themeDensities, themeFonts,
  themeNavVariants, themeNavs, themeRadii, type ThemeSettings
} from '../../../theme'

type Setting = 'accent' | 'base' | 'font' | 'radius' | 'density' | 'mode' | 'nav' | 'navVariant' | 'navFoldable' | 'container' | 'navColor'
const props = withDefaults(defineProps<{ settings?: Setting[]; disabled?: boolean }>(), {
  settings: () => ['accent', 'base', 'font', 'radius', 'density', 'mode', 'nav', 'navVariant', 'navFoldable', 'container', 'navColor']
})
const model = defineModel<ThemeSettings>({ default: () => ({}) })
const set = <K extends keyof ThemeSettings>(key: K, value: ThemeSettings[K]) => { model.value = { ...model.value, [key]: value } }

const t = computed(() => ({ ...defaultTheme, ...model.value }))
const labelOf = (list: readonly { value: string; label: string }[], value: unknown) => list.find(o => o.value === value)?.label ?? String(value ?? '')
const tiles = computed(() => props.settings.filter(s => !(s === 'navVariant' || s === 'navFoldable') || model.value.nav !== 'top'))
const names: Record<Setting, string> = {
  accent: 'Accent', base: 'Base color', font: 'Font', radius: 'Corners', density: 'Density', mode: 'Light or dark', nav: 'Navigation',
  navVariant: 'Navigation look', navFoldable: 'Folds to icons', container: 'Page width', navColor: 'Navigation colors'
}
function value(setting: Setting): string {
  switch (setting) {
    case 'accent': return isCustomAccent(t.value.accent) ? t.value.accent : labelOf(themeAccents, t.value.accent)
    case 'base': return labelOf(themeBases, t.value.base)
    case 'font': return labelOf(themeFonts, t.value.font)
    case 'radius': return labelOf(themeRadii, t.value.radius)
    case 'density': return labelOf(themeDensities, t.value.density)
    case 'mode': return model.value.mode === 'dark' ? 'Dark' : model.value.mode === 'light' ? 'Light' : 'Follows the page'
    case 'nav': return labelOf(themeNavs, model.value.nav ?? 'left')
    case 'navVariant': return labelOf(themeNavVariants, model.value.navVariant ?? 'sidebar')
    case 'navFoldable': return model.value.navFoldable ? 'Yes' : 'No'
    case 'container': return labelOf(themeContainers, model.value.container ?? 'default')
    case 'navColor': return model.value.navColor || model.value.navText ? 'Own colors' : 'The theme\'s'
  }
}
const accentSwatch = computed(() => isCustomAccent(t.value.accent) ? t.value.accent : t.value.accent === 'neutral' ? 'var(--foreground)' : themeAccentSwatches[t.value.accent])
const fontFamily = computed(() => themeFonts.find(f => f.value === t.value.font)?.family)
</script>

<template>
  <div class="grid gap-2 sm:grid-cols-2">
    <template v-for="setting in tiles" :key="setting">
      <!-- An on/off setting is a switch in its tile. -->
      <label v-if="setting === 'navFoldable'" class="flex items-center gap-3 rounded-2xl bg-muted/50 px-4 py-3 ring-1 ring-border">
        <div class="grid flex-1 gap-0.5">
          <span class="text-xs text-muted-foreground">{{ names[setting] }}</span>
          <span class="text-sm font-medium">{{ value(setting) }}</span>
        </div>
        <Switch :model-value="!!model.navFoldable" :disabled="disabled" @update:model-value="set('navFoldable', $event)" />
      </label>
      <Popover v-else>
        <PopoverTrigger :disabled="disabled"
          :class="cn('flex items-center gap-3 rounded-2xl bg-muted/50 px-4 py-3 text-left ring-1 ring-border transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=open]:bg-muted disabled:opacity-50')">
          <div class="grid min-w-0 flex-1 gap-0.5">
            <span class="text-xs text-muted-foreground">{{ names[setting] }}</span>
            <span class="truncate text-sm font-medium" :style="setting === 'font' ? { fontFamily } : undefined">{{ value(setting) }}</span>
          </div>
          <span v-if="setting === 'accent'" class="size-5 shrink-0 rounded-full ring-1 ring-foreground/10" :style="{ background: accentSwatch }" />
          <span v-else-if="setting === 'base'" class="size-5 shrink-0 rounded-full ring-1 ring-foreground/10" :style="{ background: themeBaseSwatches[t.base] }" />
          <span v-else-if="setting === 'font'" class="shrink-0 text-lg" :style="{ fontFamily }">Aa</span>
          <span v-else-if="setting === 'radius'" class="size-5 shrink-0 border-t-2 border-l-2 border-foreground/60"
            :style="{ borderTopLeftRadius: `calc(${themeRadii.find(r => r.value === t.radius)?.size ?? '0.625rem'} * 1.6)` }" />
          <span v-else-if="setting === 'navColor' && (model.navColor || model.navText)" class="flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ring-1 ring-foreground/10"
            :style="{ background: model.navColor, color: model.navText }">A</span>
          <IconChevronRight v-else class="size-4 shrink-0 text-muted-foreground" />
        </PopoverTrigger>
        <PopoverContent align="start"
          :class="cn('max-h-(--reka-popover-content-available-height) overflow-y-auto p-4', setting === 'font' ? 'w-[min(36rem,calc(100vw-2rem))]' : ['density', 'nav', 'navVariant', 'container'].includes(setting) ? 'w-[26rem]' : 'w-80')">
          <div class="mb-3 text-sm font-medium">{{ names[setting] }}</div>
          <ThemeAccentPicker v-if="setting === 'accent'" :model-value="model.accent" @update:model-value="set('accent', $event)" />
          <ThemeBasePicker v-else-if="setting === 'base'" :model-value="model.base" @update:model-value="set('base', $event)" />
          <ThemeFontPicker v-else-if="setting === 'font'" :model-value="model.font" @update:model-value="set('font', $event)" />
          <ThemeRadiusPicker v-else-if="setting === 'radius'" :model-value="model.radius" @update:model-value="set('radius', $event)" />
          <ThemeDensityPicker v-else-if="setting === 'density'" :model-value="model.density" @update:model-value="set('density', $event)" />
          <ToggleGroup v-else-if="setting === 'mode'" :model-value="model.mode ?? 'page'" type="single" variant="outline" size="sm"
            @update:model-value="v => v && set('mode', v === 'page' ? undefined : v as 'light' | 'dark')">
            <ToggleGroupItem value="light">Light</ToggleGroupItem>
            <ToggleGroupItem value="dark">Dark</ToggleGroupItem>
            <ToggleGroupItem value="page">Follow the page</ToggleGroupItem>
          </ToggleGroup>
          <ThemeLayoutPicker v-else-if="setting === 'nav' || setting === 'navVariant' || setting === 'container'" :setting="setting"
            :model-value="model[setting]" @update:model-value="set(setting, $event as never)" />
          <div v-else-if="setting === 'navColor'" class="grid gap-3 text-sm">
            <label class="grid gap-1.5"><span class="text-muted-foreground">Background</span>
              <ColorPicker :model-value="model.navColor ?? null" placeholder="The theme's" @update:model-value="set('navColor', $event || undefined)" /></label>
            <label class="grid gap-1.5"><span class="text-muted-foreground">Text</span>
              <ColorPicker :model-value="model.navText ?? null" placeholder="The theme's" @update:model-value="set('navText', $event || undefined)" /></label>
          </div>
        </PopoverContent>
      </Popover>
    </template>
  </div>
</template>
