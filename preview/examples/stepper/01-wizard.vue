<!-- The steps of a wizard (TSteps in 0.x): shadcn-vue's Stepper. v-model is the step; steps before it show done, and can be gone back to. -->
<script setup lang="ts">
import { ref } from 'vue'
import { IconCheck } from '@tabler/icons-vue'
import {
  Button, Stepper, StepperDescription, StepperIndicator, StepperItem, StepperSeparator, StepperTitle, StepperTrigger
} from '@ternarytech-io/gears-ui'

const steps = [
  { step: 1, title: 'Connection', description: 'Where the database is' },
  { step: 2, title: 'Tables', description: 'What to bring in' },
  { step: 3, title: 'Review', description: 'Check and import' }
]
const step = ref(2)
</script>

<template>
  <div class="max-w-2xl space-y-6">
    <Stepper v-model="step" class="flex w-full items-start gap-2">
      <StepperItem v-for="item in steps" :key="item.step" v-slot="{ state }" :step="item.step" class="relative flex w-full flex-col items-center justify-center">
        <StepperSeparator v-if="item.step !== steps.length"
          class="absolute top-4 right-[calc(-50%+20px)] left-[calc(50%+20px)] block h-0.5 shrink-0 rounded-full bg-muted group-data-[state=completed]:bg-primary" />
        <StepperTrigger as-child>
          <Button :variant="state === 'inactive' ? 'outline' : 'default'" size="icon-sm" class="z-10 shrink-0 rounded-full">
            <IconCheck v-if="state === 'completed'" />
            <StepperIndicator v-else class="bg-transparent text-inherit">{{ item.step }}</StepperIndicator>
          </Button>
        </StepperTrigger>
        <div class="mt-2 flex flex-col items-center text-center">
          <StepperTitle class="text-sm font-semibold">{{ item.title }}</StepperTitle>
          <StepperDescription class="text-xs text-muted-foreground">{{ item.description }}</StepperDescription>
        </div>
      </StepperItem>
    </Stepper>
    <div class="flex justify-between">
      <Button variant="outline" :disabled="step === 1" @click="step--">Back</Button>
      <Button :disabled="step === steps.length" @click="step++">Next</Button>
    </div>
  </div>
</template>
