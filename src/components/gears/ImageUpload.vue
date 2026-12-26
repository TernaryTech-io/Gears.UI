<script setup lang="ts">
// One image, such as a logo: drop it or click to choose, see it, replace or remove it. It's checked
// before it's taken: its type (`accept`), that it's `square` when asked, and that its sides are
// between `minSize` and `maxSize` pixels. A refused image says why, under the area, and in a
// `rejected` event. v-model holds the File chosen, or the address of the current image (a string);
// nothing uploads.
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { IconPhoto, IconTrash, IconUpload } from '@tabler/icons-vue'
import { cn } from 'cn'
import { Button } from '../ui/button'
import { useField } from '../../composables/useField'

const props = withDefaults(defineProps<{
  accept?: string
  square?: boolean
  minSize?: number
  maxSize?: number
  label?: string
  disabled?: boolean
  invalid?: boolean
  id?: string
}>(), { accept: 'image/png,image/jpeg,image/svg+xml,image/webp', label: 'Drop an image, or click to choose' })
const model = defineModel<File | string | null | undefined>()
const emit = defineEmits<{ rejected: [reason: string, file: File] }>()
const field = useField(props)

const input = ref<HTMLInputElement>()
const over = ref(false)
const problem = ref('')

// What the area shows: the chosen file through an object URL, or the address it was given.
const objectUrl = ref<string>()
watch(model, value => {
  if (objectUrl.value) URL.revokeObjectURL(objectUrl.value)
  objectUrl.value = value instanceof File ? URL.createObjectURL(value) : undefined
}, { immediate: true })
onBeforeUnmount(() => { if (objectUrl.value) URL.revokeObjectURL(objectUrl.value) })
const src = computed(() => objectUrl.value ?? (typeof model.value === 'string' ? model.value : undefined))

function sides(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const image = new Image()
    image.onload = () => { resolve({ width: image.naturalWidth, height: image.naturalHeight }); URL.revokeObjectURL(url) }
    image.onerror = () => { reject(new Error('unreadable')); URL.revokeObjectURL(url) }
    image.src = url
  })
}
async function take(file: File) {
  problem.value = ''
  const types = props.accept.split(',').map(t => t.trim())
  const typeOk = types.some(t => t.endsWith('/*') ? file.type.startsWith(t.slice(0, -1)) : t.startsWith('.') ? file.name.toLowerCase().endsWith(t) : file.type === t)
  let reason = typeOk ? '' : 'That kind of file isn\'t an image this takes.'
  if (!reason && file.type !== 'image/svg+xml') {
    try {
      const { width, height } = await sides(file)
      if (props.square && width !== height) reason = `It needs to be square; this one is ${width} × ${height}.`
      else if (props.minSize && Math.min(width, height) < props.minSize) reason = `It needs to be at least ${props.minSize} pixels a side.`
      else if (props.maxSize && Math.max(width, height) > props.maxSize) reason = `It can be at most ${props.maxSize} pixels a side.`
    } catch { reason = 'It couldn\'t be read as an image.' }
  }
  if (reason) {
    problem.value = reason
    emit('rejected', reason, file)
  } else model.value = file
}
function drop(event: DragEvent) {
  over.value = false
  const file = event.dataTransfer?.files[0]
  if (file && !props.disabled) void take(file)
}
function chosen(event: Event) {
  const target = event.target as HTMLInputElement
  if (target.files?.[0]) void take(target.files[0])
  target.value = ''
}
</script>

<template>
  <div class="grid gap-2">
    <div class="flex items-center gap-4">
      <button :id="field.id.value" type="button" :disabled="disabled" :aria-describedby="field.describedBy.value"
        :aria-invalid="field.invalid.value || !!problem || undefined" :aria-label="src ? 'Replace the image' : label"
        :class="cn('relative flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-input bg-input/20 transition-colors outline-none hover:bg-input/40 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50 aria-invalid:border-destructive',
          src && 'border-solid', over && 'border-primary bg-primary/5')"
        @click="input?.click()" @dragover.prevent="over = true" @dragleave="over = false" @drop.prevent="drop">
        <img v-if="src" :src="src" alt="" class="size-full object-contain p-2">
        <IconPhoto v-else class="size-8 text-muted-foreground" />
      </button>
      <div class="grid gap-2 text-sm">
        <span class="text-muted-foreground">{{ label }}</span>
        <div class="flex gap-2">
          <Button variant="outline" size="sm" :disabled="disabled" @click="input?.click()"><IconUpload />{{ src ? 'Replace' : 'Choose' }}</Button>
          <Button v-if="src" variant="ghost" size="sm" :disabled="disabled" @click="model = null; problem = ''"><IconTrash />Remove</Button>
        </div>
      </div>
    </div>
    <p v-if="problem" class="text-sm text-destructive" role="alert">{{ problem }}</p>
    <input ref="input" type="file" class="hidden" :accept="accept" tabindex="-1" aria-hidden="true" @change="chosen">
  </div>
</template>
