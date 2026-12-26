<!-- Log output: lines with times and levels, or one block of `text`. It follows the end as output arrives; scrolling up stops that (v-model:follow), and scrolling back to the end starts it again. -->
<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { Button, LogView, type LogLine } from '@ternarytech-io/gears-ui'

const messages: [string, LogLine['level']?][] = [['GET /api/orders 200 12ms'], ['Cache warmed', 'muted'], ['Slow query: 812ms', 'warning'], ['POST /api/orders 201 34ms'],
  ['Deployed version 1.4.2', 'highlight'], ['Connection reset by peer', 'error']]
const lines = ref<LogLine[]>(Array.from({ length: 12 }, (_, i) => ({ id: i, time: `12:00:${String(i).padStart(2, '0')}`, text: messages[i % messages.length]![0], level: messages[i % messages.length]![1] })))
const follow = ref(true)
let n = lines.value.length
const timer = setInterval(() => {
  const [text, level] = messages[n % messages.length]!
  lines.value = [...lines.value, { id: n, time: `12:${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`, text, level }]
  n++
}, 1000)
onBeforeUnmount(() => clearInterval(timer))
const build = 'Restoring packages…\nBuilding Orders.Api\n  Orders.Api -> bin/Release/net10.0/Orders.Api.dll\nBuild succeeded.\n    0 Warning(s)\n    0 Error(s)'
</script>

<template>
  <div class="grid gap-4 lg:grid-cols-2">
    <div class="grid gap-2">
      <LogView v-model:follow="follow" :lines="lines" max-height="14rem" />
      <div class="flex items-center gap-2 text-sm text-muted-foreground">
        Following: {{ follow ? 'yes' : 'no' }}
        <Button v-if="!follow" size="xs" variant="outline" @click="follow = true">Jump to the end</Button>
      </div>
    </div>
    <LogView :text="build" max-height="14rem" />
  </div>
</template>
