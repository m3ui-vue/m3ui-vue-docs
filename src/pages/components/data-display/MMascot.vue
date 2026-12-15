<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { MMascot, MButton, MChip, MSwitch } from '@m3ui-vue/m3ui-vue'
import type { MascotAction, MascotEyes, MascotMood, MascotMouth } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'

// ── Moods ──
const moodList: MascotMood[] = ['idle', 'happy', 'thinking', 'sleeping', 'surprised', 'excited', 'love', 'sad', 'cry', 'angry', 'scared', 'dizzy', 'curious', 'playful', 'music', 'dance']
const mood = ref<MascotMood>('idle')
const moodsCode = `<template>
  <div class="flex flex-col items-center gap-8">
    <MMascot :mood="mood" :size="128" :label="\`Mascot, \${mood}\`" />
    <div class="flex flex-wrap justify-center gap-2">
      <MChip v-for="m in moods" :key="m" type="filter" :selected="mood === m" @click="mood = m">{{ m }}</MChip>
    </div>
  </div>
</template>`
const moodsScript = `import { ref } from 'vue'
import { MMascot, MChip } from '@m3ui-vue/m3ui-vue'
import type { MascotMood } from '@m3ui-vue/m3ui-vue'

const moods: MascotMood[] = ['idle', 'happy', 'thinking', 'sleeping', 'surprised', 'excited', 'love', 'sad', 'cry', 'angry', 'scared', 'dizzy', 'curious', 'playful', 'music', 'dance']
const mood = ref<MascotMood>('idle')`

// ── Reactions ──
const reactor = ref<InstanceType<typeof MMascot>>()
const reactions: { label: string; icon: string; mood: MascotMood }[] = [
  { label: 'Cheer', icon: 'celebration', mood: 'excited' },
  { label: 'Love', icon: 'favorite', mood: 'love' },
  { label: 'Scare', icon: 'flash_on', mood: 'scared' },
  { label: 'Scold', icon: 'thumb_down', mood: 'angry' },
  { label: 'Upset', icon: 'heart_broken', mood: 'sad' },
  { label: 'Make cry', icon: 'water_drop', mood: 'cry' },
  { label: 'Spin', icon: 'cyclone', mood: 'dizzy' },
  { label: 'Play music', icon: 'headphones', mood: 'music' },
  { label: 'Party', icon: 'nightlife', mood: 'dance' },
]
const actions: MascotAction[] = ['hop', 'jump', 'shake', 'nod', 'wiggle', 'spin', 'squish', 'droop']
const reactCode = `<template>
  <div class="flex flex-col items-center gap-6">
    <MMascot ref="mascot" :size="112" color="secondary" />
    <div class="flex flex-wrap justify-center gap-2">
      <MButton v-for="r in reactions" :key="r.label" variant="tonal" size="sm" :icon="r.icon" @click="mascot?.express(r.mood)">
        {{ r.label }}
      </MButton>
    </div>
    <div class="flex flex-wrap justify-center gap-2">
      <MChip v-for="a in actions" :key="a" type="assist" @click="mascot?.play(a)">{{ a }}</MChip>
    </div>
  </div>
</template>`
const reactScript = `import { ref } from 'vue'
import { MMascot, MButton, MChip } from '@m3ui-vue/m3ui-vue'
import type { MascotAction, MascotMood } from '@m3ui-vue/m3ui-vue'

const mascot = ref<InstanceType<typeof MMascot>>()
const reactions: { label: string; icon: string; mood: MascotMood }[] = [
  { label: 'Cheer', icon: 'celebration', mood: 'excited' },
  { label: 'Love', icon: 'favorite', mood: 'love' },
  { label: 'Scare', icon: 'flash_on', mood: 'scared' },
  { label: 'Scold', icon: 'thumb_down', mood: 'angry' },
  { label: 'Upset', icon: 'heart_broken', mood: 'sad' },
  { label: 'Make cry', icon: 'water_drop', mood: 'cry' },
  { label: 'Spin', icon: 'cyclone', mood: 'dizzy' },
  { label: 'Play music', icon: 'headphones', mood: 'music' },
  { label: 'Party', icon: 'nightlife', mood: 'dance' },
]
const actions: MascotAction[] = ['hop', 'jump', 'shake', 'nod', 'wiggle', 'spin', 'squish', 'droop']
// express(mood, { duration?: 1500, action? }) shows a mood for a moment; play(action) is just the movement`

