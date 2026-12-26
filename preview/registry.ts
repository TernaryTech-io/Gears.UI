// The preview site's pages. Each component page shows the examples in examples/{slug}/, in file
// name order: "01-variants.vue" is titled "Variants", and a leading <!-- comment --> describes it.
// `replaces` names the 0.x components a page takes the place of (see resources/Gears-UI-Plan.md in
// the Gears repository), so the home page can show which are still to come.

export interface ComponentPage {
  slug: string
  name: string
  group: Group
  description: string
  // The components the page covers, as written in templates.
  components: string[]
  replaces: string[]
}

export const groups = ['Elements', 'Layout', 'Navigation', 'Forms', 'Overlays', 'Data', 'Plugins', 'Studio'] as const
export type Group = typeof groups[number]

export const pages: ComponentPage[] = [
  { slug: 'button', name: 'Button', group: 'Elements', components: ['Button'], replaces: ['TButton'], description: 'Actions, and links that look like actions.' },
  { slug: 'button-group', name: 'Button group', group: 'Elements', components: ['ButtonGroup', 'ButtonGroupText', 'ButtonGroupSeparator'], replaces: ['TButtonGroup'], description: 'Buttons joined in a row or a column.' },
  { slug: 'badge', name: 'Badge', group: 'Elements', components: ['Badge'], replaces: ['TBadge'], description: 'Short labels: status, counts, kinds.' },
  { slug: 'method-badge', name: 'Method badge', group: 'Elements', components: ['MethodBadge'], replaces: ['TMethodBadge'], description: 'HTTP methods, each in its own color, all one width.' },
  { slug: 'avatar', name: 'Avatar', group: 'Elements', components: ['Avatar', 'AvatarImage', 'AvatarFallback', 'AvatarGroup', 'AvatarBadge'], replaces: ['TAvatar'], description: 'People and things as a picture, initials or an icon.' },
  { slug: 'alert', name: 'Alert', group: 'Elements', components: ['Alert', 'AlertTitle', 'AlertDescription', 'AlertAction'], replaces: ['TAlert'], description: 'Messages on the page: what happened and what to do.' },
  { slug: 'card', name: 'Card', group: 'Elements', components: ['Card', 'CardHeader', 'CardTitle', 'CardDescription', 'CardAction', 'CardContent', 'CardFooter'], replaces: ['TCard'], description: 'The surface most content sits on.' },
  { slug: 'icon', name: 'Icon', group: 'Elements', components: ['Icon'], replaces: ['TIcon'], description: 'Tabler icons: imported where fixed, by name where they come from data.' },
  { slug: 'tooltip', name: 'Tooltip', group: 'Elements', components: ['Tooltip', 'TooltipTrigger', 'TooltipContent', 'TooltipProvider'], replaces: ['TTooltip'], description: 'Short hints on hover and focus.' },
  { slug: 'empty', name: 'Empty state', group: 'Elements', components: ['Empty', 'EmptyHeader', 'EmptyMedia', 'EmptyTitle', 'EmptyDescription', 'EmptyContent'], replaces: ['TEmpty'], description: 'Nothing here yet, and the action that fills it.' },
  { slug: 'loading', name: 'Loading', group: 'Elements', components: ['Spinner', 'Skeleton', 'Progress'], replaces: ['TSpinner', 'TSkeleton', 'TProgress'], description: 'Spinners, placeholders and progress bars.' },
  { slug: 'separator', name: 'Separator', group: 'Elements', components: ['Separator', 'LabeledSeparator'], replaces: ['TSeparator'], description: 'Lines between things, with or without a label.' },
  { slug: 'copy-button', name: 'Copy button', group: 'Elements', components: ['CopyButton'], replaces: ['TCopyButton'], description: 'Copies text to the clipboard, and says so.' },
  { slug: 'kbd', name: 'Keyboard key', group: 'Elements', components: ['Kbd', 'KbdGroup'], replaces: [], description: 'Keys and shortcuts.' },
  { slug: 'chat', name: 'Chat', group: 'Elements', components: ['MessageScroller', 'MessageScrollerProvider', 'MessageScrollerViewport', 'MessageScrollerContent', 'MessageScrollerItem', 'MessageScrollerButton', 'Message', 'MessageContent', 'Bubble', 'BubbleContent'], replaces: [], description: 'A conversation that keeps your place while the reply streams in.' },
  { slug: 'item', name: 'Item', group: 'Elements', components: ['Item', 'ItemMedia', 'ItemContent', 'ItemTitle', 'ItemDescription', 'ItemActions', 'ItemGroup'], replaces: [], description: 'A row of media, text and actions: lists of things.' },
  { slug: 'accordion', name: 'Accordion & collapsible', group: 'Elements', components: ['Accordion', 'Collapsible'], replaces: [], description: 'Sections that open and close.' },
  { slug: 'toggle', name: 'Toggle & toggle group', group: 'Elements', components: ['Toggle', 'ToggleGroup', 'ToggleGroupItem'], replaces: [], description: 'Buttons that stay on: formatting, views, filters.' },
  { slug: 'scroll-area', name: 'Scroll area & aspect ratio', group: 'Elements', components: ['ScrollArea', 'AspectRatio'], replaces: [], description: 'Scrolling within a box; media at a fixed shape.' },
  { slug: 'hover-card', name: 'Hover card', group: 'Elements', components: ['HoverCard', 'HoverCardTrigger', 'HoverCardContent'], replaces: [], description: 'More about a link, on hover.' },
  { slug: 'color-mode', name: 'Color mode', group: 'Elements', components: ['ColorModeButton', 'useColorMode'], replaces: ['TColorModeButton'], description: 'Light, dark or the system\'s theme.' },
  { slug: 'theme', name: 'Theme scope', group: 'Elements', components: ['ThemeScope', 'normalizeTheme'], replaces: ['TThemeScope'], description: 'An app\'s theme: accent, grays, font, corners, density, light or dark.' },

  { slug: 'app-shell', name: 'App shell', group: 'Layout', components: ['AppShell', 'Sidebar', 'SidebarProvider', 'useSidebar'], replaces: ['TShell', 'TNav', 'TTopbar'], description: 'The Studio\'s frame: a sidebar that folds to icons, and a top bar.' },
  { slug: 'app-layout', name: 'App layout', group: 'Layout', components: ['AppLayout', 'themeNavs', 'themeNavVariants', 'themeContainers'], replaces: ['TAppLayout'], description: 'An application\'s frame, laid out by its theme.' },
  { slug: 'page', name: 'Page', group: 'Layout', components: ['Page'], replaces: ['TPage'], description: 'A page\'s header and body.' },
  { slug: 'section-layout', name: 'Section layout', group: 'Layout', components: ['SectionLayout', 'PanelList'], replaces: ['TSectionLayout', 'TPanelList'], description: 'A panel of what a section works on, and the work beside it.' },
  { slug: 'resizable', name: 'Resizable', group: 'Layout', components: ['ResizablePanelGroup', 'ResizablePanel', 'ResizableHandle'], replaces: ['TSplitter'], description: 'Panels with a handle to drag between them.' },
  { slug: 'auth-layout', name: 'Auth layout', group: 'Layout', components: ['AuthLayout'], replaces: ['TAuthLayout'], description: 'Sign-in and setup: one card, the brand above it.' },
  { slug: 'scaled-frame', name: 'Scaled frame', group: 'Layout', components: ['ScaledFrame'], replaces: ['TScaledFrame'], description: 'A whole page at a screen\'s width, scaled down to fit.' },

  { slug: 'breadcrumbs', name: 'Breadcrumbs', group: 'Navigation', components: ['Breadcrumbs', 'Breadcrumb'], replaces: ['TBreadcrumbs'], description: 'Where you are, a step at a time.' },
  { slug: 'tabs', name: 'Tabs', group: 'Navigation', components: ['Tabs', 'TabsList', 'TabsTrigger', 'TabsContent'], replaces: ['TTabs'], description: 'Views of one thing, a tab each.' },
  { slug: 'pagination', name: 'Pagination', group: 'Navigation', components: ['Pagination'], replaces: ['TPagination'], description: 'Pages of a long list.' },
  { slug: 'stepper', name: 'Stepper', group: 'Navigation', components: ['Stepper', 'StepperItem', 'StepperTrigger'], replaces: ['TSteps'], description: 'The steps of a wizard.' },
  { slug: 'navigation-menu', name: 'Navigation menu', group: 'Navigation', components: ['NavigationMenu'], replaces: [], description: 'Links across a bar, with menus under them.' },
  { slug: 'command-palette', name: 'Command palette', group: 'Navigation', components: ['CommandPalette', 'SearchButton', 'useCommandPalette', 'Command'], replaces: ['TCommandPalette', 'TSearchButton'], description: 'Search over pages and things, with Ctrl+K.' },
  { slug: 'tree', name: 'Tree', group: 'Navigation', components: ['Tree'], replaces: ['TTree'], description: 'Folders that open and close, loaded as they open.' },

  { slug: 'form-field', name: 'Form field', group: 'Forms', components: ['FormField', 'useField', 'Field', 'FieldSet', 'FieldGroup', 'Label'], replaces: ['TFormField'], description: 'A label, a control, and what to say about it.' },
  { slug: 'input', name: 'Input', group: 'Forms', components: ['Input', 'Textarea', 'InputGroup', 'NumberField', 'InputOTP', 'PinInput'], replaces: ['TInput', 'TTextarea', 'TFieldGroup', 'TInputNumber'], description: 'Text, numbers and codes.' },
  { slug: 'select-menu', name: 'Select menu', group: 'Forms', components: ['SelectMenu', 'Select', 'Combobox', 'NativeSelect'], replaces: ['TSelect', 'TSelectMenu', 'TAdvancedSelect'], description: 'A choice from a list, searched or not, one or several.' },
  { slug: 'choice-group', name: 'Choice group', group: 'Forms', components: ['ChoiceGroup', 'RadioGroup'], replaces: ['TRadioGroup'], description: 'One choice from a few: radios, cards or tiles.' },
  { slug: 'checkbox', name: 'Checkbox, switch & radio', group: 'Forms', components: ['Checkbox', 'Switch', 'RadioGroup', 'RadioGroupItem'], replaces: ['TCheckbox', 'TSwitch'], description: 'On and off, and one of a few.' },
  { slug: 'list-box', name: 'List box', group: 'Forms', components: ['ListBox'], replaces: ['TListBox'], description: 'A list that\'s always shown, to choose from.' },
  { slug: 'checkbox-tree', name: 'Checkbox tree', group: 'Forms', components: ['CheckboxTree'], replaces: ['TCheckboxTree'], description: 'Checkboxes in a tree, parents for their children.' },
  { slug: 'input-tags', name: 'Input tags', group: 'Forms', components: ['InputTags', 'TagsInput'], replaces: ['TInputTags'], description: 'Short values typed one at a time.' },
  { slug: 'input-mask', name: 'Input mask', group: 'Forms', components: ['InputMask'], replaces: ['TInputMask'], description: 'Text that follows a pattern, with Maskito.' },
  { slug: 'rating', name: 'Rating', group: 'Forms', components: ['Rating'], replaces: ['TRating'], description: 'Stars, hearts or circles.' },
  { slug: 'slider', name: 'Slider', group: 'Forms', components: ['RangeSlider', 'Slider'], replaces: ['TRangeSlider'], description: 'A number or a range, by dragging.' },
  { slug: 'date-picker', name: 'Date picker', group: 'Forms', components: ['DatePicker', 'Calendar', 'RangeCalendar'], replaces: ['TDatePicker'], description: 'A date, several, or a range.' },
  { slug: 'time-input', name: 'Time input', group: 'Forms', components: ['TimeInput'], replaces: ['TTimeInput'], description: 'A time of day, typed or picked.' },
  { slug: 'color-picker', name: 'Color picker', group: 'Forms', components: ['ColorPicker'], replaces: ['TColorPicker'], description: 'A color, picked or typed.' },
  { slug: 'icon-picker', name: 'Icon picker', group: 'Forms', components: ['IconPicker'], replaces: ['TIconPicker'], description: 'One of Tabler\'s icons, by name.' },
  { slug: 'file-upload', name: 'File upload', group: 'Forms', components: ['FileUpload', 'ImageUpload'], replaces: ['TFileUpload', 'TImageUpload', 'TDropzone'], description: 'Files and images, dropped or chosen.' },
  { slug: 'theme-pickers', name: 'Theme pickers', group: 'Forms', components: ['ThemeAccentPicker', 'ThemeBasePicker', 'ThemeFontPicker', 'ThemeRadiusPicker', 'ThemeDensityPicker', 'ThemeLayoutPicker'], replaces: ['TAccentPicker', 'TThemeBasePicker', 'TFontPicker', 'TRadiusPicker', 'TDensityPicker', 'TNavPositionPicker', 'TContainerPicker'], description: 'Each setting of an app\'s theme, picked by eye.' },
  { slug: 'theme-panel', name: 'Theme panel', group: 'Forms', components: ['ThemePanel'], replaces: [], description: 'A whole app theme, a tile for each setting.' },
  { slug: 'dialog', name: 'Dialog', group: 'Overlays', components: ['Dialog'], replaces: ['TModal'], description: 'A window over the page.' },
  { slug: 'alert-dialog', name: 'Alert dialog', group: 'Overlays', components: ['AlertDialog'], replaces: [], description: 'A question that must be answered.' },
  { slug: 'sheet', name: 'Sheet & drawer', group: 'Overlays', components: ['Sheet', 'Drawer'], replaces: ['TSlideover'], description: 'A panel from an edge of the screen.' },
  { slug: 'popover', name: 'Popover', group: 'Overlays', components: ['Popover'], replaces: [], description: 'Content beside a button.' },
  { slug: 'dropdown', name: 'Dropdown & menubar', group: 'Overlays', components: ['Dropdown', 'DropdownMenu', 'Menubar'], replaces: ['TDropdown'], description: 'A menu under a button.' },
  { slug: 'context-menu', name: 'Context menu', group: 'Overlays', components: ['ContextMenuArea', 'ContextMenu'], replaces: ['TContextMenu'], description: 'A menu where you right-click.' },
  { slug: 'split-button', name: 'Split button', group: 'Overlays', components: ['SplitButton'], replaces: ['TSplitButton'], description: 'A main action and a menu of others.' },
  { slug: 'toast', name: 'Toast', group: 'Overlays', components: ['Toaster', 'useToast'], replaces: ['TToaster'], description: 'Short notices that close by themselves.' },
  { slug: 'lightbox', name: 'Lightbox', group: 'Overlays', components: ['Lightbox'], replaces: ['TLightbox'], description: 'Images large, one at a time.' },
  { slug: 'table', name: 'Table', group: 'Data', components: ['Table'], replaces: [], description: 'Rows you lay out yourself.' },
  { slug: 'data-table', name: 'Data table', group: 'Data', components: ['DataTable'], replaces: ['TTable', 'TAdvancedTable', 'TEditableTable'], description: 'Sorting, search, filters, pages, choosing and editing rows.' },
  { slug: 'search', name: 'Search', group: 'Data', components: ['SearchForm', 'SearchResults', 'SearchFacets'], replaces: [], description: 'A search built from criteria, then run, and what it found: with a search engine, ranked, with its facets and the text that matched.' },
  { slug: 'stat-card', name: 'Stat card', group: 'Data', components: ['StatCard'], replaces: ['TStatCard'], description: 'A figure, its trend and its recent values.' },
  { slug: 'sparkline', name: 'Sparkline', group: 'Data', components: ['Sparkline'], replaces: ['TSparkline'], description: 'A tiny chart in a line of text.' },
  { slug: 'data-list', name: 'Data list', group: 'Data', components: ['DataList', 'DataListItem'], replaces: ['TDataGrid', 'TDataGridItem'], description: 'Labels and their values.' },
  { slug: 'log-view', name: 'Log view', group: 'Data', components: ['LogView'], replaces: ['TLogView'], description: 'Output that follows the end.' },
  { slug: 'code-view', name: 'Code view', group: 'Data', components: ['CodeView', 'CodeBlock'], replaces: ['TCodeBlock'], description: 'Code to read and copy.' },
  { slug: 'chart', name: 'Chart', group: 'Data', components: ['Chart'], replaces: ['TChart'], description: 'Lines, bars and pies, in the theme\'s chart colors.' },
  { slug: 'vector-map', name: 'Vector map', group: 'Data', components: ['VectorMap'], replaces: ['TVectorMap'], description: 'A world map, shaded by country.' },
  { slug: 'file-explorer', name: 'File explorer', group: 'Data', components: ['FileExplorer'], replaces: ['TFileExplorer'], description: 'Drives, folders and files over a provider: move, rename, upload.' },
  { slug: 'sortable', name: 'Sortable', group: 'Plugins', components: ['Sortable', 'SortableHandle'], replaces: ['TSortable'], description: 'A list dragged into a new order.' },
  { slug: 'sortable-tree', name: 'Sortable tree', group: 'Plugins', components: ['SortableTree'], replaces: ['TSortableTree'], description: 'Items dragged into order, and into each other.' },
  { slug: 'rich-editor', name: 'Rich editor', group: 'Plugins', components: ['RichEditor'], replaces: ['TRichEditor'], description: 'Formatted text, kept as HTML, on Tiptap.' },
  { slug: 'code-editor', name: 'Code editor', group: 'Plugins', components: ['CodeEditor'], replaces: ['TCodeEditor'], description: 'Monaco, in the theme\'s colors, from @ternarytech-io/gears-ui/code-editor.' },
  { slug: 'pdf-viewer', name: 'PDF viewer', group: 'Plugins', components: ['PdfViewer'], replaces: ['TPdfViewer'], description: 'A PDF\'s pages, with zoom, from @ternarytech-io/gears-ui/viewers.' },
  { slug: 'file-viewer', name: 'File viewer', group: 'Plugins', components: ['FileViewer', 'FileView'], replaces: ['TFileViewer', 'TFileView'], description: 'PDFs, Word, Excel, Markdown, CSV, text, images and media.' },
  { slug: 'code-section', name: 'Code section', group: 'Studio', components: ['SectionLayout', 'PanelList', 'CodeEditor'], replaces: [], description: 'The Studio\'s generated code, on the new parts.' },
  { slug: 'query-builder', name: 'Query builder', group: 'Studio', components: ['SectionLayout', 'DataTable', 'CodeEditor', 'ResizablePanelGroup'], replaces: [], description: 'The Studio\'s query section, on the new parts.' }
]

