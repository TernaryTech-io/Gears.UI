<!-- The Studio's query section on the new parts, against mock data: saved queries in the panel; the builder (model, columns, filter, sort, and the SQL it makes) or the editor above the results, with a handle between them. Try "Edit as SQL", Ctrl+Enter in the editor, and saving. A trial run for moving the Studio (U6). -->
<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { IconAlertCircle, IconChevronDown, IconCode, IconDeviceFloppy, IconFilter, IconInfoCircle, IconPlayerPlay, IconPlus, IconSearch,
  IconSortAscending, IconSortDescending, IconUsers, IconX } from '@tabler/icons-vue'
import {
  Alert, AlertDescription, AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
  AlertDialogHeader, AlertDialogTitle, AlertTitle, Badge, Button, ButtonGroup, Card, CardContent, CardHeader, Dropdown, FormField, Input,
  InputGroup, InputGroupAddon, InputGroupInput, Label, NativeSelect, NativeSelectOptGroup, NativeSelectOption, PanelList, ResizableHandle,
  ResizablePanel, ResizablePanelGroup, SectionLayout, SelectMenu, Spinner, Switch, Tabs, TabsList, TabsTrigger, Tooltip, TooltipContent,
  TooltipTrigger, type DropdownItem, type PanelListItem
} from '@ternarytech-io/gears-ui'
import { CodeEditor, type CodeCompletion } from '@ternarytech-io/gears-ui/code-editor'
import {
  api, environmentKinds, errorText,
  type EnvironmentKind, type FilterGroup, type QueryModel, type QueryResult, type QuerySchema, type SavedQuery, type Translation
} from '../../studio/mock'
import FilterGroupEditor from '../../studio/FilterGroupEditor.vue'
import QueryResults from '../../studio/QueryResults.vue'

const mode = ref('builder')
const environment = ref<EnvironmentKind>('Development')
const schema = ref<QuerySchema | null>(null)
const sourceName = ref<string | undefined>()
const columns = ref<string[]>([])
const filter = ref<FilterGroup>({ kind: 'group', logic: 'And', children: [] })
const sort = ref<{ field: string; descending: boolean }[]>([])
const pageSize = ref(25)
const page = ref(1)
const translation = ref<Translation | null>(null)
const translateError = ref('')
const result = ref<QueryResult | null>(null)
const error = ref('')
const busy = ref(false)
const raw = ref('')
const allowWrites = ref(false)
const maximized = ref(false)

const source = computed(() => schema.value?.sources.find(s => s.name === sourceName.value))
const dialectNames: Record<string, string> = {
  PostgreSql: 'PostgreSQL', SqlServer: 'SQL Server', MySql: 'MySQL', Sqlite: 'SQLite', MongoDb: 'MongoDB', LiteDb: 'LiteDB'
}
const dialect = computed(() => dialectNames[schema.value?.dialect ?? ''] ?? schema.value?.dialect ?? '')
// Models, listed under their categories.
const sourceGroups = computed(() => {
  const groups = new Map<string, string[]>()
  for (const s of schema.value?.sources ?? []) groups.set(s.category, [...(groups.get(s.category) ?? []), s.name])
  return [...groups]
})
const fieldItems = computed(() => source.value?.fields.map(f => f.name) ?? [])
const query = computed<QueryModel | null>(() => sourceName.value ? {
  source: sourceName.value,
  columns: columns.value,
  filter: filter.value,
  sort: sort.value.filter(s => s.field),
  skip: (page.value - 1) * pageSize.value,
  take: pageSize.value
} : null)

