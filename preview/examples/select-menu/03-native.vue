<!-- shadcn-vue's Native Select: the browser's own list, best on phones and for short lists in dense forms. -->
<script setup lang="ts">
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from '@ternarytech-io/gears-ui'
</script>

<template>
  <NativeSelect class="max-w-md">
    <NativeSelectOption value="">Choose a time zone</NativeSelectOption>
    <NativeSelectOptGroup label="Europe">
      <NativeSelectOption value="Europe/Berlin">Berlin</NativeSelectOption>
      <NativeSelectOption value="Europe/London">London</NativeSelectOption>
    </NativeSelectOptGroup>
    <NativeSelectOptGroup label="America">
      <NativeSelectOption value="America/New_York">New York</NativeSelectOption>
      <NativeSelectOption value="America/Chicago">Chicago</NativeSelectOption>
    </NativeSelectOptGroup>
  </NativeSelect>
</template>
