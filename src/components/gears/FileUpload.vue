<script setup lang="ts">
// Files dropped on the area or chosen by clicking it (TFileUpload and TDropzone in 0.x). Without a
// `url`, nothing uploads: v-model holds them (one File, or an array with `multiple`) for the page to
// read or send, listed under the area with their size, each removable. With a `url`, each file
// uploads there as it's added (as `paramName` in a form, with `headers`), with its progress;
// `uploaded` or `error` follows each. `accept` limits the kinds (".txt,image/*"), `maxFiles` the
// count and `maxFilesize` the size in MB; files that don't fit are left out, and `rejected` says which.
import { computed, reactive, ref } from 'vue'
import { IconCheck, IconFile, IconUpload, IconX } from '@tabler/icons-vue'
import { cn } from 'cn'
import { Button } from '../ui/button'
import { Progress } from '../ui/progress'
import AnyIcon from './internal/AnyIcon.vue'
import { useField } from '../../composables/useField'
import type { IconRef } from '../../types'

const props = withDefaults(defineProps<{
  accept?: string
  multiple?: boolean
  maxFiles?: number
  maxFilesize?: number
  url?: string
  paramName?: string
  headers?: Record<string, string>
  label?: string
  description?: string
  icon?: IconRef
  disabled?: boolean
  invalid?: boolean
  id?: string
}>(), { paramName: 'file', label: 'Drop files here, or click to choose' })
const model = defineModel<File | File[] | null | undefined>()
const emit = defineEmits<{ rejected: [files: File[]]; uploaded: [file: File, response: unknown]; error: [file: File, message: string] }>()
const field = useField(props)

const input = ref<HTMLInputElement>()
const over = ref(false)
const files = computed(() => Array.isArray(model.value) ? model.value : model.value ? [model.value] : [])
// Uploads in progress (0–100), done, or failed, by file.
const progress = reactive(new Map<File, number>())
const failed = reactive(new Map<File, string>())

/** Does the file match `accept`: extensions (".txt"), types ("text/plain") or families ("image/*"). */
function accepts(file: File) {
  if (!props.accept) return true
  return props.accept.split(',').map(a => a.trim().toLowerCase()).filter(Boolean).some(rule =>
    rule.startsWith('.') ? file.name.toLowerCase().endsWith(rule)
      : rule.endsWith('/*') ? file.type.toLowerCase().startsWith(rule.slice(0, -1))
        : file.type.toLowerCase() === rule)
}

function add(list: FileList | File[]) {
  const incoming = [...list]
  const room = props.multiple ? (props.maxFiles ?? Infinity) - files.value.length : 1
  const fits = (f: File) => accepts(f) && (!props.maxFilesize || f.size <= props.maxFilesize * 1024 * 1024)
  const taken = incoming.filter(fits).slice(0, Math.max(0, room))
  const rejected = incoming.filter(f => !taken.includes(f))
  if (rejected.length) emit('rejected', rejected)
  if (!taken.length) return
  model.value = props.multiple ? [...files.value, ...taken] : taken[0]
  if (props.url) taken.forEach(upload)
}
function remove(file: File) {
  progress.delete(file)
  failed.delete(file)
  model.value = props.multiple ? files.value.filter(f => f !== file) : null
}

function upload(file: File) {
  const request = new XMLHttpRequest()
  const form = new FormData()
  form.append(props.paramName, file)
  progress.set(file, 0)
  failed.delete(file)
  request.upload.onprogress = event => { if (event.lengthComputable) progress.set(file, Math.round(event.loaded / event.total * 100)) }
  request.onload = () => {
    if (request.status >= 200 && request.status < 300) {
      progress.set(file, 100)
      let response: unknown = request.responseText
      try { response = JSON.parse(request.responseText) } catch { /* text */ }
      emit('uploaded', file, response)
    } else fail(file, `The server said ${request.status}${request.statusText ? ` ${request.statusText}` : ''}`)
  }
  request.onerror = () => fail(file, 'It couldn\'t be sent')
  request.open('POST', props.url!)
  for (const [name, value] of Object.entries(props.headers ?? {})) request.setRequestHeader(name, value)
  request.send(form)
}
function fail(file: File, message: string) {
  progress.delete(file)
  failed.set(file, message)
  emit('error', file, message)
}

function drop(event: DragEvent) {
  over.value = false
  if (!props.disabled && event.dataTransfer?.files.length) add(event.dataTransfer.files)
}
function chosen(event: Event) {
  const target = event.target as HTMLInputElement
  if (target.files?.length) add(target.files)
  target.value = ''
}
const size = (bytes: number) => bytes < 1024 ? `${bytes} B` : bytes < 1024 ** 2 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1024 ** 2).toFixed(1)} MB`
</script>

<template>
  <div class="grid gap-2">
    <button :id="field.id.value" type="button" :disabled="disabled" :aria-describedby="field.describedBy.value" :aria-invalid="field.invalid.value || undefined"
      :class="cn('flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-input bg-input/20 px-6 py-8 text-center text-sm transition-colors outline-none hover:bg-input/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive',
        over && 'border-primary bg-primary/5')"
      @click="input?.click()" @dragover.prevent="over = true" @dragleave="over = false" @drop.prevent="drop">
      <span class="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <AnyIcon v-if="icon" :icon="icon" class="size-5" /><IconUpload v-else class="size-5" />
      </span>
      <span class="font-medium">{{ label }}</span>
      <span v-if="description" class="text-muted-foreground">{{ description }}</span>
    </button>
    <input ref="input" type="file" class="hidden" :accept="accept" :multiple="multiple" tabindex="-1" aria-hidden="true" @change="chosen">
    <ul v-if="files.length" class="grid gap-1.5">
      <li v-for="file in files" :key="`${file.name}-${file.size}-${file.lastModified}`" class="flex items-center gap-3 rounded-xl border px-3 py-2 text-sm">
        <IconFile class="size-4 shrink-0 text-muted-foreground" />
        <div class="grid min-w-0 flex-1 gap-1">
          <div class="flex items-baseline gap-2">
            <span class="truncate">{{ file.name }}</span>
            <span class="shrink-0 text-xs text-muted-foreground tabular-nums">{{ size(file.size) }}</span>
          </div>
          <Progress v-if="progress.has(file) && progress.get(file)! < 100" :model-value="progress.get(file)" class="h-1" />
          <span v-if="failed.has(file)" class="text-xs text-destructive">{{ failed.get(file) }}</span>
        </div>
        <IconCheck v-if="progress.get(file) === 100" class="size-4 text-success" aria-label="Uploaded" />
        <Button variant="ghost" size="icon-xs" :aria-label="`Remove ${file.name}`" @click="remove(file)"><IconX /></Button>
      </li>
    </ul>
  </div>
</template>
