<!-- Accordion: sections, one open at a time (or several, with type="multiple"). Collapsible: one part that opens and closes. -->
<script setup lang="ts">
import { ref } from 'vue'
import { IconSelector } from '@tabler/icons-vue'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger, Button, Collapsible, CollapsibleContent, CollapsibleTrigger } from '@ternarytech-io/gears-ui'

const open = ref(false)
</script>

<template>
  <div class="grid gap-8 md:grid-cols-2">
    <Accordion type="single" collapsible default-value="build">
      <AccordionItem value="build">
        <AccordionTrigger>What does a build do?</AccordionTrigger>
        <AccordionContent>It generates the project's code from its models and pages, compiles it and starts it.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="where">
        <AccordionTrigger>Where does it run?</AccordionTrigger>
        <AccordionContent>On the Gears server, in the environment you choose.</AccordionContent>
      </AccordionItem>
      <AccordionItem value="long">
        <AccordionTrigger>How long does it take?</AccordionTrigger>
        <AccordionContent>Usually under a minute.</AccordionContent>
      </AccordionItem>
    </Accordion>
    <Collapsible v-model:open="open" class="space-y-2">
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium">3 environments</span>
        <CollapsibleTrigger as-child><Button variant="ghost" size="icon-sm" aria-label="Show all"><IconSelector /></Button></CollapsibleTrigger>
      </div>
      <div class="rounded-lg border px-3 py-2 font-mono text-sm">Production</div>
      <CollapsibleContent class="space-y-2">
        <div class="rounded-lg border px-3 py-2 font-mono text-sm">Test</div>
        <div class="rounded-lg border px-3 py-2 font-mono text-sm">Development</div>
      </CollapsibleContent>
    </Collapsible>
  </div>
</template>
