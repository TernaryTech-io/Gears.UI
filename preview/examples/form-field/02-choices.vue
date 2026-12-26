<!-- With `orientation="horizontal"`, the control comes first and the label and description beside it: for checkboxes and switches. A FieldSet and FieldGroup lay out several. -->
<script setup lang="ts">
import { ref } from 'vue'
import { Checkbox, FieldGroup, FieldLegend, FieldSet, FormField, Switch } from '@ternarytech-io/gears-ui'

const signups = ref(true)
const email = ref(false)
const terms = ref(false)
</script>

<template>
  <FieldSet class="max-w-md">
    <FieldLegend>Sign-in</FieldLegend>
    <FieldGroup>
      <FormField v-slot="{ attrs }" orientation="horizontal" label="Allow sign-ups" description="People can make their own account.">
        <Switch v-bind="attrs" v-model="signups" />
      </FormField>
      <FormField v-slot="{ attrs }" orientation="horizontal" label="Confirm by email" description="A link to click before the first sign-in.">
        <Switch v-bind="attrs" v-model="email" :disabled="!signups" />
      </FormField>
      <FormField v-slot="{ attrs }" orientation="horizontal" label="I've read the terms" :error="terms ? undefined : 'Needed to go on'">
        <Checkbox v-bind="attrs" v-model="terms" />
      </FormField>
    </FieldGroup>
  </FieldSet>
</template>
