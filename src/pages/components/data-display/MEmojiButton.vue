<script setup lang="ts">
import { ref } from 'vue'
import { MEmojiButton } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const emojiButtonProps: PropDef[] = [
  { name: 'emoji', type: 'string', default: "'😀'", description: 'Default/current emoji shown before any hover cycling or click' },
  { name: 'size', type: 'number', default: '28', description: 'Emoji font size in pixels (the button itself is size + 12px)' },
  { name: 'label', type: 'string', description: "Accessible label — defaults to 'Emoji {emoji}'" },
  { name: 'randomOnHover', type: 'boolean', default: 'true', description: 'Cycle to a random emoji on hover (Discord-style)' },
  { name: 'category', type: 'string', description: "Limit the random pool to a category id (e.g. 'smileys', 'animals') when randomOnHover is on" },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables interaction' },
]

const emojiButtonEvents: EventDef[] = [
  { name: 'click', payload: 'string', description: 'Emitted on click with the currently displayed emoji (whatever hover last cycled to)' },
]

const selectedEmoji = ref('')
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MEmojiButton</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A single emoji button that cycles through a random pool on hover (Discord-style) and emits
        whichever emoji is showing when clicked.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Discord-style Hover"
      description="Hover the button to see random emojis cycle. Click to trigger."
      :code="`<div class=&quot;flex items-center gap-6&quot;>
  <div class=&quot;flex flex-col items-center gap-2&quot;>
    <MEmojiButton emoji=&quot;😎&quot; :size=&quot;32&quot; @click=&quot;(e: string) => selectedEmoji = e&quot; />
    <span class=&quot;text-label-small text-on-surface-variant&quot;>All</span>
  </div>
  <div class=&quot;flex flex-col items-center gap-2&quot;>
    <MEmojiButton emoji=&quot;🐱&quot; :size=&quot;32&quot; category=&quot;animals&quot; @click=&quot;(e: string) => selectedEmoji = e&quot; />
    <span class=&quot;text-label-small text-on-surface-variant&quot;>Animals</span>
  </div>
  <div class=&quot;flex flex-col items-center gap-2&quot;>
    <MEmojiButton emoji=&quot;🍕&quot; :size=&quot;32&quot; category=&quot;food&quot; @click=&quot;(e: string) => selectedEmoji = e&quot; />
    <span class=&quot;text-label-small text-on-surface-variant&quot;>Food</span>
  </div>
  <div class=&quot;flex flex-col items-center gap-2&quot;>
    <MEmojiButton emoji=&quot;😊&quot; :size=&quot;32&quot; :random-on-hover=&quot;false&quot; @click=&quot;(e: string) => selectedEmoji = e&quot; />
    <span class=&quot;text-label-small text-on-surface-variant&quot;>No random</span>
  </div>
  <p v-if=&quot;selectedEmoji&quot; class=&quot;ms-4 text-body-large&quot;>
    Picked: <span class=&quot;text-headline-medium&quot;>{{ selectedEmoji }}</span>
  </p>
</div>`"
      :script="`import { ref } from 'vue'
import { MEmojiButton } from '@m3ui-vue/m3ui-vue'

const selectedEmoji = ref('')`"
    >
      <div class="flex items-center gap-6">
        <div class="flex flex-col items-center gap-2">
          <MEmojiButton emoji="😎" :size="32" @click="(e: string) => selectedEmoji = e" />
          <span class="text-label-small text-on-surface-variant">All</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <MEmojiButton emoji="🐱" :size="32" category="animals" @click="(e: string) => selectedEmoji = e" />
          <span class="text-label-small text-on-surface-variant">Animals</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <MEmojiButton emoji="🍕" :size="32" category="food" @click="(e: string) => selectedEmoji = e" />
          <span class="text-label-small text-on-surface-variant">Food</span>
        </div>
        <div class="flex flex-col items-center gap-2">
          <MEmojiButton emoji="😊" :size="32" :random-on-hover="false" @click="(e: string) => selectedEmoji = e" />
          <span class="text-label-small text-on-surface-variant">No random</span>
        </div>
        <p v-if="selectedEmoji" class="ms-4 text-body-large">
          Picked: <span class="text-headline-medium">{{ selectedEmoji }}</span>
        </p>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="emojiButtonProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="emojiButtonEvents" />

    <ComponentPager current="MEmojiButton" />
  </div>
</template>
