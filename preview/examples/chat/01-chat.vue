<!-- A conversation: each turn a `Message` in `MessageScroller`, the person's in a `Bubble` and marked `scroll-anchor`, so a new question settles near the top and the reply streams in under it. `auto-scroll` follows the reply while the reader stays at the live edge; the field is an `InputGroup`. -->
<script setup lang="ts">
import { ref } from 'vue'
import {
  Bubble, BubbleContent, InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea, Message, MessageContent,
  MessageScroller, MessageScrollerButton, MessageScrollerContent, MessageScrollerItem, MessageScrollerProvider, MessageScrollerViewport
} from '@ternarytech-io/gears-ui'
import { IconArrowUp } from '@tabler/icons-vue'

interface Turn { id: string; role: 'user' | 'assistant'; text: string }
const turns = ref<Turn[]>([
  { id: 't1', role: 'user', text: 'What models does this project have?' },
  { id: 't2', role: 'assistant', text: 'Three: Customer, Job and Technician. A Job has one Customer and one Technician.' }
])
const draft = ref('')
const replying = ref(false)

/** A pretend reply, a few words at a time. */
function send() {
  const text = draft.value.trim()
  if (!text || replying.value) return
  turns.value.push({ id: `t${turns.value.length + 1}`, role: 'user', text })
  draft.value = ''
  const words = 'Added a Status to Job: Open, Scheduled or Done, Open by default. It\'s saved as one change; build it to update the database.'.split(' ')
  const reply = { id: `t${turns.value.length + 1}`, role: 'assistant' as const, text: '' }
  turns.value.push(reply)
  const live = turns.value[turns.value.length - 1]!
  replying.value = true
  const timer = setInterval(() => {
    const word = words.shift()
    if (word === undefined) {
      clearInterval(timer)
      replying.value = false
      return
    }
    live.text += (live.text ? ' ' : '') + word
  }, 80)
}

function keydown(event: KeyboardEvent) {
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault()
    send()
  }
}
</script>

<template>
  <div class="flex h-96 max-w-lg flex-col gap-3 rounded-xl border p-3">
    <MessageScrollerProvider auto-scroll>
      <MessageScroller class="flex-1">
        <MessageScrollerViewport>
          <MessageScrollerContent class="justify-end gap-4 p-1" :aria-busy="replying">
            <MessageScrollerItem v-for="turn in turns" :key="turn.id" :message-id="turn.id" :scroll-anchor="turn.role === 'user'">
              <Message :align="turn.role === 'user' ? 'end' : 'start'">
                <MessageContent>
                  <Bubble v-if="turn.role === 'user'" align="end" variant="muted"><BubbleContent>{{ turn.text }}</BubbleContent></Bubble>
                  <p v-else class="leading-relaxed">{{ turn.text }}</p>
                </MessageContent>
              </Message>
            </MessageScrollerItem>
          </MessageScrollerContent>
        </MessageScrollerViewport>
        <MessageScrollerButton />
      </MessageScroller>
    </MessageScrollerProvider>
    <InputGroup>
      <InputGroupTextarea v-model="draft" placeholder="Ask about the models…" aria-label="Message" @keydown="keydown" />
      <InputGroupAddon align="block-end">
        <InputGroupButton class="ms-auto" size="icon-sm" variant="default" :disabled="!draft.trim() || replying" aria-label="Send" @click="send">
          <IconArrowUp />
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  </div>
</template>