// Every component of Gears UI 0.x, to show which have a replacement yet.
export const legacyComponents = [
  'TAccentPicker', 'TAdvancedSelect', 'TAdvancedTable', 'TAlert', 'TAppLayout', 'TAuthLayout',
  'TAvatar', 'TBadge', 'TBreadcrumbs', 'TButton', 'TButtonGroup', 'TCard', 'TChart', 'TCheckbox',
  'TCheckboxTree', 'TCodeBlock', 'TCodeEditor', 'TColorModeButton', 'TColorPicker', 'TCommandPalette',
  'TContainerPicker', 'TContextMenu', 'TCopyButton', 'TDataGrid', 'TDataGridItem', 'TDatePicker',
  'TDensityPicker', 'TDropdown', 'TDropzone', 'TEditableTable', 'TEmpty', 'TFieldGroup',
  'TFileExplorer', 'TFileUpload', 'TFileView', 'TFileViewer', 'TFontPicker', 'TFormField', 'TIcon',
  'TIconPicker', 'TImageUpload', 'TInput', 'TInputMask', 'TInputNumber', 'TInputTags', 'TLightbox',
  'TListBox', 'TLogView', 'TMethodBadge', 'TModal', 'TNav', 'TNavPositionPicker', 'TPage',
  'TPagination', 'TPanelList', 'TPdfViewer', 'TProgress', 'TRadioGroup', 'TRadiusPicker',
  'TRangeSlider', 'TRating', 'TRichEditor', 'TScaledFrame', 'TSearchButton', 'TSectionLayout',
  'TSelect', 'TSelectMenu', 'TSeparator', 'TShell', 'TSkeleton', 'TSlideover', 'TSortable',
  'TSortableTree', 'TSparkline', 'TSpinner', 'TSplitButton', 'TSplitter', 'TStatCard', 'TSteps',
  'TSwitch', 'TTable', 'TTabs', 'TTextarea', 'TThemeBasePicker', 'TThemeScope', 'TTimeInput',
  'TToaster', 'TTooltip', 'TTopbar', 'TTree', 'TVectorMap'
]

export interface Example {
  title: string
  description?: string
  source: string
  component: object
}

const modules = import.meta.glob<{ default: object }>('./examples/*/*.vue', { eager: true })
const sources = import.meta.glob<string>('./examples/*/*.vue', { eager: true, query: '?raw', import: 'default' })

export function examples(slug: string): Example[] {
  return Object.keys(modules)
    .filter(path => path.startsWith(`./examples/${slug}/`))
    .sort()
    .map(path => {
      const raw = sources[path]
      const comment = raw.match(/^<!--\s*([\s\S]*?)\s*-->\s*/)
      const file = path.split('/').pop()!.replace(/\.vue$/, '').replace(/^\d+-/, '')
      return {
        title: file.charAt(0).toUpperCase() + file.slice(1).replace(/-/g, ' '),
        description: comment?.[1].replace(/\s+/g, ' '),
        source: (comment ? raw.slice(comment[0].length) : raw).trim(),
        component: modules[path].default
      }
    })
}
