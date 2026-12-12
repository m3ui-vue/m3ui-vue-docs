<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { MMascot, MButton, MButtonGroup } from '@m3ui-vue/m3ui-vue'
import type { ButtonGroupOption, MascotMood } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'

// ── Moods ──
const mood = ref<MascotMood>('idle')
const moods: ButtonGroupOption<MascotMood>[] = [
  { value: 'idle', label: 'Idle' },
  { value: 'happy', label: 'Happy' },
  { value: 'thinking', label: 'Thinking' },
  { value: 'sleeping', label: 'Sleeping' },
  { value: 'surprised', label: 'Surprised' },
]
const moodsCode = `<template>
  <div class="flex flex-col items-center gap-8">
    <MMascot :mood="mood" :size="128" :label="\`Mascot, \${mood}\`" />
    <MButtonGroup v-model="mood" :options="moods" variant="connected" size="xs" aria-label="Mood" />
  </div>
</template>`
const moodsScript = `import { ref } from 'vue'
import { MMascot, MButtonGroup } from '@m3ui-vue/m3ui-vue'
import type { ButtonGroupOption, MascotMood } from '@m3ui-vue/m3ui-vue'

const mood = ref<MascotMood>('idle')
const moods: ButtonGroupOption<MascotMood>[] = [
  { value: 'idle', label: 'Idle' },
  { value: 'happy', label: 'Happy' },
  { value: 'thinking', label: 'Thinking' },
  { value: 'sleeping', label: 'Sleeping' },
  { value: 'surprised', label: 'Surprised' },
]`

// ── Talking ──
const lines = ['Hi! I\'m made of one MShape.', 'My eyes follow your pointer.', 'Let me think about that…', 'Ta-da!']
const step = ref(-1)
const talkMood = ref<MascotMood>('idle')
const said = ref('')
let timer: ReturnType<typeof setTimeout> | undefined
function talk() {
  step.value = (step.value + 1) % lines.length
  talkMood.value = step.value === 2 ? 'thinking' : step.value === 3 ? 'happy' : 'idle'
  said.value = lines[step.value]!
  clearTimeout(timer)
  timer = setTimeout(() => { said.value = ''; talkMood.value = 'idle' }, 3500)
}
onBeforeUnmount(() => clearTimeout(timer))
const talkCode = `<template>
  <div class="flex items-end gap-6 pt-16">
    <MMascot :mood="mood" color="tertiary" :size="96">
      <template v-if="said" #bubble>{{ said }}</template>
    </MMascot>
    <MButton variant="tonal" icon="chat" @click="talk">Say something</MButton>
  </div>
</template>`
const talkScript = `import { ref } from 'vue'
import { MMascot, MButton } from '@m3ui-vue/m3ui-vue'
import type { MascotMood } from '@m3ui-vue/m3ui-vue'

const lines = ["Hi! I'm made of one MShape.", 'My eyes follow your pointer.', 'Let me think about that…', 'Ta-da!']
const step = ref(-1)
const mood = ref<MascotMood>('idle')
const said = ref('')
let timer: ReturnType<typeof setTimeout> | undefined
function talk() {
  step.value = (step.value + 1) % lines.length
  mood.value = step.value === 2 ? 'thinking' : step.value === 3 ? 'happy' : 'idle'
  said.value = lines[step.value]
  clearTimeout(timer)
  timer = setTimeout(() => { said.value = ''; mood.value = 'idle' }, 3500)
}`

// ── Colors and shapes ──
const castCode = `<template>
  <div class="flex flex-wrap items-center justify-center gap-6">
    <MMascot color="primary" />
    <MMascot color="secondary" shape="Ghostish" />
    <MMascot color="tertiary" shape="Flower" mood="happy" />
    <MMascot color="success" shape="Pill" mood="sleeping" />
    <MMascot color="error" shape="Boom" mood="surprised" :size="72" />
    <MMascot color="info" shape="PixelCircle" :follow-pointer="false" :look="[-1, 0]" :size="64" />
  </div>
</template>`

const props: PropDef[] = [
  { name: 'mood', type: "'idle' | 'happy' | 'thinking' | 'sleeping' | 'surprised'", default: "'idle'", description: 'Picks the body shape, the eyes and the mouth; a change makes it hop.' },
  { name: 'size', type: 'number', default: '96', description: 'Size in px (square).' },
  { name: 'color', type: 'color role', default: "'primary'", description: 'The body\'s color role; the face takes its on-color.' },
  { name: 'shape', type: 'ShapeName', description: 'The body shape, instead of the mood\'s.' },
  { name: 'followPointer', type: 'boolean', default: 'true', description: 'The eyes follow the pointer anywhere on the page.' },
  { name: 'look', type: '[number, number] | null', default: 'null', description: 'Where it looks, each axis −1…1; overrides the pointer.' },
  { name: 'blink', type: 'boolean', default: 'true', description: 'Blinks every few seconds.' },
  { name: 'bubblePlacement', type: "'top' | 'start' | 'end'", default: "'top'", description: 'Where the speech bubble sits.' },
  { name: 'label', type: 'string', description: 'Accessible name; without one the character is decorative.' },
]
const slots: SlotDef[] = [
  { name: 'bubble', description: 'The speech bubble\'s content. The bubble pops in while the slot renders something (put a v-if on the template).' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MMascot</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A small animated character for empty states, onboarding, assistants and easter eggs. Its body is one of M3's
        expressive shapes and morphs with its mood, its eyes follow the pointer and blink now and then, and it can talk
        through a speech bubble. Moods: idle, happy, thinking, sleeping and surprised. It grew out of Bambo, this site's
        easter egg. Not an M3 component; colors are M3 roles, and reduced motion stops the hops and the floating.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Moods"
      description="Each mood has its own shape, eyes and mouth; switching hops and morphs. Move the pointer around the page and watch the eyes."
      :code="moodsCode"
      :script="moodsScript"
    >
      <div class="flex flex-col items-center gap-8">
        <MMascot :mood="mood" :size="128" :label="`Mascot, ${mood}`" />
        <MButtonGroup v-model="mood" :options="moods" variant="connected" size="xs" aria-label="Mood" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Speech bubble"
      description="The bubble slot pops in while it renders something and is announced politely to screen readers."
      :code="talkCode"
      :script="talkScript"
    >
      <div class="flex items-end gap-6 pt-16">
        <MMascot :mood="talkMood" color="tertiary" :size="96">
          <template v-if="said" #bubble>{{ said }}</template>
        </MMascot>
        <MButton variant="tonal" icon="chat" @click="talk">Say something</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Colors and shapes"
      description="Any color role and any of the 35 shapes; look fixes where it looks."
      :code="castCode"
    >
      <div class="flex flex-wrap items-center justify-center gap-6">
        <MMascot color="primary" />
        <MMascot color="secondary" shape="Ghostish" />
        <MMascot color="tertiary" shape="Flower" mood="happy" />
        <MMascot color="success" shape="Pill" mood="sleeping" />
        <MMascot color="error" shape="Boom" mood="surprised" :size="72" />
        <MMascot color="info" shape="PixelCircle" :follow-pointer="false" :look="[-1, 0]" :size="64" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MMascot" />
  </div>
</template>
