<script setup lang="ts">
// The Studio's filter builder on the new parts: one group of conditions and nested groups, matching
// all or any of them. Edits the group in place.
import { IconBrackets, IconPlus, IconX } from '@tabler/icons-vue'
import { Button, Input, InputTags, NativeSelect, NativeSelectOption } from '@ternarytech-io/gears-ui'
import type { FieldType, FilterCondition, FilterGroup, FilterOperator, QueryField } from './mock'

defineOptions({ name: 'FilterGroupEditor' })
const props = withDefaults(defineProps<{ group: FilterGroup; fields: QueryField[]; depth?: number }>(), { depth: 0 })
const emit = defineEmits<{ remove: [] }>()

const MaxDepth = 3
const operatorLabels: Record<FilterOperator, string> = {
  Equals: 'is', NotEquals: 'is not', Contains: 'contains', NotContains: "doesn't contain", StartsWith: 'starts with',
  EndsWith: 'ends with', GreaterThan: 'greater than', GreaterThanOrEqual: 'at least', LessThan: 'less than',
  LessThanOrEqual: 'at most', Between: 'between', In: 'is any of', NotIn: 'is none of', IsEmpty: 'is empty', IsNotEmpty: 'is not empty'
}

function field(name: string) { return props.fields.find(f => f.name === name) }
function operators(c: FilterCondition) {
  return (field(c.field)?.operators ?? []).map(op => ({ label: operatorLabels[op], value: op }))
}
function kind(c: FilterCondition): 'none' | 'one' | 'two' | 'many' {
  if (c.operator === 'IsEmpty' || c.operator === 'IsNotEmpty') return 'none'
  if (c.operator === 'Between') return 'two'
  if (c.operator === 'In' || c.operator === 'NotIn') return 'many'
  return 'one'
}
function inputType(type: FieldType | undefined) {
  return type === 'DateTime' ? 'datetime-local' : type === 'Date' ? 'date' : type === 'Time' ? 'time' : 'text'
}
function placeholder(type: FieldType | undefined) {
  switch (type) {
    case 'Integer': return 'e.g. 42'
    case 'Decimal': case 'Double': return 'e.g. 19.99'
    case 'Key': return '24 hex digits'
    case 'Guid': return 'e.g. 3f2504e0-4f89-…'
    default: return 'Value'
  }
}

// The comparison a field starts with: "contains" for text, "is" otherwise.
function defaultOperator(f: QueryField | undefined): FilterOperator {
  return f?.operators.includes('Contains') ? 'Contains' : f?.operators[0] ?? 'Equals'
}
function newCondition(): FilterCondition {
  const first = props.fields.find(f => f.name !== 'Id') ?? props.fields[0]
  return { kind: 'condition', field: first?.name ?? '', operator: defaultOperator(first), value: first?.type === 'Boolean' ? 'true' : '', values: [] }
}
function addCondition() { props.group.children.push(newCondition()) }
function addGroup() {
  props.group.children.push({ kind: 'group', logic: props.group.logic === 'And' ? 'Or' : 'And', children: [newCondition()] })
}
function removeAt(index: number) { props.group.children.splice(index, 1) }

function setField(c: FilterCondition, name: string) {
  c.field = name
  if (!(field(name)?.operators ?? []).includes(c.operator)) c.operator = defaultOperator(field(name))
  c.value = field(name)?.type === 'Boolean' ? 'true' : ''
  c.values = []
}
function setOperator(c: FilterCondition, op: FilterOperator) {
  c.operator = op
  if (op === 'Between') c.values = [c.value ?? '', '']
  else if (op === 'In' || op === 'NotIn') c.values = c.value ? [c.value] : []
}
function setBetween(c: FilterCondition, index: number, value: string) {
  const values = [...(c.values ?? ['', ''])]
  values[index] = value
  c.values = values
}
const text = (value: unknown) => String(value ?? '')
</script>

<template>
  <div :class="['flex flex-col gap-2', depth > 0 && 'rounded-xl border bg-muted/40 p-3']">
    <div class="flex items-center gap-2 text-sm">
      <span class="text-muted-foreground">Match</span>
      <NativeSelect v-model="group.logic" size="sm" class="w-20" aria-label="Match all or any">
        <NativeSelectOption value="And">all</NativeSelectOption>
        <NativeSelectOption value="Or">any</NativeSelectOption>
      </NativeSelect>
      <span class="text-muted-foreground">of these</span>
      <Button v-if="depth > 0" variant="ghost" size="icon-xs" class="ms-auto" aria-label="Remove group" @click="emit('remove')"><IconX /></Button>
    </div>

    <template v-for="(child, index) in group.children" :key="index">
      <FilterGroupEditor v-if="child.kind === 'group'" :group="child" :fields="fields" :depth="depth + 1" @remove="removeAt(index)" />
      <div v-else class="flex flex-wrap items-start gap-1">
        <NativeSelect :model-value="child.field" size="sm" class="w-32" aria-label="Field" @update:model-value="setField(child, text($event))">
          <NativeSelectOption v-for="f in fields" :key="f.name" :value="f.name">{{ f.name }}</NativeSelectOption>
        </NativeSelect>
        <NativeSelect :model-value="child.operator" size="sm" class="w-36" aria-label="Comparison" @update:model-value="setOperator(child, $event as FilterOperator)">
          <NativeSelectOption v-for="op in operators(child)" :key="op.value" :value="op.value">{{ op.label }}</NativeSelectOption>
        </NativeSelect>
        <template v-if="kind(child) === 'one'">
          <NativeSelect v-if="field(child.field)?.type === 'Boolean'" :model-value="child.value ?? 'true'" size="sm" class="w-24" aria-label="Value"
            @update:model-value="child.value = text($event)">
            <NativeSelectOption value="true">true</NativeSelectOption>
            <NativeSelectOption value="false">false</NativeSelectOption>
          </NativeSelect>
          <Input v-else :model-value="child.value ?? ''" :type="inputType(field(child.field)?.type)" :placeholder="placeholder(field(child.field)?.type)"
            class="h-8 min-w-32 flex-1" aria-label="Value" @update:model-value="child.value = text($event)" />
        </template>
        <div v-else-if="kind(child) === 'two'" class="flex min-w-48 flex-1 items-center gap-1">
          <Input :model-value="child.values?.[0] ?? ''" :type="inputType(field(child.field)?.type)" class="h-8 flex-1" aria-label="From"
            @update:model-value="setBetween(child, 0, text($event))" />
          <span class="text-sm text-muted-foreground">and</span>
          <Input :model-value="child.values?.[1] ?? ''" :type="inputType(field(child.field)?.type)" class="h-8 flex-1" aria-label="To"
            @update:model-value="setBetween(child, 1, text($event))" />
        </div>
        <InputTags v-else-if="kind(child) === 'many'" :model-value="child.values ?? []" class="min-w-40 flex-1" placeholder="Type, then Enter"
          aria-label="Values" @update:model-value="child.values = $event" />
        <Button variant="ghost" size="icon-sm" aria-label="Remove condition" @click="removeAt(index)"><IconX /></Button>
      </div>
    </template>

    <div class="flex gap-1">
      <Button variant="ghost" size="xs" @click="addCondition"><IconPlus />Condition</Button>
      <Button v-if="depth + 1 < MaxDepth" variant="ghost" size="xs" @click="addGroup"><IconBrackets />Group</Button>
    </div>
  </div>
</template>
