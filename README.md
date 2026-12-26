# Gears UI

Vue 3 components on [shadcn-vue](https://www.shadcn-vue.com) ([Reka UI](https://reka-ui.com) and
Tailwind CSS v4), for the Gears Studio and the apps Gears builds, plus a site that previews them.

> **1.0 replaces 0.x.** The 0.x components (`TButton`, `TCard`, …) were Bootstrap and Tabler;
> 1.0 has none of them, and no `T*` names. Its preview site lists, on each page, the 0.x
> components that page replaces, and [Using it](#using-it) covers what changed most. 0.18 stays
> on npm for apps not moved yet.

```shell
npm install
npm run dev        # the preview site at http://localhost:5175
npm run typecheck  # also fails on an `@/` import left in src/ (see below)
npm run build      # type-checks, then builds the preview site into dist/
```

Or run the preview site in Docker, at <http://localhost:5175>:

```shell
docker compose up -d   # builds the image every time (pull_policy: build), then serves it with nginx
docker compose down
```

## Installing

```shell
npm install @ternarytech-io/gears-ui @tabler/icons-vue vue vue-router tailwindcss @tailwindcss/vite
```

The package ships its Vue and TypeScript source, not a build: the app's bundler compiles it, and the
app's Tailwind generates the classes. That needs Vite with `@vitejs/plugin-vue` and
`@tailwindcss/vite`, and the package left out of dependency pre-bundling:

```ts
// vite.config.ts
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [vue(), tailwindcss()],
  optimizeDeps: { exclude: ['@ternarytech-io/gears-ui'] }
})
```

```ts
// main.ts
import '@ternarytech-io/gears-ui/styles.css'
import '@ternarytech-io/gears-ui/fonts.css'   // only if the app offers ThemeScope's fonts
import { useColorMode } from '@ternarytech-io/gears-ui'

useColorMode()   // applies the saved light, dark or system choice to <html>
```

`styles.css` brings Tailwind, the theme, Figtree and JetBrains Mono, and tells Tailwind to scan the
package's source as well as the app's. The app's own templates can use any Tailwind class and the
theme's tokens (`bg-primary`, `text-muted-foreground`, `text-success`, `rounded-xl`, …).

Two parts have their own entry points, because their libraries are large and optional (peer
dependencies the app installs only if it uses them). Each library loads the first time it's shown:

| Import from | Components | Install |
| --- | --- | --- |
| `@ternarytech-io/gears-ui/code-editor` | `CodeEditor` | `monaco-editor` |
| `@ternarytech-io/gears-ui/viewers` | `PdfViewer`, `FileView`, `FileViewer` | `pdfjs-dist`, and for Word, Excel and Markdown files `docx-preview`, `exceljs`, `markdown-it` |

Tooltips need one `TooltipProvider` around the app (in App.vue). An app with search puts one
`CommandPalette` in its frame; `SearchButton`s and Ctrl+K open it.

## Using it

Components are imported where they're used. Nothing is registered globally.

```vue
<script setup lang="ts">
import { Button, Card, CardContent, CardHeader, CardTitle } from '@ternarytech-io/gears-ui'
import { IconPlus } from '@tabler/icons-vue'
</script>

<template>
  <Card>
    <CardHeader><CardTitle>Models</CardTitle></CardHeader>
    <CardContent>
      <Button><IconPlus /> New model</Button>
    </CardContent>
  </Card>
</template>
```

A few things work across components:

- **Forms.** `FormField` gives a control its label, description and error, through shadcn-vue's
  Field. Gears' inputs find their field with `useField()` and take its id and `aria-*`; anything
  else takes them from the slot (`<FormField v-slot="{ attrs }"><input v-bind="attrs"></FormField>`).
  A custom control can call `useField()` too. Masked inputs (`InputMask`) use Maskito.
- **Menus from data.** `Dropdown`, `ContextMenuArea` and `SplitButton` take the same
  `DropdownItem` lists: groups, headings, icons, shortcuts, submenus, links, and a `reason` shown
  when an item is off. For checkbox or radio items, use Dropdown Menu's own parts.
- **Toasts.** Put one `<Toaster />` in the app's frame and call `useToast().add({ title, color })`
  anywhere. It's shadcn-vue's Sonner with close buttons and the page's light or dark; the package
  exports it in place of shadcn-vue's `Toaster`. vue-sonner's `toast()` works too.
- **Tables.** `DataTable` is one table for what 0.x split in three (TTable, TAdvancedTable,
  TEditableTable), on [TanStack Table](https://tanstack.com/table) v9 and shadcn-vue's Table:
  `columns` (`DataTableColumn`) and `rows`, with `searchable`, `filterable`, `columnToggle`,
  `pageSizes`, `selectable` (Shift picks a range) and `editable` turned on as needed. Sort, search,
  page, page size, selection, filters and hidden columns are each a `v-model`; with `manual`, the
  page loads them from its server (`total` is the row count). Plain shadcn-vue `Table` parts are
  there for a table drawn by hand.
- **Charts and maps.** `Chart` draws with [ECharts](https://echarts.apache.org) (loaded the first
  time a chart is shown) in the theme's `--chart-1…5` colors, with shadcn-vue's tooltip and legend
  look, and redraws when the theme changes. `VectorMap` is a world map on
  [jsvectormap](https://github.com/themustafaomar/jsvectormap), also loaded lazily, shaded from the
  theme's colors. `CodeView` highlights with Shiki, through shadcn-vue's Code Block, one grammar
  loaded per language.
- **Files.** `FileExplorer` works over an `ExplorerProvider`, which only needs `drives` and `list`.
  Whatever else the provider has (`createFolder`, `rename`, `move`, `remove`, `upload`, `copy`,
  `transfer`, `href`) turns on the matching buttons, menu items and keys.
- **Editors.** `RichEditor` is [Tiptap](https://tiptap.dev), loaded the first time it's shown;
  v-model is the HTML. Its `toolbar` takes HugeRTE's button names (`undo redo | blocks | bold …`) or
  a preset (`full`, `basic`, `minimal`), so toolbars saved for 0.x keep working. `CodeEditor` is
  Monaco, colored from the theme's tokens. Monaco has one theme for the whole page, so every editor
  takes the colors of the most recent one shown.
- **Sorting by hand.** `Sortable` (a list) and `SortableTree` (items into and out of each other) use
  [SortableJS](https://sortablejs.github.io/Sortable/); `SortableHandle` is the grip for `handle`.

## How it's built

- **Theme.** shadcn-vue's preset `a2RMCurg`: style Maia, base color Zinc, theme Blue, chart color Blue,
  Figtree for headings and text, the default radius. Its tokens are in `src/styles/gears.css`, in
  light and dark (the `.dark` class on `<html>`).
- **Self-hosted.** A Gears server may have no internet access, so Figtree comes from
  `@fontsource-variable/figtree` and the icons from their packages, never a CDN.
- **Status colors.** `success`, `warning` and `info` beside shadcn-vue's `destructive` (green, amber
  and sky, at the steps destructive uses), with Badge and Alert variants for them.
- **Icons** are [Tabler Icons](https://tabler.io/icons). A fixed icon is a component from
  `@tabler/icons-vue` (`<IconPlus />`). An icon whose name comes from data (Gears saves Tabler names
  in pages and apps) is `<Icon name="…" />`, drawn from `@tabler/icons`' data. That data is two lazy
  chunks, outline (about 270 KB gzipped) and filled (140 KB), loaded the first time an icon of that
  kind is shown. It has Tabler's old names too, so saved names keep working.
  `src/data/tablerIcons.ts` lists every current name, for the icon picker (`npm run icons`). Keep
  `@tabler/icons` and `@tabler/icons-vue` on the same version.
- **App themes** (`ThemeScope`, `src/theme`): an accent (shadcn-vue's 17 theme colors, neutral, or a
  custom #rrggbb), base grays (its 7 bases plus gray and slate), a font, corners, density, light or
  dark. The bases' and accents' tokens are in `src/styles/themes.css`, generated from shadcn-vue's
  registry by `npm run themes` (it needs internet; the library doesn't). Density scales Tailwind's
  `--spacing` and text sizes, by factors measured from shadcn-vue's Mira (compact) and Sera
  (spacious) styles; the sidebar keeps Maia's spacing in compact, as Mira does, and only its text
  and gaps shrink. `normalizeTheme()` maps themes saved by 0.x. What a scope's content portals to
  `<body>` (dialogs, menus, selects, popovers, tooltips, FileViewer) goes into a layer the scope
  keeps there with the same theme, through Reka UI's ConfigProvider `teleportTo`.
- **Frames.** `AppShell` is the Studio's frame, shadcn-vue's sidebar-07 block: a sidebar that folds
  to icons (Ctrl+B), a top bar with breadcrumbs and actions. `AppLayout` is a built application's
  frame, laid out by its theme's layout settings (`nav`, `navVariant`, `navFoldable`, `navSticky`,
  `navFloating`, the navigation and footer colors, `container`). Both take navigation as data
  (`NavItem[]`, or `NavSection[]` for labeled groups). A `fill` or `flush` `Page` inside asks the frame
  to fix its height, so the page's own panels scroll. A frame in a `ScaledFrame` sizes itself by the
  frame, and a frame inside another leaves Ctrl+B to the outer one.
- **`src/components/ui/`** holds shadcn-vue's components as its CLI writes them. Don't edit them
  beyond what the CLI writes. If one must change, say so at the top of the file (a "Gears edit"
  comment), so a later `--overwrite` doesn't quietly drop it. The edits so far:
  - Badge and Alert: the status variants.
  - SidebarProvider: `keyboard-shortcut`, to turn Ctrl+B off.
  - ResizablePanel: its ref forwards collapse() and expand().
  - CommandGroup: its heading's classes.
  - Checkbox: draws the indeterminate state (a dash).
  - CarouselContent: hands its element to the carousel through a function ref.

  Gears' own components go in `src/components/gears/`.
- **`src/styles/shadcn-vue.css`** is copied from the shadcn-vue package (the variants and utilities
  its components use), so apps don't install the CLI. Copy it again after updating shadcn-vue.

## Adding a shadcn-vue component

```shell
npm run ui:add -- dialog sheet   # any `shadcn-vue add` arguments
npm install                      # if it added dependencies
```

`ui:add` runs the CLI, then:
- rewrites the `@/…` imports the CLI writes to relative paths. In an app, `@` means the app's own
  `src/`. tsconfig maps `@/*` only so that the CLI knows where to put files.
- pins the dependencies the CLI wrote with `^` ranges to their installed versions.

Then export the component from `src/index.ts`, and check `git diff src/styles/gears.css`: the CLI may
add tokens. Keep `font` out of `components.json`, or the CLI adds a Google Fonts import.

## The preview site

`preview/` is a Vite app that uses the library the way an app does. Each component page lists the
examples in `preview/examples/{slug}/`, in file name order, live with their source under them. The
file name gives the title (`02-sizes.vue` → "Sizes"), and a leading `<!-- comment -->` the
description. To add a page, add an entry to `preview/registry.ts` with the 0.x components it
`replaces`, and a folder of examples. The home page lists the 0.x components that have no
replacement yet.

## Releases

Every push publishes the package; nobody edits the version by hand. `eng/publish.sh` picks it.

| Push to | Publishes | To |
| --- | --- | --- |
| a branch, on Gitea | `1.0.6-feature-x.1`, then `.2`, … under the dist-tag `feature-x` | Gitea |
| `main`, on Gitea | the next patch (`1.0.7`), and tags the commit `v1.0.7` | Gitea |
| `main`, on GitHub (mirrored from Gitea) | the version in that tag | npm |

To start a new minor or major, raise `version` in `package.json`. Main publishes the patch after it, so
`1.1.0` there gives `1.1.1`.

To try a branch's build in an app, point the scope at Gitea in the app's `.npmrc`, then install the
exact version. A range such as `^1.0.6-feature-x.1` also matches the releases 1.0.6 and 1.0.7, which
don't have the branch's changes.

```ini
@ternarytech-io:registry=https://git.ternarytech.io/api/packages/TernaryTech/npm/
```

```shell
npm install --save-exact @ternarytech-io/gears-ui@feature-x
```

The workflows need the secrets `PACKAGES_TOKEN` (Gitea) and `NPM_API_KEY` (GitHub).
