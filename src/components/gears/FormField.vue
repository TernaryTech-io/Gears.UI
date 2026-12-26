<script setup lang="ts">
// A labelled form field around one control, on shadcn-vue's Field. The label points at the control;
// `hint` sits at the label's end, `description` under the control, and an error replaces it (`error`
// true marks it invalid without a message). Gears' controls (SelectMenu, InputMask, DatePicker, …)
// pick up the id and the invalid state by themselves; shadcn-vue's take them from the slot:
// `<FormField v-slot="{ attrs }" label="Name"><Input v-bind="attrs" v-model="name" /></FormField>`.
// `orientation="horizontal"` puts the label beside a checkbox or switch.
import { computed, useId, useSlots } from 'vue'
import { Field, FieldContent, FieldDescription, FieldError, FieldLabel } from '../ui/field'
import { provideField } from '../../composables/useField'

const props = defineProps<{
  label?: string
  hint?: string
  description?: string
  error?: string | boolean
  required?: boolean
  id?: string
  orientation?: 'vertical' | 'horizontal' | 'responsive'
}>()

const slots = useSlots()
const fallback = useId()
const id = computed(() => props.id ?? fallback)
const invalid = computed(() => !!props.error)
const message = computed(() => typeof props.error === 'string' ? props.error : '')
const describedBy = computed(() => message.value || props.description ? `${id.value}-help` : undefined)
// The label's id, for a control that isn't a form element (a <label for> can't name it).
const labelId = computed(() => props.label || slots.label ? `${id.value}-label` : undefined)
provideField({ id: id.value, invalid, describedBy, labelId })

const attrs = computed(() => ({ id: id.value, 'aria-invalid': invalid.value || undefined, 'aria-describedby': describedBy.value }))
</script>

<template>
  <Field :orientation="orientation" :data-invalid="invalid || undefined">
    <template v-if="orientation === 'horizontal'">
      <slot :id="id" :invalid="invalid" :described-by="describedBy" :attrs="attrs" />
      <FieldContent>
        <FieldLabel v-if="label || $slots.label" :id="labelId" :for="id" class="font-normal">
          <slot name="label">{{ label }}</slot><span v-if="required" class="text-destructive" aria-hidden="true">*</span>
        </FieldLabel>
        <FieldError v-if="message" :id="`${id}-help`">{{ message }}</FieldError>
        <FieldDescription v-else-if="description" :id="`${id}-help`">{{ description }}</FieldDescription>
      </FieldContent>
    </template>
    <template v-else>
      <div v-if="label || hint || $slots.label" class="flex items-baseline justify-between gap-2">
        <FieldLabel :id="labelId" :for="id">
          <slot name="label">{{ label }}</slot><span v-if="required" class="text-destructive" aria-hidden="true">*</span>
        </FieldLabel>
        <span v-if="hint" class="text-xs text-muted-foreground">{{ hint }}</span>
      </div>
      <slot :id="id" :invalid="invalid" :described-by="describedBy" :attrs="attrs" />
      <FieldError v-if="message" :id="`${id}-help`">{{ message }}</FieldError>
      <FieldDescription v-else-if="description" :id="`${id}-help`">{{ description }}</FieldDescription>
    </template>
  </Field>
</template>
