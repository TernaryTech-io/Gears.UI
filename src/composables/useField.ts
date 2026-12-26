// A form field shares its id and state with the control inside it, so the label points at the
// control and an error marks it invalid without wiring each one by hand. Gears' own controls read
// it (useField); shadcn-vue's take it from FormField's slot (`v-bind="attrs"`).
import { computed, inject, provide, useId, type ComputedRef, type InjectionKey } from 'vue'

export interface FieldContext {
  id: string
  invalid: ComputedRef<boolean>
  describedBy: ComputedRef<string | undefined>
  /** The label's id: for a control a <label for> can't name, through aria-labelledby. */
  labelId?: ComputedRef<string | undefined>
}

const fieldKey: InjectionKey<FieldContext> = Symbol('gears-field')

export function provideField(context: FieldContext) {
  provide(fieldKey, context)
}

/** The control's id (its own, its field's or a new one), whether it's invalid, what describes it, and its label's id. */
export function useField(props: { id?: string; invalid?: boolean }) {
  const field = inject(fieldKey, null)
  const fallback = useId()
  const id = computed(() => props.id ?? field?.id ?? fallback)
  const invalid = computed(() => props.invalid || (field?.invalid.value ?? false))
  const describedBy = computed(() => field?.describedBy.value)
  const labelledBy = computed(() => field?.labelId?.value)
  /** For the control's element: id, aria-invalid and aria-describedby. */
  const attrs = computed(() => ({ id: id.value, 'aria-invalid': invalid.value || undefined, 'aria-describedby': describedBy.value }))
  return { id, invalid, describedBy, labelledBy, attrs }
}
