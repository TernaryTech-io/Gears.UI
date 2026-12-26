<script setup lang="ts">
// The preset's own sample card (shadcn-vue's create page shows it for a2RMCurg), built from the
// tokens, to compare the look.
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@ternarytech-io/gears-ui'

const months = [['Dec', 52], ['Jan', 70], ['Feb', 57], ['Mar', 82], ['Apr', 48], ['May', 88]] as const
</script>

<template>
  <Card>
    <CardHeader>
      <CardTitle>Contribution History</CardTitle>
      <CardDescription>Last 6 months of activity</CardDescription>
    </CardHeader>
    <CardContent class="space-y-6">
      <div class="flex h-40 items-end gap-3">
        <div v-for="[month, value] in months" :key="month" class="flex h-full flex-1 flex-col items-center justify-end gap-2">
          <div class="w-full rounded-md bg-chart-2" :style="{ height: `${value}%` }" />
          <span class="text-xs text-muted-foreground">{{ month }}</span>
        </div>
      </div>
      <div class="grid grid-cols-2 gap-3">
        <div class="rounded-2xl bg-muted p-4">
          <div class="text-xs font-medium tracking-wide text-muted-foreground uppercase">Upcoming</div>
          <div class="font-heading text-lg font-semibold">May 25, 2024</div>
          <div class="text-sm text-muted-foreground">$1,000 scheduled</div>
        </div>
        <div class="rounded-2xl bg-muted p-4">
          <div class="text-xs font-medium tracking-wide text-muted-foreground uppercase">Auto-save plan</div>
          <div class="font-heading text-lg font-semibold">Accelerated</div>
          <div class="text-sm text-muted-foreground">Recurring weekly</div>
        </div>
      </div>
      <Button class="w-full">View Full Report</Button>
    </CardContent>
  </Card>
</template>
