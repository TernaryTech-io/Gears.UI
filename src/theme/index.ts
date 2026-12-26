// An application's theme: its look (accent, base grays, font, corners, density, light or dark),
// which ThemeScope applies to what's inside it, and its layout (where the navigation is, how it
// looks, the page's width), which AppLayout applies. The base colors and accents are shadcn-vue's
// (src/styles/themes.css, generated); the rest is here.
import { themeAccentNames, themeAccentSwatches, themeBaseNames, themeBaseSwatches } from './themeData'

export { themeAccentNames, themeAccentSwatches, themeBaseNames, themeBaseSwatches }

export type ThemeAccentName = typeof themeAccentNames[number]
/** A named accent, or a custom color as #rrggbb. */
export type ThemeAccent = ThemeAccentName | `#${string}`
export type ThemeBase = typeof themeBaseNames[number]
export type ThemeFont = typeof themeFonts[number]['value']
export type ThemeRadius = typeof themeRadii[number]['value']
export type ThemeDensity = typeof themeDensities[number]['value']
export type ThemeNav = typeof themeNavs[number]['value']
export type ThemeNavVariant = typeof themeNavVariants[number]['value']
export type ThemeContainer = typeof themeContainers[number]['value']

export interface ThemeSettings {
  accent?: ThemeAccent
  base?: ThemeBase
  /** The font for text and headings. */
  font?: ThemeFont
  radius?: ThemeRadius
  density?: ThemeDensity
  /** Light or dark; unset follows the surrounding page. */
  mode?: 'light' | 'dark'
  // The rest is layout (AppLayout applies it).
  /** The navigation down the left (the default) or across the top. */
  nav?: ThemeNav
  /** Left navigation: whether it folds to icons. */
  navFoldable?: boolean
  /** Left navigation: shadcn-vue's sidebar variants (the default sidebar, floating, inset). */
  navVariant?: ThemeNavVariant
  /** Top navigation: whether it stays at the top as the page scrolls, and whether it floats apart from the edges. */
  navSticky?: boolean
  navFloating?: boolean
  /** The navigation's background and text colors (any CSS color, such as #1c3d6e); unset for the theme's own. The same in light and dark mode. */
  navColor?: string
  navText?: string
  /** The footer's background and text colors, likewise. */
  footerColor?: string
  footerText?: string
  /** The page's width: capped and centered, the full width, or the whole page in a centered box. */
  container?: ThemeContainer
}

export interface ThemeOption<T extends string> {
  value: T
  label: string
  description?: string
}

export const defaultTheme: Required<Pick<ThemeSettings, 'accent' | 'base' | 'font' | 'radius' | 'density'>> = {
  accent: 'blue', base: 'zinc', font: 'figtree', radius: 'default', density: 'comfortable'
}

const title = (name: string) => name.charAt(0).toUpperCase() + name.slice(1)

export const themeAccents: ThemeOption<ThemeAccentName>[] = themeAccentNames.map(value => ({ value, label: title(value) }))
export const themeBases: ThemeOption<ThemeBase>[] = themeBaseNames.map(value => ({ value, label: title(value) }))

// Self-hosted (fonts.css; Figtree and JetBrains Mono are in styles.css). The first is the default.
export const themeFonts = [
  { value: 'figtree', label: 'Figtree', family: "'Figtree Variable', sans-serif", kind: 'sans' },
  { value: 'inter', label: 'Inter', family: "'Inter Variable', sans-serif", kind: 'sans' },
  { value: 'geist', label: 'Geist', family: "'Geist Variable', sans-serif", kind: 'sans' },
  { value: 'noto-sans', label: 'Noto Sans', family: "'Noto Sans Variable', sans-serif", kind: 'sans' },
  { value: 'roboto', label: 'Roboto', family: "'Roboto Variable', sans-serif", kind: 'sans' },
  { value: 'public-sans', label: 'Public Sans', family: "'Public Sans Variable', sans-serif", kind: 'sans' },
  { value: 'dm-sans', label: 'DM Sans', family: "'DM Sans Variable', sans-serif", kind: 'sans' },
  { value: 'outfit', label: 'Outfit', family: "'Outfit Variable', sans-serif", kind: 'sans' },
  { value: 'noto-serif', label: 'Noto Serif', family: "'Noto Serif Variable', serif", kind: 'serif' },
  { value: 'lora', label: 'Lora', family: "'Lora Variable', serif", kind: 'serif' },
  { value: 'merriweather', label: 'Merriweather', family: "'Merriweather Variable', serif", kind: 'serif' },
  { value: 'jetbrains-mono', label: 'JetBrains Mono', family: "'JetBrains Mono Variable', monospace", kind: 'mono' },
  { value: 'geist-mono', label: 'Geist Mono', family: "'Geist Mono Variable', monospace", kind: 'mono' }
] as const