// Suggestions for the editor: the models and fields (by name; stored names can differ after renames).
const completions = computed<CodeCompletion[]>(() => [
  ...(schema.value?.sources ?? []).map(s => ({ label: s.name, kind: 'table' as const, detail: s.category })),
  ...(source.value?.fields ?? []).map(f => ({ label: f.name, kind: 'field' as const, detail: f.type })),
  ...['SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'ORDER BY', 'GROUP BY', 'LIMIT', 'COUNT(*)'].map(k => ({ label: k, kind: 'keyword' as const }))
])

async function loadSchema() {
  error.value = ''
  try {
    const previous = sourceName.value
    schema.value = await api.querySchema(environment.value)
    sourceName.value = schema.value.sources.find(s => s.name === previous)?.name ?? schema.value.sources[0]?.name
  } catch (e) {
    schema.value = null
    error.value = errorText(e, 'The models could not be loaded.')
  }
}
onMounted(() => {
  loadSchema()
  loadSaved()
})
watch(environment, () => {
  allowWrites.value = false
  result.value = null
  loadSchema()
})

// A new model starts a new query (unless a saved query is being opened).
let opening = false
watch(sourceName, () => {
  if (opening) return
  columns.value = []
  filter.value = { kind: 'group', logic: 'And', children: [] }
  sort.value = []
  page.value = 1
  result.value = null
})

// The native query follows the builder as it changes.
let timer: ReturnType<typeof setTimeout> | undefined
watch(query, value => {
  clearTimeout(timer)
  if (!value) return
  timer = setTimeout(async () => {
    try {
      translation.value = await api.translateQuery(value)
      translateError.value = ''
    } catch (e) {
      translateError.value = errorText(e, 'The query could not be translated.')
    }
  }, 300)
}, { deep: true, immediate: true })

async function run() {
  if (!query.value) return
  error.value = ''
  busy.value = true
  try {
    const response = await api.runQuery(query.value)
    translation.value = response.query
    result.value = response.result
  } catch (e) {
    error.value = errorText(e, 'The query failed.')
  } finally {
    busy.value = false
  }
}

async function runRaw() {
  error.value = ''
  busy.value = true
  try {
    result.value = await api.rawQuery(raw.value, allowWrites.value)
  } catch (e) {
    error.value = errorText(e, 'The query failed.')
  } finally {
    busy.value = false
  }
}

function setPage(value: number) {
  page.value = value
  run()
}

// Opens the editor with the builder's query in the provider's language.
function editTranslation() {
  if (translation.value) raw.value = translation.value.text
  result.value = null
  mode.value = 'editor'
}

// ---- Saved queries ----
const saved = ref<SavedQuery[]>([])
const current = ref<SavedQuery | null>(null)
const queryName = ref('Untitled query')
const savedSearch = ref('')
const saving = ref(false)

const matching = computed(() => saved.value.filter(q => q.name.toLowerCase().includes(savedSearch.value.trim().toLowerCase())))
const listItem = (q: SavedQuery): PanelListItem => ({
  value: q.id, label: q.name, icon: q.mode === 'Editor' ? 'code' : 'filter',
  trailing: q.environment !== 'Development' ? q.environment.slice(0, 4) : undefined,
  title: q.shared && !q.mine ? `By ${q.ownerName}` : undefined
})
const privateQueries = computed(() => matching.value.filter(q => !q.shared).map(listItem))
const sharedQueries = computed(() => matching.value.filter(q => q.shared).map(listItem))
const canSave = computed(() => mode.value === 'builder' ? !!sourceName.value : raw.value.trim().length > 0)

async function loadSaved() {
  try {
    saved.value = await api.savedQueries()
  } catch (e) {
    error.value = errorText(e, 'Saved queries could not be loaded.')
  }
}

// Starts a new, unsaved query.
function newQuery() {
  current.value = null
  queryName.value = 'Untitled query'
  raw.value = ''
  columns.value = []
  filter.value = { kind: 'group', logic: 'And', children: [] }
  sort.value = []
  page.value = 1
  result.value = null
}

async function openQuery(id: string) {
  const q = saved.value.find(s => s.id === id)
  if (!q) return
  current.value = q
  queryName.value = q.name
  result.value = null
  page.value = 1
  if (environment.value !== q.environment) {
    environment.value = q.environment
    await loadSchema()
  }
  if (q.mode === 'Editor') {
    mode.value = 'editor'
    raw.value = q.definition
    return
  }
  mode.value = 'builder'
  try {
    const definition = JSON.parse(q.definition) as Partial<QueryModel>
    opening = true
    sourceName.value = definition.source
    columns.value = definition.columns ?? []
    filter.value = definition.filter ?? { kind: 'group', logic: 'And', children: [] }
    sort.value = definition.sort ?? []
    pageSize.value = definition.take ?? 25
    await nextTick()
  } catch {
    error.value = `${q.name} couldn't be read.`
  } finally {
    opening = false
  }
}

// Saves the query: over the open one when it's yours to change, else as a new one.
async function saveQuery(asNew = false, shared?: boolean) {
  if (!canSave.value) return
  saving.value = true
  error.value = ''
  const input = {
    name: queryName.value.trim() || 'Untitled query',
    shared: shared ?? current.value?.shared ?? false,
    mode: mode.value === 'editor' ? 'Editor' as const : 'Builder' as const,
    environment: environment.value,
    definition: mode.value === 'editor' ? raw.value : JSON.stringify({ source: sourceName.value, columns: columns.value, filter: filter.value, sort: sort.value, take: pageSize.value })
  }
  try {
    current.value = current.value && current.value.canEdit && !asNew
      ? await api.updateQuery(current.value.id, input)
      : await api.createQuery(asNew && current.value ? { ...input, name: `${input.name} (copy)`, shared: false } : input)
    queryName.value = current.value.name
    await loadSaved()
  } catch (e) {
    error.value = errorText(e, 'The query could not be saved.')
  } finally {
    saving.value = false
  }
}

// Delete asks first, in an Alert Dialog.
const deleting = ref<SavedQuery | null>(null)
const deleteOpen = ref(false)
function askDelete(q: SavedQuery) {
  deleting.value = q
  deleteOpen.value = true
}
async function deleteQuery(q: SavedQuery) {
  try {
    await api.deleteQuery(q.id)
    if (current.value?.id === q.id) newQuery()
    await loadSaved()
  } catch (e) {
    error.value = errorText(e, 'The query could not be deleted.')
  }
}

const saveMenu = computed<DropdownItem[][]>(() => [[
  { label: 'Save as a copy', icon: 'copy-plus', disabled: !current.value || !canSave.value, onSelect: () => saveQuery(true) },
  {
    label: current.value?.shared ? 'Make it private' : 'Share with the project', icon: current.value?.shared ? 'lock' : 'users',
    disabled: !current.value?.canEdit, onSelect: () => saveQuery(false, !current.value?.shared)
  }
], [
  { label: 'Delete', icon: 'trash', color: 'error', disabled: !current.value?.canEdit, onSelect: () => current.value && askDelete(current.value) }
]])

function addSort() {
  const used = new Set(sort.value.map(s => s.field))
  const fields = source.value?.fields ?? []
  const next = fields.find(f => f.name !== 'Id' && !used.has(f.name)) ?? fields.find(f => !used.has(f.name))
  sort.value.push({ field: next?.name ?? '', descending: false })
}
</script>
<template>
  <div class="flex h-[52rem] flex-col overflow-hidden rounded-xl bg-background ring-1 ring-border">
    <SectionLayout title="Query builder" storage-key="example-query">
      <template #panel-header>
        <div class="flex flex-col gap-2 border-b p-3">
          <Button variant="outline" size="sm" class="w-full" @click="newQuery"><IconPlus />New query</Button>
          <InputGroup class="h-8">
            <InputGroupAddon><IconSearch /></InputGroupAddon>
            <InputGroupInput v-model="savedSearch" placeholder="Search queries…" aria-label="Search queries" />
          </InputGroup>
        </div>
      </template>
      <template #panel>
        <PanelList :model-value="current?.id" heading="Private" :items="privateQueries" empty="Queries you save show here."
          @update:model-value="id => id && openQuery(id)" />
        <PanelList :model-value="current?.id" heading="Shared" :items="sharedQueries" empty="Share a query to show it to the whole project."
          @update:model-value="id => id && openQuery(id)" />
      </template>

      <div class="flex min-h-0 flex-1 flex-col gap-3">
        <div class="flex flex-none flex-wrap items-center justify-between gap-3">
          <div class="flex min-w-0 flex-1 items-center gap-3">
            <Tabs v-model="mode">
              <TabsList>
                <TabsTrigger value="builder"><IconFilter />Builder</TabsTrigger>
                <TabsTrigger value="editor"><IconCode />Editor</TabsTrigger>
              </TabsList>
            </Tabs>
            <Input v-model="queryName" class="h-8 max-w-72 border-transparent bg-transparent font-medium shadow-none hover:border-input dark:bg-transparent"
              aria-label="Query name" />
            <Badge v-if="current?.shared" variant="secondary"><IconUsers />Shared</Badge>
          </div>
          <div class="flex items-center gap-2 text-sm text-muted-foreground">
            <NativeSelect v-model="environment" size="sm" class="w-36" aria-label="Environment">
              <NativeSelectOption v-for="e in environmentKinds" :key="e" :value="e">{{ e }}</NativeSelectOption>
            </NativeSelect>
            <span class="hidden whitespace-nowrap xl:inline">database<template v-if="schema"> · {{ dialect }}</template></span>
            <ButtonGroup>
              <Button variant="outline" size="sm" :disabled="!canSave || saving" @click="saveQuery()"><Spinner v-if="saving" /><IconDeviceFloppy v-else />Save</Button>
              <Dropdown :items="saveMenu" align="end">
                <Button variant="outline" size="icon-sm" aria-label="More save options"><IconChevronDown /></Button>
              </Dropdown>
            </ButtonGroup>
          </div>
        </div>

        <Alert v-if="error" variant="destructive" class="flex-none">
          <IconAlertCircle /><AlertTitle>{{ error }}</AlertTitle>
          <Button variant="ghost" size="icon-xs" class="absolute top-2.5 right-2.5" aria-label="Dismiss" @click="error = ''"><IconX /></Button>
        </Alert>
        <Alert v-if="schema && !schema.sources.length" variant="info" class="flex-none">
          <IconInfoCircle />
          <AlertTitle>{{ environment === 'Development' ? 'No models yet' : `Nothing in ${environment} yet` }}</AlertTitle>
          <AlertDescription>
            {{ environment === 'Development' ? 'Design and save a model on the Model tab, then query its data here.' : `Promote to ${environment} on the Environments tab, then query its data here.` }}
          </AlertDescription>
        </Alert>

        <QueryResults v-if="schema?.sources.length && maximized" v-model:maximized="maximized" :result="result" :paged="mode === 'builder'"
          :page="page" :page-size="pageSize" @update:page="setPage" />
        <ResizablePanelGroup v-else-if="schema?.sources.length" direction="vertical" auto-save-id="gears-query" class="min-h-0 flex-1">
          <ResizablePanel :default-size="45" :min-size="20" class="flex flex-col pb-2">
            <!-- Builder: the query's parts across the top, with the translation beside them -->
            <Card v-if="mode === 'builder'" class="min-h-0 flex-1 gap-0 overflow-hidden py-0">
              <CardHeader class="flex flex-wrap items-end gap-3 border-b py-3">
                <FormField label="Model" class="w-52">
                  <NativeSelect v-model="sourceName" size="sm">
                    <NativeSelectOptGroup v-for="[category, names] in sourceGroups" :key="category" :label="category">
                      <NativeSelectOption v-for="n in names" :key="n" :value="n">{{ n }}</NativeSelectOption>
                    </NativeSelectOptGroup>
                  </NativeSelect>
                </FormField>
                <FormField label="Columns" class="min-w-52 flex-1">
                  <SelectMenu v-model="columns" :items="fieldItems" multiple placeholder="All columns" size="sm" />
                </FormField>
                <FormField label="Rows per page" class="w-auto">
                  <NativeSelect :model-value="String(pageSize)" size="sm" class="w-24" @update:model-value="pageSize = Number($event); page = 1">
                    <NativeSelectOption v-for="n in [10, 25, 50, 100, 250]" :key="n" :value="String(n)">{{ n }}</NativeSelectOption>
                  </NativeSelect>
                </FormField>
                <Button size="sm" :disabled="busy" @click="page = 1; run()"><Spinner v-if="busy" /><IconPlayerPlay v-else />Run</Button>
              </CardHeader>

              <CardContent class="grid min-h-0 flex-1 gap-6 overflow-auto py-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1.2fr)]">
                <div v-if="source" class="min-w-0">
                  <p class="mb-2 text-sm font-medium">Filter</p>
                  <FilterGroupEditor :group="filter" :fields="source.fields" />
                </div>

                <div class="min-w-0">
                  <p class="mb-2 text-sm font-medium">Sort</p>
                  <div class="flex flex-col gap-1">
                    <div v-for="(s, i) in sort" :key="i" class="flex items-center gap-1">
                      <NativeSelect v-model="s.field" size="sm" class="flex-1" aria-label="Sort field">
                        <NativeSelectOption v-for="f in fieldItems" :key="f" :value="f">{{ f }}</NativeSelectOption>
                      </NativeSelect>
                      <Tooltip>
                        <TooltipTrigger as-child>
                          <Button variant="outline" size="icon-sm" :aria-label="s.descending ? 'Descending' : 'Ascending'" @click="s.descending = !s.descending">
                            <IconSortDescending v-if="s.descending" /><IconSortAscending v-else />
                          </Button>
                        </TooltipTrigger>
                        <TooltipContent>{{ s.descending ? 'Descending' : 'Ascending' }}</TooltipContent>
                      </Tooltip>
                      <Button variant="ghost" size="icon-sm" aria-label="Remove sort" @click="sort.splice(i, 1)"><IconX /></Button>
                    </div>
                    <div><Button variant="ghost" size="xs" @click="addSort"><IconPlus />Sort by</Button></div>
                  </div>
                </div>

                <div class="flex min-h-48 min-w-0 flex-col gap-2">
                  <div class="flex items-center justify-between gap-2">
                    <Tooltip>
                      <TooltipTrigger as-child><span class="text-sm font-medium" tabindex="0">{{ dialect }} query</span></TooltipTrigger>
                      <TooltipContent class="max-w-64">What runs on the database. Values show inline; the server sends them as parameters.</TooltipContent>
                    </Tooltip>
                    <Button variant="outline" size="xs" :disabled="!translation" @click="editTranslation">
                      <IconCode />Edit as {{ schema.language === 'json' ? 'JSON' : 'SQL' }}
                    </Button>
                  </div>
                  <Alert v-if="translateError" variant="warning"><IconAlertCircle /><AlertTitle>{{ translateError }}</AlertTitle></Alert>
                  <Alert v-for="w in translation?.warnings ?? []" :key="w" variant="info"><IconInfoCircle /><AlertDescription>{{ w }}</AlertDescription></Alert>
                  <CodeEditor :model-value="translation?.text ?? ''" :language="translation?.language ?? schema.language" read-only
                    :line-numbers="false" label="Translated query" class="min-h-0 flex-1" />
                </div>
              </CardContent>
            </Card>

            <!-- Editor: the query in the provider's language replaces the builder -->
            <Card v-else class="min-h-0 flex-1 gap-0 overflow-hidden py-0">
              <CardHeader class="flex flex-wrap items-center justify-between gap-3 border-b py-3">
                <span class="text-sm text-muted-foreground">
                  {{ schema.language === 'json' ? 'A MongoDB command document, such as find or aggregate.' : `${dialect} SQL.` }}
                  Ctrl+Enter runs it.
                </span>
                <div class="flex items-center gap-3">
                  <div v-if="schema.canWrite && environment === 'Development'" class="flex items-center gap-2">
                    <Switch id="query-writes" v-model="allowWrites" /><Label for="query-writes">Allow changes</Label>
                  </div>
                  <span v-else-if="environment !== 'Development'" class="text-sm text-muted-foreground">Read-only. {{ environment }} changes through its app.</span>
                  <span v-else class="text-sm text-muted-foreground">Read-only. Only project owners can change data.</span>
                  <Button size="sm" :disabled="busy || !raw.trim()" @click="runRaw"><Spinner v-if="busy" /><IconPlayerPlay v-else />Run</Button>
                </div>
              </CardHeader>
              <CodeEditor v-model="raw" :language="schema.language" :completions="completions" label="Query" flush class="min-h-0 flex-1" @run="runRaw" />
            </Card>
          </ResizablePanel>
          <ResizableHandle with-handle />
          <ResizablePanel :default-size="55" :min-size="15" class="flex flex-col pt-2">
            <QueryResults v-model:maximized="maximized" :result="result" :paged="mode === 'builder'" :page="page" :page-size="pageSize" @update:page="setPage" />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </SectionLayout>

    <AlertDialog v-model:open="deleteOpen">
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {{ deleting?.name }}?</AlertDialogTitle>
          <AlertDialogDescription>{{ deleting?.shared ? 'It goes for everyone in the project.' : 'Only you can see it, and it can\'t be brought back.' }}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction variant="destructive" @click="deleting && deleteQuery(deleting)">Delete</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </div>
</template>