// ── Talking ──
const lines = ['Hi! I\'m made of one MShape.', 'My eyes follow your pointer.', 'Let me think about that…', 'Ta-da!']
const step = ref(-1)
const talkMood = ref<MascotMood>('idle')
const said = ref('')
const typing = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
let typer: ReturnType<typeof setInterval> | undefined
function talk() {
  step.value = (step.value + 1) % lines.length
  talkMood.value = step.value === 2 ? 'thinking' : step.value === 3 ? 'excited' : 'idle'
  const line = lines[step.value]!
  said.value = ''
  typing.value = true
  clearInterval(typer)
  clearTimeout(timer)
  typer = setInterval(() => {
    said.value = line.slice(0, said.value.length + 1)
    if (said.value.length < line.length) return
    clearInterval(typer)
    typing.value = false
    timer = setTimeout(() => { said.value = ''; talkMood.value = 'idle' }, 2500)
  }, 35)
}
onBeforeUnmount(() => { clearTimeout(timer); clearInterval(typer) })
const talkCode = `<template>
  <div class="flex items-end gap-6 pt-16">
    <MMascot :mood="mood" color="tertiary" :size="96" :talking="typing">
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
const typing = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined
let typer: ReturnType<typeof setInterval> | undefined
function talk() {
  step.value = (step.value + 1) % lines.length
  mood.value = step.value === 2 ? 'thinking' : step.value === 3 ? 'excited' : 'idle'
  const line = lines[step.value]
  said.value = ''
  typing.value = true
  clearInterval(typer)
  clearTimeout(timer)
  // Typed one letter at a time, the mouth moving while it types
  typer = setInterval(() => {
    said.value = line.slice(0, said.value.length + 1)
    if (said.value.length < line.length) return
    clearInterval(typer)
    typing.value = false
    timer = setTimeout(() => { said.value = ''; mood.value = 'idle' }, 2500)
  }, 35)
}`

// ── Alive ──
const dancing = ref(false)
const status = ref('Poke me, or leave me alone for 8 seconds.')
const aliveCode = `<template>
  <div class="flex flex-col items-center gap-6 pt-16">
    <MMascot
      interactive
      lively
      :sleep-after="8000"
      :dancing="dancing"
      label="Mascot"
      :size="112"
      @poke="status = 'Hey, that tickles!'"
      @doze="status = 'Zzz…'"
      @wake="status = 'Huh? I\\'m awake!'"
    >
      <template #bubble>{{ status }}</template>
    </MMascot>
    <MSwitch v-model="dancing" label="Dance" />
  </div>
</template>`
const aliveScript = `import { ref } from 'vue'
import { MMascot, MSwitch } from '@m3ui-vue/m3ui-vue'

const dancing = ref(false)
const status = ref('Poke me, or leave me alone for 8 seconds.')`