// shadcn-vue's radius choices (its "medium" is the same as default, so it's left out).
export const themeRadii = [
  { value: 'none', label: 'None', size: '0' },
  { value: 'small', label: 'Small', size: '0.45rem' },
  { value: 'default', label: 'Default', size: '0.625rem' },
  { value: 'large', label: 'Large', size: '0.875rem' }
] as const

export const themeDensities = [
  { value: 'compact', label: 'Compact', description: 'Like shadcn-vue\'s Mira style' },
  { value: 'comfortable', label: 'Comfortable', description: 'Maia, the default' },
  { value: 'spacious', label: 'Spacious', description: 'Like shadcn-vue\'s Sera style' }
] as const

export const themeNavs = [
  { value: 'left', label: 'Left' },
  { value: 'top', label: 'Top' }
] as const

export const themeNavVariants = [
  { value: 'sidebar', label: 'Sidebar', description: 'At the window\'s edge' },
  { value: 'floating', label: 'Floating', description: 'Apart from the edges, in a card' },
  { value: 'inset', label: 'Inset', description: 'The page in a card beside it' }
] as const

export const themeContainers = [
  { value: 'default', label: 'Default', description: 'The content capped and centered' },
  { value: 'fluid', label: 'Fluid', description: 'The full width' },
  { value: 'boxed', label: 'Boxed', description: 'The whole page in a centered box' }
] as const

const includes = <T extends string>(list: readonly T[], value: unknown): value is T => list.includes(value as T)

/** Whether an accent is a custom color (#rrggbb) rather than a named one. */
export const isCustomAccent = (accent: string | undefined): accent is `#${string}` => !!accent && /^#[0-9a-f]{6}$/i.test(accent)

// Gears UI 0.x saved Tabler's names: its accents (azure has no shadcn-vue counterpart; sky is
// nearest), fonts by kind, and radii on Tabler's scale (0, 2, 4, 6, 8 and 16px).
const oldAccents: Record<string, ThemeAccentName> = { azure: 'sky' }
const oldFonts: Record<string, ThemeFont> = { 'sans-serif': 'figtree', serif: 'noto-serif', monospace: 'jetbrains-mono', comic: 'figtree' }
const oldRadii: Record<string, ThemeRadius> = { '0': 'none', '0.5': 'small', '1': 'small', '1.5': 'default', '2': 'default', '2.5': 'large' }

const layoutFlags = ['navFoldable', 'navSticky', 'navFloating'] as const
const layoutColors = ['navColor', 'navText', 'footerColor', 'footerText'] as const
const themeKeys = ['accent', 'base', 'font', 'radius', 'density', 'mode', 'nav', 'navVariant', 'container', ...layoutFlags, ...layoutColors]

/**
 * A saved theme with every value one this version knows: 0.x's values mapped to their nearest, and
 * anything unknown left out (so the default applies). Other properties are kept as they are.
 */
