// The home page's code samples. They're kept out of HomePage.vue because Vite's dependency scanner
// reads a .vue file's <script> blocks by pattern, and takes the imports in a sample that holds
// <script setup> for real ones (it tried to load @tailwindcss/vite in the browser).

export const install = `npm install @ternarytech-io/gears-ui @tabler/icons-vue vue vue-router tailwindcss @tailwindcss/vite`

export const setup = `// vite.config.ts
import tailwindcss from '@tailwindcss/vite'
export default defineConfig({
  plugins: [vue(), tailwindcss()],
  optimizeDeps: { exclude: ['@ternarytech-io/gears-ui'] }
})

// main.ts
import '@ternarytech-io/gears-ui/styles.css'`

export const usage = `<script setup lang="ts">
import { Button, Card, CardContent, CardHeader, CardTitle } from '@ternarytech-io/gears-ui'
import { IconPlus } from '@tabler/icons-vue'
<\/script>

<template>
  <Card>
    <CardHeader><CardTitle>Models</CardTitle></CardHeader>
    <CardContent>
      <Button><IconPlus /> New model</Button>
    </CardContent>
  </Card>
</template>`
