<script setup lang="ts">
import { ref } from 'vue'
import { MTextClamp, MCard, MAvatar, MSlider, MButton, MIcon } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const reviews = [
  { name: 'Ines Duarte', text: 'Quiet, light and it folds flat. Exactly what I needed for the train.' },
  { name: 'Tom Akers', text: 'I have used it every day for four months now. The hinge is still tight, the paint has not chipped, and it survived two falls down the stairs. The bag it comes with is thinner than I would like, and the manual is only a drawing, but once you have folded it twice you never need the manual again. I would buy it again, and I probably will, for my sister, who has already tried to keep mine.' },
]

const width = ref(70)
const story = 'The lighthouse had been dark for eleven years when the postman saw it blink. Twice, then a pause, then once more. He told no one at the harbor, because no one at the harbor would have let him climb the hill alone, and he very much wanted to climb the hill alone.'

const files = [
  { icon: 'picture_as_pdf', name: 'Quarterly results and outlook for the northern region, final version 2026.pdf' },
  { icon: 'folder_zip', name: 'site-backup-2026-12-24T03-00-00-production-europe.tar.gz' },
  { icon: 'image', name: 'IMG_0042.jpg' },
]
const commit = '9f2c1e7ab04d5583c6e1f0b7d2a94c8e5b3f6a10'

const ingredients = ['400 g chickpeas, cooked', '2 ripe tomatoes', '1 red onion', 'A handful of parsley', 'Juice of a lemon', '3 tbsp olive oil', '1 tsp cumin', 'Salt and pepper']

const showAll = ref(false)
const terms = 'You can cancel up to 24 hours before the class and get your credit back. Later than that, or if you do not show up, the credit is used. If the class is cancelled by us you always get it back, with an extra one for the trouble. Credits last six months from the day you buy them, and can be given to a friend at the front desk.'