export function normalizeTheme<T extends Record<string, unknown>>(saved: T): T & ThemeSettings {
  const theme: Record<string, unknown> = { ...saved }
  const { accent, base, font, radius, density, mode } = saved

  const named = typeof accent === 'string' ? oldAccents[accent] ?? accent : undefined
  theme.accent = includes(themeAccentNames, named) || isCustomAccent(named) ? named : undefined
  theme.base = includes(themeBaseNames, base) ? base : undefined
  const fontName = typeof font === 'string' ? oldFonts[font] ?? font : undefined
  theme.font = themeFonts.some(f => f.value === fontName) ? fontName : undefined
  const radiusName = typeof radius === 'string' ? oldRadii[radius] ?? radius : undefined
  theme.radius = themeRadii.some(r => r.value === radiusName) ? radiusName : undefined
  theme.density = themeDensities.some(d => d.value === density) ? density : undefined
  theme.mode = mode === 'light' || mode === 'dark' ? mode : undefined

  const { nav, navVariant, container } = saved
  theme.nav = themeNavs.some(n => n.value === nav) ? nav : undefined
  theme.navVariant = themeNavVariants.some(v => v.value === navVariant) ? navVariant : undefined
  theme.container = themeContainers.some(c => c.value === container) ? container : undefined
  for (const key of layoutFlags) theme[key] = typeof saved[key] === 'boolean' ? saved[key] : undefined
  for (const key of layoutColors) theme[key] = typeof saved[key] === 'string' && (saved[key] as string).trim() ? saved[key] : undefined

  for (const key of themeKeys) if (theme[key] === undefined) delete theme[key]
  return theme as T & ThemeSettings
}

/** The attributes, class and style that apply a theme to an element (ThemeScope uses them). */
export function themeAttributes(theme: ThemeSettings) {
  const t = { ...defaultTheme, ...theme }
  const custom = isCustomAccent(t.accent)
  const font = themeFonts.find(f => f.value === t.font) ?? themeFonts[0]
  const radius = themeRadii.find(r => r.value === t.radius) ?? themeRadii[2]
  return {
    'data-base': t.base,
    'data-accent': custom ? 'custom' : t.accent,
    'data-density': t.density,
    class: theme.mode,
    style: {
      '--gears-font': font.family,
      '--radius': radius.size,
      ...(custom ? customAccentVars(t.accent) : {})
    } as Record<string, string>
  }
}

// --- A custom accent's shades -----------------------------------------------------------------
//
// shadcn-vue's accents are ladders of one Tailwind color: the charts are its 300, 400, 600, 700 and
// 800 shades, primary is one shade (a step darker in dark mode), and primary's text is near-white,
// or a dark shade of the hue when primary is bright (yellow, lime). A custom color gets the same
// ladder at the same lightnesses, in its own hue and chroma, with primary the color itself.

type Lch = [l: number, c: number, h: number]

export function hexToOklch(hex: string): Lch {
  const n = parseInt(hex.slice(1), 16)
  const [r, g, b] = [n >> 16, (n >> 8) & 255, n & 255].map(v => {
    const c = v / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  const C = Math.sqrt(A * A + B * B)
  const H = (Math.atan2(B, A) * 180 / Math.PI + 360) % 360
  return [L, C, C < 0.0001 ? 0 : H]
}

const css = ([l, c, h]: Lch) => `oklch(${l.toFixed(3)} ${c.toFixed(3)} ${h.toFixed(3)})`

export function customAccentVars(hex: string): Record<string, string> {
  const [l, c, h] = hexToOklch(hex)
  const shade = (lightness: number, chroma: number): Lch => [lightness, Math.min(c, 0.25) * chroma, h]
  const bright = l >= 0.7
  const onPrimary = bright ? shade(0.42, 0.45) : shade(0.975, 0.08)
  const chart2 = shade(0.7, 0.9)
  return {
    '--custom-primary-light': css([l, c, h]),
    '--custom-primary-dark': css([Math.max(l - 0.07, 0), c * 0.85, h]),
    '--custom-primary-foreground-light': css(onPrimary),
    '--custom-primary-foreground-dark': css(onPrimary),
    '--custom-sidebar-primary-light': css(shade(0.6, 1)),
    '--custom-sidebar-primary-dark': css(chart2),
    '--custom-sidebar-primary-foreground-light': css(shade(0.98, 0.08)),
    '--custom-sidebar-primary-foreground-dark': css(chart2[0] >= 0.7 ? shade(0.27, 0.3) : shade(0.98, 0.08)),
    '--custom-chart-1': css(shade(0.85, 0.55)),
    '--custom-chart-2': css(chart2),
    '--custom-chart-3': css(shade(0.6, 1)),
    '--custom-chart-4': css(shade(0.51, 1)),
    '--custom-chart-5': css(shade(0.44, 0.82))
  }
}
