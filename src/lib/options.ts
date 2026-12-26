// Items given as plain values or as { label, value } objects, made one shape.
import type { SelectOption } from '../types'

export function toOptions<T>(items: (T | SelectOption<T>)[]): SelectOption<T>[] {
  return items.map(item => item !== null && typeof item === 'object' && 'value' in (item as object) && 'label' in (item as object)
    ? item as SelectOption<T>
    : { label: String(item), value: item as T })
}

/** Options in runs of the same group, keeping their order; ungrouped ones have the group ''. */
export function grouped<T>(options: SelectOption<T>[]): { group: string; options: SelectOption<T>[] }[] {
  const groups: { group: string; options: SelectOption<T>[] }[] = []
  for (const option of options) {
    const group = option.group ?? ''
    const last = groups[groups.length - 1]
    if (last && last.group === group) last.options.push(option)
    else groups.push({ group, options: [option] })
  }
  return groups
}

/** The classes of shadcn-vue's Input, for Gears controls that look like one. */
export const inputLook = 'bg-input/30 border-input focus-within:border-ring focus-within:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 rounded-4xl border text-base transition-colors focus-within:ring-3 aria-invalid:ring-3 md:text-sm w-full min-w-0 outline-none'