// ── Faces ──
const eyesList: MascotEyes[] = ['open', 'wide', 'happy', 'closed', 'side', 'wink', 'star', 'heart', 'dizzy', 'sad', 'angry', 'curious', 'cry']
const mouthList: MascotMouth[] = ['smile', 'grin', 'o', 'flat', 'sleep', 'wavy', 'tongue', 'frown', 'smirk', 'wail']
const eyes = ref<MascotEyes>('star')
const mouth = ref<MascotMouth>('smirk')
const facesCode = `<template>
  <div class="flex flex-col items-center gap-6">
    <MMascot :eyes="eyes" :mouth="mouth" shape="Cookie12Sided" color="tertiary" :size="112" />
    <div class="flex flex-wrap justify-center gap-2">
      <MChip v-for="e in eyesList" :key="e" type="filter" :selected="eyes === e" @click="eyes = e">{{ e }}</MChip>
    </div>
    <div class="flex flex-wrap justify-center gap-2">
      <MChip v-for="m in mouthList" :key="m" type="filter" :selected="mouth === m" @click="mouth = m">{{ m }}</MChip>
    </div>
  </div>
</template>`
const facesScript = `import { ref } from 'vue'
import { MMascot, MChip } from '@m3ui-vue/m3ui-vue'
import type { MascotEyes, MascotMouth } from '@m3ui-vue/m3ui-vue'

const eyesList: MascotEyes[] = ['open', 'wide', 'happy', 'closed', 'side', 'wink', 'star', 'heart', 'dizzy', 'sad', 'angry', 'curious', 'cry']
const mouthList: MascotMouth[] = ['smile', 'grin', 'o', 'flat', 'sleep', 'wavy', 'tongue', 'frown', 'smirk', 'wail']
const eyes = ref<MascotEyes>('star')
const mouth = ref<MascotMouth>('smirk')`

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
  { name: 'mood', type: 'MascotMood', default: "'idle'", description: 'idle, happy, thinking, sleeping, surprised, excited, love, sad, cry, angry, scared, dizzy, curious, playful, music or dance: picks the body shape, the eyes, the mouth, an entrance (hop, shake, spin…) and extras (z\'s, hearts, music notes, headphones, sparkles, a tear or streams of them, a sweat drop, a tremble, sobs).' },
  { name: 'size', type: 'number', default: '96', description: 'Size in px (square).' },
  { name: 'color', type: 'color role', default: "'primary'", description: 'The body\'s color role; the face takes its on-color.' },
  { name: 'shape', type: 'ShapeName', description: 'The body shape, instead of the mood\'s.' },
  { name: 'eyes', type: 'MascotEyes', description: 'The eyes, instead of the mood\'s: open, wide, happy, closed, side, wink, star, heart, dizzy, sad, angry, curious, cry.' },
  { name: 'mouth', type: 'MascotMouth', description: 'The mouth, instead of the mood\'s: smile, grin, o, flat, sleep, wavy, tongue, frown, smirk, wail.' },
  { name: 'blush', type: 'boolean | null', default: 'null', description: 'Blush on the cheeks, instead of the mood\'s.' },
  { name: 'followPointer', type: 'boolean', default: 'true', description: 'The eyes follow the pointer anywhere on the page.' },
  { name: 'look', type: '[number, number] | null', default: 'null', description: 'Where it looks, each axis −1…1; overrides the pointer.' },
  { name: 'blink', type: 'boolean', default: 'true', description: 'Blinks every few seconds.' },
  { name: 'talking', type: 'boolean', default: 'false', description: 'Moves its mouth as if speaking, e.g. while the bubble types a line.' },
  { name: 'lively', type: 'boolean', default: 'false', description: 'Small beats of its own every few seconds: a glance aside, a wink, a yawn, a wiggle.' },
  { name: 'dancing', type: 'boolean', default: 'false', description: 'Sways and bobs until turned off.' },
  { name: 'sleepAfter', type: 'number', default: '0', description: 'Dozes off after this many ms without pointer, key or scroll activity on the page, and wakes up with a start. 0 never.' },
  { name: 'interactive', type: 'boolean', default: 'false', description: 'A button: leans in on hover, squishes when pressed, reacts to a poke (click, Enter, Space) with a random mood. Give it a label.' },
  { name: 'bubblePlacement', type: "'top' | 'start' | 'end'", default: "'top'", description: 'Where the speech bubble sits.' },
  { name: 'label', type: 'string', description: 'Accessible name; without one the character is decorative.' },
]
const events: EventDef[] = [
  { name: 'poke', description: 'Clicked, or Enter/Space, while interactive. Fires after its own reaction, so an express() from the handler wins.' },
  { name: 'doze', description: 'Fell asleep after sleepAfter without activity.' },
  { name: 'wake', description: 'Woke up from a doze.' },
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
        through a speech bubble with a moving mouth. Sixteen moods, reactions played from a template ref, little beats
        of its own, dozing off when nothing happens and pokes. It grew out of Bambo, this site's easter egg (who now
        runs on it). Not an M3 component; colors are M3 roles, and reduced motion stops the hops and the floating.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Moods"
      description="Each mood has its own shape, eyes and mouth, an entrance (a hop, a shake, a spin, a droop) and some extras: z's, thinking dots, hearts, headphones and music notes, sparkles, tears, a sweat drop, a tremble, sobs, a dance. Move the pointer around the page and watch the eyes."
      :code="moodsCode"
      :script="moodsScript"
    >
      <div class="flex flex-col items-center gap-8">
        <MMascot :mood="mood" :size="128" :label="`Mascot, ${mood}`" />
        <div class="flex flex-wrap justify-center gap-2">
          <MChip v-for="m in moodList" :key="m" type="filter" :selected="mood === m" @click="mood = m">{{ m }}</MChip>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Reactions"
      description="A template ref plays reactions: express(mood, { duration, action }) shows a mood for a moment and goes back quietly, play(action) is just the movement."
      :code="reactCode"
      :script="reactScript"
    >
      <div class="flex flex-col items-center gap-6">
        <MMascot ref="reactor" :size="112" color="secondary" />
        <div class="flex flex-wrap justify-center gap-2">
          <MButton v-for="r in reactions" :key="r.label" variant="tonal" size="sm" :icon="r.icon" @click="reactor?.express(r.mood)">
            {{ r.label }}
          </MButton>
        </div>
        <div class="flex flex-wrap justify-center gap-2">
          <MChip v-for="a in actions" :key="a" type="assist" @click="reactor?.play(a)">{{ a }}</MChip>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Speech bubble"
      description="The bubble slot pops in while it renders something and is announced politely to screen readers; talking moves the mouth while the line types."
      :code="talkCode"
      :script="talkScript"
    >
      <div class="flex items-end gap-6 pt-16">
        <MMascot :mood="talkMood" color="tertiary" :size="96" :talking="typing">
          <template v-if="said" #bubble>{{ said }}</template>
        </MMascot>
        <MButton variant="tonal" icon="chat" @click="talk">Say something</MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Alive"
      description="interactive makes it a button that reacts to pokes, lively gives it beats of its own (a glance, a wink, a yawn), sleepAfter dozes it off when nothing happens on the page and any activity wakes it with a start, dancing… dances."
      :code="aliveCode"
      :script="aliveScript"
    >
      <div class="flex flex-col items-center gap-6 pt-16">
        <MMascot
          interactive
          lively
          :sleep-after="8000"
          :dancing="dancing"
          label="Mascot"
          :size="112"
          @poke="status = 'Hey, that tickles!'"
          @doze="status = 'Zzz…'"
          @wake="status = 'Huh? I\'m awake!'"
        >
          <template #bubble>{{ status }}</template>
        </MMascot>
        <MSwitch v-model="dancing" label="Dance" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Faces"
      description="eyes, mouth and blush can be set apart from the mood, for faces of your own."
      :code="facesCode"
      :script="facesScript"
    >
      <div class="flex flex-col items-center gap-6">
        <MMascot :eyes="eyes" :mouth="mouth" shape="Cookie12Sided" color="tertiary" :size="112" />
        <div class="flex flex-wrap justify-center gap-2">
          <MChip v-for="e in eyesList" :key="e" type="filter" :selected="eyes === e" @click="eyes = e">{{ e }}</MChip>
        </div>
        <div class="flex flex-wrap justify-center gap-2">
          <MChip v-for="m in mouthList" :key="m" type="filter" :selected="mouth === m" @click="mouth = m">{{ m }}</MChip>
        </div>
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

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots and Methods</h3>
    <SlotsTable :slots="slots" />
    <ul class="mb-6 mt-4 list-disc space-y-1 ps-6 text-body-medium text-on-surface-variant">
      <li><code>express(mood, &#123; duration?, action? &#125;)</code>: shows a mood for <code>duration</code> ms (1500; 0 keeps it until the next call), with its entrance or the action given; <code>express(null)</code> ends it</li>
      <li><code>play(action)</code>: hop, jump, shake, nod, wiggle, spin, squish or droop</li>
      <li><code>poke()</code>: reacts as if poked; <code>wake()</code>: wakes it from a doze</li>
      <li><code>mood</code>: the mood it shows right now (a passing expression, a doze or the prop)</li>
    </ul>

    <ComponentPager current="MMascot" />
  </div>
</template>