const componentProps: PropDef[] = [
  { name: "text", type: "string", description: "The text (or use the default slot). Its line breaks are kept" },
  { name: "lines", type: "number", default: "3", description: "Lines shown while closed" },
  { name: "maxHeight", type: "number | string", description: "Cut at this height instead of a number of lines: px, or any CSS length" },
  { name: "expanded", type: "boolean", description: "Whether all of it is shown (v-model:expanded)" },
  { name: "ellipsis", type: "'end' | 'middle'", default: "'end'", description: "end: \"…\" after the last line. middle: a single line cut in the middle (only with text)" },
  { name: "keepEnd", type: "number", default: "the extension and 4 more, or 6", description: "With ellipsis=\"middle\", how many characters of the end are always shown" },
  { name: "toggle", type: "'below' | 'inline' | 'none'", default: "'below' ('none' with ellipsis middle)", description: "Where the toggle goes: below the text, at the end of its last line, or nowhere" },
  { name: "moreLabel", type: "string", default: "locale's 'Show more'", description: "The toggle's text while closed" },
  { name: "lessLabel", type: "string", default: "locale's 'Show less'", description: "The toggle's text while open" },
  { name: "collapsible", type: "boolean", default: "true", description: "Offer to close it again once open" },
  { name: "fade", type: "boolean", default: "true with maxHeight", description: "Fade the cut end out instead of the \"…\"" },
  { name: "duration", type: "number", default: "300", description: "The animation's length in ms (0: none). There's none either with reduced motion" },
]
const componentEvents: EventDef[] = [
  { name: "update:expanded", payload: "boolean", description: "It opened or closed" },
  { name: "clamp", payload: "boolean", description: "Whether the text is really cut (or would be, while open): on mount if it is, then at each change" },
]
const componentSlots: SlotDef[] = [
  { name: "default", description: "The content, instead of text" },
  { name: "toggle", scope: "{ expanded, toggle }", description: "Your own toggle, placed where the built-in one goes and only while it is needed" },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MTextClamp</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Cuts a text, or any content, to a few lines or a height, and offers Show more only when something is really cut. It
        measures itself, and again when its width, its content or the fonts change. The whole text stays in the page: screen readers
        read all of it, and selecting and copying take all of it. Not an M3 component: a plus built from M3 tokens.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Reviews of any length"
      description="Three lines each. The short one fits, so it gets no button."
      :code="`<div class=&quot;flex w-full max-w-md flex-col gap-3&quot;>
  <MCard v-for=&quot;r in reviews&quot; :key=&quot;r.name&quot; variant=&quot;outlined&quot; class=&quot;p-4&quot;>
    <div class=&quot;mb-2 flex items-center gap-3&quot;>
      <MAvatar :name=&quot;r.name&quot; :size=&quot;32&quot; />
      <span class=&quot;text-title-small&quot;>{{ r.name }}</span>
    </div>
    <MTextClamp :text=&quot;r.text&quot; class=&quot;text-body-medium&quot; />
  </MCard>
</div>`"
      :script="`import { MTextClamp, MCard, MAvatar } from '@m3ui-vue/m3ui-vue'

const reviews = [
  { name: 'Ines Duarte', text: 'Quiet, light and it folds flat. Exactly what I needed for the train.' },
  { name: 'Tom Akers', text: 'I have used it every day for four months now. The hinge is still tight, the paint has not chipped, and it survived two falls down the stairs. The bag it comes with is thinner than I would like, and the manual is only a drawing, but once you have folded it twice you never need the manual again. I would buy it again, and I probably will, for my sister, who has already tried to keep mine.' },
]`"
    >
      <div class="flex w-full max-w-md flex-col gap-3">
        <MCard v-for="r in reviews" :key="r.name" variant="outlined" class="p-4">
          <div class="mb-2 flex items-center gap-3">
            <MAvatar :name="r.name" :size="32" />
            <span class="text-title-small">{{ r.name }}</span>
          </div>
          <MTextClamp :text="r.text" class="text-body-medium" />
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="At the end of the last line"
      description="toggle=&quot;inline&quot; puts the button on the last line, whose text fades out before it, whatever the background. Drag the slider to change the width."
      :code="`<div class=&quot;flex w-full max-w-xl flex-col gap-4&quot;>
  <MSlider v-model=&quot;width&quot; :min=&quot;40&quot; :max=&quot;100&quot; label=&quot;Width&quot; />
  <div class=&quot;rounded-lg bg-tertiary-container p-4 text-on-tertiary-container&quot; :style=&quot;{ width: \`\${width}%\` }&quot;>
    <MTextClamp :text=&quot;story&quot; :lines=&quot;2&quot; toggle=&quot;inline&quot; more-label=&quot;more&quot; less-label=&quot;less&quot; class=&quot;text-body-large&quot; />
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MTextClamp, MSlider } from '@m3ui-vue/m3ui-vue'

const width = ref(70)
const story = 'The lighthouse had been dark for eleven years when the postman saw it blink. Twice, then a pause, then once more. He told no one at the harbor, because no one at the harbor would have let him climb the hill alone, and he very much wanted to climb the hill alone.'`"
    >
      <div class="flex w-full max-w-xl flex-col gap-4">
        <MSlider v-model="width" :min="40" :max="100" label="Width" />
        <div class="rounded-lg bg-tertiary-container p-4 text-on-tertiary-container" :style="{ width: `${width}%` }">
          <MTextClamp :text="story" :lines="2" toggle="inline" more-label="more" less-label="less" class="text-body-large" />
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="File names and ids"
      description="ellipsis=&quot;middle&quot; keeps one line and always shows the end, so the extension is in sight. Copying gives the whole name."
      :code="`<div class=&quot;flex w-full max-w-72 flex-col gap-3 rounded-lg bg-surface-container p-4&quot;>
  <div v-for=&quot;f in files&quot; :key=&quot;f.name&quot; class=&quot;flex items-center gap-3&quot;>
    <MIcon :name=&quot;f.icon&quot; class=&quot;shrink-0 text-on-surface-variant&quot; />
    <MTextClamp :text=&quot;f.name&quot; ellipsis=&quot;middle&quot; class=&quot;min-w-0 flex-1 text-body-medium&quot; />
  </div>
  <div class=&quot;flex items-center gap-3&quot;>
    <MIcon name=&quot;commit&quot; class=&quot;shrink-0 text-on-surface-variant&quot; />
    <MTextClamp :text=&quot;commit&quot; ellipsis=&quot;middle&quot; :keep-end=&quot;8&quot; class=&quot;min-w-0 flex-1 font-mono text-body-small&quot; />
  </div>
</div>`"
      :script="`import { MTextClamp, MIcon } from '@m3ui-vue/m3ui-vue'

const files = [
  { icon: 'picture_as_pdf', name: 'Quarterly results and outlook for the northern region, final version 2026.pdf' },
  { icon: 'folder_zip', name: 'site-backup-2026-12-24T03-00-00-production-europe.tar.gz' },
  { icon: 'image', name: 'IMG_0042.jpg' },
]
const commit = '9f2c1e7ab04d5583c6e1f0b7d2a94c8e5b3f6a10'`"
    >
      <div class="flex w-full max-w-72 flex-col gap-3 rounded-lg bg-surface-container p-4">
        <div v-for="f in files" :key="f.name" class="flex items-center gap-3">
          <MIcon :name="f.icon" class="shrink-0 text-on-surface-variant" />
          <MTextClamp :text="f.name" ellipsis="middle" class="min-w-0 flex-1 text-body-medium" />
        </div>
        <div class="flex items-center gap-3">
          <MIcon name="commit" class="shrink-0 text-on-surface-variant" />
          <MTextClamp :text="commit" ellipsis="middle" :keep-end="8" class="min-w-0 flex-1 font-mono text-body-small" />
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Any content, by height"
      description="maxHeight cuts content that is not just text, with a fade. Tabbing to something hidden opens it."
      :code="`<MCard variant=&quot;filled&quot; class=&quot;w-full max-w-sm p-4&quot;>
  <h4 class=&quot;mb-2 text-title-medium&quot;>Chickpea salad</h4>
  <MTextClamp :max-height=&quot;130&quot; more-label=&quot;All ingredients&quot; less-label=&quot;Fewer&quot;>
    <ul class=&quot;list-disc space-y-1 ps-5 text-body-medium&quot;>
      <li v-for=&quot;i in ingredients&quot; :key=&quot;i&quot;>{{ i }}</li>
    </ul>
  </MTextClamp>
</MCard>`"
      :script="`import { MTextClamp, MCard } from '@m3ui-vue/m3ui-vue'

const ingredients = ['400 g chickpeas, cooked', '2 ripe tomatoes', '1 red onion', 'A handful of parsley', 'Juice of a lemon', '3 tbsp olive oil', '1 tsp cumin', 'Salt and pepper']`"
    >
      <MCard variant="filled" class="w-full max-w-sm p-4">
        <h4 class="mb-2 text-title-medium">Chickpea salad</h4>
        <MTextClamp :max-height="130" more-label="All ingredients" less-label="Fewer">
          <ul class="list-disc space-y-1 ps-5 text-body-medium">
            <li v-for="i in ingredients" :key="i">{{ i }}</li>
          </ul>
        </MTextClamp>
      </MCard>
    </ComponentDemo>

    <ComponentDemo
      title="Your own toggle"
      description="The toggle slot gets whether it is open and a function to switch it. With v-model:expanded the state is yours."
      :code="`<div class=&quot;w-full max-w-md&quot;>
  <MTextClamp v-model:expanded=&quot;showAll&quot; :text=&quot;terms&quot; :lines=&quot;2&quot; class=&quot;text-body-medium text-on-surface-variant&quot;>
    <template #toggle=&quot;{ expanded, toggle }&quot;>
      <MButton variant=&quot;tonal&quot; size=&quot;xs&quot; :icon=&quot;expanded ? 'expand_less' : 'expand_more'&quot; @click=&quot;toggle&quot;>
        {{ expanded ? 'Hide the terms' : 'Read the terms' }}
      </MButton>
    </template>
  </MTextClamp>
</div>`"
      :script="`import { ref } from 'vue'
import { MTextClamp, MButton } from '@m3ui-vue/m3ui-vue'

const showAll = ref(false)
const terms = 'You can cancel up to 24 hours before the class and get your credit back. Later than that, or if you do not show up, the credit is used. If the class is cancelled by us you always get it back, with an extra one for the trouble. Credits last six months from the day you buy them, and can be given to a friend at the front desk.'`"
    >
      <div class="w-full max-w-md">
        <MTextClamp v-model:expanded="showAll" :text="terms" :lines="2" class="text-body-medium text-on-surface-variant">
          <template #toggle="{ expanded, toggle }">
            <MButton variant="tonal" size="xs" :icon="expanded ? 'expand_less' : 'expand_more'" @click="toggle">
              {{ expanded ? 'Hide the terms' : 'Read the terms' }}
            </MButton>
          </template>
        </MTextClamp>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="componentProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="componentEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="componentSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Keyboard</h3>
    <ul class="list-disc space-y-1 ps-6 text-body-medium text-on-surface-variant">
      <li><code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Enter</code> or <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Space</code> on the toggle: open and close</li>
      <li><code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Tab</code> to a link or button in the hidden part: opens it</li>
    </ul>
    <p class="mt-4 text-body-medium text-on-surface-variant">
      A template ref exposes <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">toggle()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">clamped</code> (whether it's really cut) and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">update()</code>, to measure again after a change it can't see.
    </p>

    <ComponentPager current="MTextClamp" />
  </div>
</template>
