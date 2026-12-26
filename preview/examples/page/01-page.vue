<!-- A page's header (pretitle, title, description, actions) and its body, capped in width. `narrow` suits forms and wizards, `wide` uses the whole width; `fill` takes the height left and scrolls in its own panels, and `flush` drops the header and padding for a SectionLayout. -->
<script setup lang="ts">
import { IconPlus, IconUpload } from '@tabler/icons-vue'
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Page } from '@ternarytech-io/gears-ui'
</script>

<template>
  <div class="rounded-xl bg-background py-2 ring-1 ring-border">
    <Page pretitle="Online Shop" title="Models" description="The data the application keeps: its tables, their fields and how they relate." wide>
      <template #actions>
        <Button variant="outline"><IconUpload />Import</Button>
        <Button><IconPlus />New model</Button>
      </template>
      <div class="grid gap-4 sm:grid-cols-3">
        <Card v-for="model in ['Customer', 'Order', 'Product']" :key="model">
          <CardHeader>
            <CardTitle>{{ model }}</CardTitle>
            <CardDescription>8 fields · 2 relations</CardDescription>
          </CardHeader>
          <CardContent class="text-sm text-muted-foreground">Last changed today.</CardContent>
        </Card>
      </div>
    </Page>
  </div>
</template>
