# Gears UI

Vue 3 components on [Tabler](https://docs.tabler.io/ui) (Bootstrap 5 underneath), for the Gears Studio
and the apps Gears builds, plus a site that previews them.

```shell
npm install
npm run dev        # the preview site at http://localhost:5175
npm run typecheck
npm run build      # type-checks, then builds the preview site into dist/
```

Or run the preview site in Docker, at <http://localhost:5175>:

```shell
docker compose up -d   # builds the image every time (pull_policy: build), then serves it with nginx
docker compose down
```

## Installing

```shell
npm install @ternarytech-io/gears-ui vue vue-router
```

The package ships its Vue and TypeScript source, not a build: the app's bundler compiles it. That
needs Vite (or another bundler) with `@vitejs/plugin-vue`, and in Vite the package left out of
dependency pre-bundling, so its `.vue` files are compiled with the app's:

```ts
// vite.config.ts
export default defineConfig({
  plugins: [vue()],
  optimizeDeps: { exclude: ['@ternarytech-io/gears-ui'] }
})
```

## Using it

```ts
// main.ts
import '@ternarytech-io/gears-ui/styles.css'
import { createApp } from 'vue'
import GearsUI, { useColorMode } from '@ternarytech-io/gears-ui'

useColorMode()   // applies the saved light/dark choice to <html>
createApp(App).use(router).use(GearsUI).mount('#app')
```

Apps that use the plugin components also import `@ternarytech-io/gears-ui/plugins.css`, after `styles.css`.

The plugin registers every component globally (typed for templates). Components can also be imported
one by one: `import { TButton } from '@ternarytech-io/gears-ui'`. `vue` and `vue-router` are peer dependencies.

Components that need an optional library have entry points of their own, so an app installs only what
it uses:

| Entry | Components | Needs |
| --- | --- | --- |
| `@ternarytech-io/gears-ui` | Everything else | Nothing more |
| `@ternarytech-io/gears-ui/code-editor` | `TCodeEditor` (install with `GearsUICodeEditor`) | `monaco-editor` |
| `@ternarytech-io/gears-ui/plugins` | `TAdvancedSelect`, `TColorPicker`, `TDatePicker`, `TDropzone`, `TInputMask`, `TRangeSlider`, `TRichEditor`, `TSortable`, `TSortableTree` (install with `GearsUIPlugins`) | Each one's library; and `@ternarytech-io/gears-ui/plugins.css` |
| `@ternarytech-io/gears-ui/components/T….vue` | Any one component on its own | Only that component's library |

`GearsUIPlugins` and `plugins.css` need all eight libraries. To use only some plugins, import those
components directly (`import TSortable from '@ternarytech-io/gears-ui/components/TSortable.vue'`; each loads only its
own library) and the CSS they need: Tom Select's `tom-select.bootstrap5.min.css`, and
`@tabler/core/dist/css/tabler-vendors.min.css` after it for the select, color picker, dropzone and slider.

From another repo, depend on a pinned commit: `"@ternarytech-io/gears-ui": "github:TernaryTech-io/Gears.UI#<commit>"`. The
package ships its sources, so the app's Vite compiles them; exclude it from pre-bundling with
`optimizeDeps: { exclude: ['@ternarytech-io/gears-ui'] }`.

The package ships its sources (`exports` points at `src/`), so it's consumed by a Vite app, as the Studio is.

## How it's built

- **Styles.** `src/styles/gears.css` imports Tabler's CSS and the Tabler Icons webfont (self-hosted: a
  Gears server may have no internet), then sets the Gears palette through Tabler's CSS variables: primary
  #3673d1, darkest black #1c1d1d, pages a shade off white, cards white (#232525 dark). Tabler 1.7 builds its
  shades and dark mode from those variables with `light-dark()`, so there's no SCSS build.
- **Dark mode.** `data-bs-theme` on `<html>`, set by `useColorMode()` (light, dark or system; remembered).
  The sidebar is dark in both themes.
- **Interactive components** (tooltip, dropdown, modal, slideover) drive Tabler's bundled Bootstrap JS
  from Vue: created on mount, disposed on unmount, opened and closed through `v-model`.
- **Props follow Nuxt UI** (`color`, `variant`, `size`, `icon`, `trailingIcon`, `label`, `v-model:open`), so the
  Studio's components move over mostly by renaming. Colors are `primary`, `neutral`, `success`, `warning`,
  `error` and `info`; `toTabler()` maps them to Tabler's names (`neutral` → `secondary`, `error` → `danger`).
- **Icons** are Tabler Icons by name: `icon="plus"`. Browse them at <https://tabler.io/icons>.
- Tabler's own classes work alongside the components: the grid, spacing, `btn-list`, `row-cards`,
  `list-group`, `datagrid`, `text-secondary`, …
- **`min-w-0`** lets a flex or grid item shrink below its content, so text in it can truncate. Bootstrap has
  no such utility; gears.css adds it.

## The preview site

`preview/` is a Vite app that uses the library the way an app does. Each component page lists the
examples in `preview/examples/{slug}/`, in file name order, live with their source under them; the file
name gives the title (`02-colors.vue` → "Colors") and a leading `<!-- comment -->` the description. To
add a page, add an entry to `preview/registry.ts` and a folder of examples.

## Components

| Group | Components |
| --- | --- |
| Elements | `TButton`, `TButtonGroup` (joined buttons, across or down; a tooltip each; `click` names the button), `TBadge`, `TMethodBadge` (an HTTP method, each in its own color, of one width), `TAvatar`, `TAlert`, `TCard`, `TIcon`, `TTooltip`, `TEmpty`, `TSpinner`, `TSkeleton`, `TProgress`, `TSeparator` (a label at the start, center or end; color, style, thickness) |
| Forms | `TFormField`, `TInput`, `TInputNumber`, `TTextarea`, `TSelect`, `TSelectMenu`, `TInputTags`, `TCheckbox`, `TSwitch`, `TRadioGroup` (list, cards or tiles with a picture), `TFieldGroup`, `TFileUpload`, `TImageUpload` (one image, checked for shape and size), `TIconPicker` (any Tabler icon, by name, with a search; the list is generated by `npm run icons`), `TRating` (stars, hearts or circles; no library), `TListBox` (always shown; one or several; a search), `TCheckboxTree` (parents check their children; partly checked; folding), `TCodeEditor` |
| Theme | `TAccentPicker`, `TFontPicker`, `TRadiusPicker`, `TThemeBasePicker` (Tabler's theme settings as pickers), `TNavPositionPicker`, `TDensityPicker`, `TContainerPicker` (the page's width: default, fluid or boxed), `TThemeScope` (applies a `ThemeSettings`' look and density to what's inside it); `themeAccents`, `themeFonts`, `themeBases`, `themeRadii`, `themeNavs`, `themeDensities`, `themeContainers` |
| Overlays | `TModal`, `TSlideover`, `TDropdown`, `TSplitButton` (a main action and a menu of others), `TToaster` (with `useToast()`: neutral, success, warning, error or a custom `accent` color; a corner or the middle of the top or bottom, per toast or for all; `onClick`, `onClose`), `TLightbox` (images shown large: previous and next, arrow keys, swipes, captions) |
| Navigation | `TTabs`, `TPagination`, `TSteps`, `TNav`, `TPanelList`, `TCommandPalette`, `TSearchButton` |
| Data | `TTable` (sorting, `selectable` rows), `TAdvancedTable` (filters by column), `TEditableTable` (editing in place, bulk actions, search, pages, column kinds; client-side or `manual`), `TDataGrid` and `TDataGridItem` (Tabler's datagrid: labels and values for detail panels), `TStatCard` (with a trend and a sparkline; `loading`, `clickable`), `TSparkline` (Tabler's, no library), `TLogView`, `TCodeBlock` (JSON or YAML to read and copy: light highlighting by `codeTokens()`, wrapping, a header with actions; no editor, so no Monaco) |
| Layout | `TAppLayout` (an application's frame, laid out by its theme, with its menu's colors, a footer slot, a menu button on small screens, and across the top, the links that don't fit under More), `TScaledFrame` (a whole screen scaled to fit), `TShell`, `TTopbar`, `TPage`, `TSectionLayout`, `TSplitter`, `TAuthLayout`, `TColorModeButton` |
| Plugins | `TAdvancedSelect`, `TChart`, `TPdfViewer`, `TFileViewer`, `TFileView`, `TCopyButton`, `TColorPicker`, `TDatePicker`, `TDropzone`, `TInputMask`, `TRangeSlider`, `TSortable`, `TSortableTree`, `TTimeInput`, `TVectorMap`, `TRichEditor` |

### Plugins

The components for [Tabler's plugins](https://docs.tabler.io/ui/plugins). Each library is an optional peer
dependency and loads the first time its component is shown (`src/plugins.ts`), so an app installs and
downloads only what it uses. Their CSS is in `@ternarytech-io/gears-ui/plugins.css`: each library's own styles, then
Tabler's restyling of them (`tabler-vendors.css`), which must come after.

| Component | Library | Notes |
| --- | --- | --- |
| `TAdvancedSelect` | Tom Select | One or several (`multiple`, as chips); `create` adds new values; icons and avatars beside labels. Overlaps `TSelectMenu`, which has no dependency. |
| `TChart` | Apache ECharts (Apache-2.0) | `line`, `area`, `bar` (across), `column`, `pie`, `donut`; `series` along `categories`, `stacked`, `format`, `point-click`. Colors follow the theme (and a `TThemeScope`), light or dark; `options` (ECharts options) is merged over everything for anything else. SVG by default, `renderer="canvas"` for very many points; it follows its box's size. Only the charts it uses are bundled. Before 0.4.0 it was ApexCharts, whose license no longer suits apps others use. |
| `TPdfViewer` | PDF.js (Mozilla, Apache-2.0) | A PDF's pages, drawn as they scroll into view; `zoom` (fit width, fit page, a percent), `v-model:page`, a toolbar with download and open in a new tab; `setPage`, `download`. Its worker is loaded with Vite's `?url`. |
| `TFileViewer`, `TFileView` | docx-preview (Apache-2.0), ExcelJS (MIT), markdown-it (MIT), and PDF.js through `TPdfViewer` | Files shown in the page rather than downloaded. `TFileViewer`: `files` (name, `src`, `type`, `size`, `download`, or `load` for a source the browser can't just fetch), v-model is the one shown (null when closed); over the window, or `inline` in its box; previous and next (and the arrow keys), Download, `share` (for every file, or a function choosing them; emits `share` and opens the `panel` slot beside the file, v-model:panel, which Escape closes first), an `actions` slot, close (and Escape). `TFileView` is one file filling its box. PDFs, Word (pages zoomed to fit), Excel (a sheet at a time, the common number formats), CSV, Markdown (no HTML from the file), text and code, images, audio and video; anything else, or larger than its kind reads into the page, offers its download. Each library loads the first time its kind is shown, but all of them (and `pdfjs-dist`) need installing, since the bundler resolves them. |
| `TCopyButton` | Tabler's clipboard | Copies `text`, or the field `target` selects. Needs https or localhost. |
| `TColorPicker` | Coloris | `format`, `alpha`, `swatches`, `swatchesOnly`. The field isn't wrapped by Coloris (Vue owns it); the swatch is ours. |
| `TDatePicker` | Tabler's date picker, on Vanilla Calendar Pro | `single`, `multiple` or `range`; `inline`; the model is `YYYY-MM-DD`, `format` only changes the display. |
| `TDropzone` | Dropzone | With `url`, uploads; without, v-model collects the files. |
| `TInputMask` | Tabler's input mask, on IMask | `mask` like "(000) 000-0000"; `unmasked`; `showMask`. |
| `TTimeInput` | IMask | A time of day, typed or picked from a list at `step` minutes; `hour12`, `seconds`, `min`, `max`. The model is always 24-hour `HH:mm` (`HH:mm:ss`). |
| `TRangeSlider` | noUiSlider | A number, or a range with `[from, to]`. |
| `TSortable` | Tabler's sortable, on SortableJS | Reorders v-model's array. Lists within one container; dragging between lists isn't wired up yet. |
| `TVectorMap` | Tabler's vector map | The world map: `values`, `markers`, `lines`, `legend`, `select` with v-model:selected, `zoom`. |
| `TRichEditor` | HugeRTE (open-source TinyMCE fork) | v-model is HTML. Bundled skins and plugins, nothing fetched; follows the theme by rebuilding the editor. |

### From the Studio's components

| Studio (Nuxt UI) | Gears UI |
| --- | --- |
| `UButton`, `UBadge`, `UAvatar`, `UAlert`, `UCard`, `UIcon`, `UTooltip`, `UEmpty`, `USkeleton`, `USeparator`, `UProgress` | `T…` with the same name. Icons change from `i-lucide-*` to Tabler names. `UCard`'s header slot content moves to `title`/`subtitle`/`#actions`. |
| `UFormField`, `UInput`, `UTextarea`, `USelect`, `UCheckbox`, `USwitch`, `URadioGroup`, `UFieldGroup` | `TFormField` (`help` → `description`), `TInput`, `TTextarea`, `TSelect`, `TCheckbox`, `TSwitch`, `TRadioGroup`, `TFieldGroup` |
| `UModal`, `USlideover`, `UDropdownMenu` | `TModal`, `TSlideover`, `TDropdown` (same item groups; `onSelect`, `to`, `type: 'label'`) |
| `UTabs`, `UPagination`, `UStepper`, `UTable` | `TTabs` (`:content="false"` switches become `variant="segmented"`), `TPagination`, `TSteps`, `TTable` (cell slots get the row itself, not `row.original`; `#cell` draws any cell, `sticky` keeps the header) |
| `UInputNumber`, `UFileUpload` | `TInputNumber` (Tabler's number input: minus and plus, `min`, `max`, `step`), `TFileUpload` (`accept`, `multiple`; v-model holds the File, nothing uploads) |
| `UDashboardSearch`, `UDashboardSearchButton` | `TCommandPalette` (`groups` of items with `to` or `onSelect`; Ctrl+K / ⌘K) and `TSearchButton` (`collapsed` for the icon only). They share their open state; `useCommandPalette()` opens it from code |
| `USelectMenu`, `UInputTags`, `USplitter` | `TSelectMenu` (`multiple`; items take a `group` instead of `type: 'label'` rows; `v-model:search-term` with `ignore-filter` becomes `v-model:search` with `:filter="false"`), `TInputTags`, `TSplitter` (`#start` and `#end` slots, `storageKey`) |
| `UDashboardGroup` + `UDashboardSidebar` + `UNavigationMenu` | `TShell` with `nav` items (`TNav`) |
| `UDashboardPanel` + `UDashboardNavbar` | `TTopbar` + `TPage` |
| `UColorModeButton` | `TColorModeButton` |
| `useToast()` (with `UApp`) | `useToast()` from `@ternarytech-io/gears-ui`, the same `add({ title, description, color, icon })`, and a `TToaster` in the frame |
| `StatCard`, `AuthCard`, `SectionLayout` | `TStatCard`, `TAuthLayout` (brand and logo are props), `TSectionLayout` |
| `BuildLog`, `AppLog` | Their polling stays in the Studio; the display is `TLogView` (`text`, or `lines` with times and levels, and `v-model:follow`) |
| `CodeEditor` | `TCodeEditor` (same props; `Completion` is `CodeCompletion`; `flush` replaces the border overrides). Monaco's setup moves to `src/monaco.ts`, with themes `gears-light` and `gears-dark` |
| `CodePanel`, `QueryPanel`, `FilterGroupEditor` | Stay in the Studio (they call its API). Rebuilt on Gears UI in the preview's Studio pages, against mock data in `preview/studio/`: the side-panel lists are `TPanelList`, and the results card is a component of its own instead of VueUse's reusable template |
| `StudioPage`, `ProjectSwitcher`, user menu | Compositions of `TTopbar`, `TDropdown`, `TAvatar` and `TPage`: see the Top bar and Dropdown pages |

### Still to do

Every Nuxt UI component the Studio uses now has a Gears UI version. The preview site has no generated
props tables yet; the examples are the reference.

## License

[Mozilla Public License 2.0](LICENSE), as Ternary.Data.
