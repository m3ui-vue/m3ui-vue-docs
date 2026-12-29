<script setup lang="ts">
import { ref } from 'vue'
import { MWatermark, MCard, MButton, MSwitch, MSlider, MTextField } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const signed = ref(false)

const reader = ref('ines@m3ui.dev')
const readOn = new Date().toISOString().slice(0, 10)
const figures = [['North', '412,000'], ['South', '388,500'], ['Online', '1,204,300']]

const angle = ref(-22)
const space = ref(48)
const visible = ref(30)
const staggered = ref(true)

const restored = ref(0)
const page = ref<HTMLElement | null>(null)
const mark = () => page.value?.querySelector<HTMLElement>('[aria-hidden=true]')

const everywhere = ref(false)

const componentProps: PropDef[] = [
  { name: "text", type: "string | string[]", description: "The text to repeat; an array (or line breaks) for several lines" },
  { name: "image", type: "string", description: "URL of an image to repeat, above the text if there is both" },
  { name: "imageWidth", type: "number", default: "96", description: "Width of the image, px" },
  { name: "imageHeight", type: "number", default: "from its proportions", description: "Height of the image, px" },
  { name: "gap", type: "number | [x, y]", default: "72", description: "Space between marks, px: one number, or across and down" },
  { name: "rotate", type: "number", default: "-22", description: "Angle in degrees, clockwise" },
  { name: "opacity", type: "number", default: "0.12", description: "How visible it is, 0 to 1" },
  { name: "color", type: "string", default: "'on-surface'", description: "Text color: an M3 role or any CSS color" },
  { name: "fontSize", type: "number", default: "16", description: "Text size, px" },
  { name: "fontWeight", type: "number | string", default: "500", description: "Text weight" },
  { name: "fontFamily", type: "string", default: "the page's", description: "Text font" },
  { name: "offset", type: "[x, y]", default: "[0, 0]", description: "Moves the pattern, px" },
  { name: "stagger", type: "boolean", default: "true", description: "Shift every other row by half a mark, so the marks do not line up in columns" },
  { name: "fullscreen", type: "boolean", default: "false", description: "Cover the whole page instead of the content, over dialogs and menus too" },
  { name: "protect", type: "boolean", default: "false", description: "Put it back when it is removed, hidden or edited in the page" },
  { name: "print", type: "boolean", default: "true", description: "Print it with the page" },
  { name: "zIndex", type: "number", default: "over everything", description: "Stacking order, within its content or, with fullscreen, within the page" },
]
const componentEvents: EventDef[] = [
  { name: "tamper", description: "protect found the watermark changed or removed, and put it back" },
]
const componentSlots: SlotDef[] = [
  { name: "default", description: "The content under the watermark" },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MWatermark</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Repeats a text or an image over its content: Draft over a contract, the reader's email over a confidential report, a logo
        over a preview. It never takes clicks or selection from what's under it, follows the theme's colors, stays sharp on any
        screen and prints. Not an M3 component: a plus built from M3 tokens.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A draft"
      description="The text under it can still be selected and the button pressed. Switch the theme or the palette: the color follows."
      :code="`<MCard variant=&quot;outlined&quot; class=&quot;w-full max-w-lg&quot;>
  <MWatermark text=&quot;Draft&quot; color=&quot;primary&quot; :opacity=&quot;0.16&quot; :font-size=&quot;28&quot;>
    <div class=&quot;flex flex-col gap-3 p-6 text-body-medium&quot;>
      <h4 class=&quot;text-title-large&quot;>Rental agreement</h4>
      <p>The tenant rents the studio on the second floor for twelve months, from the first of March, and may renew for a further year with a month's notice.</p>
      <p>The rent includes water and heating. Electricity is paid by the tenant.</p>
      <MButton class=&quot;self-start&quot; :icon=&quot;signed ? 'check' : 'edit'&quot; @click=&quot;signed = !signed&quot;>{{ signed ? 'Signed' : 'Sign' }}</MButton>
    </div>
  </MWatermark>
</MCard>`"
      :script="`import { ref } from 'vue'
import { MWatermark, MCard, MButton } from '@m3ui-vue/m3ui-vue'

const signed = ref(false)`"
    >
      <MCard variant="outlined" class="w-full max-w-lg">
        <MWatermark text="Draft" color="primary" :opacity="0.16" :font-size="28">
          <div class="flex flex-col gap-3 p-6 text-body-medium">
            <h4 class="text-title-large">Rental agreement</h4>
            <p>The tenant rents the studio on the second floor for twelve months, from the first of March, and may renew for a further year with a month's notice.</p>
            <p>The rent includes water and heating. Electricity is paid by the tenant.</p>
            <MButton class="self-start" :icon="signed ? 'check' : 'edit'" @click="signed = !signed">{{ signed ? 'Signed' : 'Sign' }}</MButton>
          </div>
        </MWatermark>
      </MCard>
    </ComponentDemo>

    <ComponentDemo
      title="Who is reading"
      description="Several lines, one per item: an email and a date make a leaked screenshot easy to trace."
      :code="`<div class=&quot;flex w-full max-w-lg flex-col gap-4&quot;>
  <MTextField v-model=&quot;reader&quot; label=&quot;Reader&quot; />
  <MWatermark :text=&quot;[reader, readOn]&quot; :font-size=&quot;13&quot; :gap=&quot;[48, 40]&quot; class=&quot;overflow-hidden rounded-lg bg-surface-container&quot;>
    <div class=&quot;p-6&quot;>
      <h4 class=&quot;mb-4 text-title-medium&quot;>Sales by region</h4>
      <div v-for=&quot;[region, amount] in figures&quot; :key=&quot;region&quot; class=&quot;flex justify-between border-b border-outline-variant py-3 text-body-large&quot;>
        <span>{{ region }}</span><span>{{ amount }}</span>
      </div>
    </div>
  </MWatermark>
</div>`"
      :script="`import { ref } from 'vue'
import { MWatermark, MTextField } from '@m3ui-vue/m3ui-vue'

const reader = ref('ines@m3ui.dev')
const readOn = new Date().toISOString().slice(0, 10)
const figures = [['North', '412,000'], ['South', '388,500'], ['Online', '1,204,300']]`"
    >
      <div class="flex w-full max-w-lg flex-col gap-4">
        <MTextField v-model="reader" label="Reader" />
        <MWatermark :text="[reader, readOn]" :font-size="13" :gap="[48, 40]" class="overflow-hidden rounded-lg bg-surface-container">
          <div class="p-6">
            <h4 class="mb-4 text-title-medium">Sales by region</h4>
            <div v-for="[region, amount] in figures" :key="region" class="flex justify-between border-b border-outline-variant py-3 text-body-large">
              <span>{{ region }}</span><span>{{ amount }}</span>
            </div>
          </div>
        </MWatermark>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="An image, adjusted"
      description="A logo over a preview. gap, rotate and opacity change it live; stagger shifts every other row."
      :code="`<div class=&quot;grid w-full max-w-2xl gap-6 sm:grid-cols-2&quot;>
  <MWatermark
    image=&quot;/favicon-192.png&quot;
    :image-width=&quot;48&quot;
    :gap=&quot;space&quot;
    :rotate=&quot;angle&quot;
    :opacity=&quot;visible / 100&quot;
    :stagger=&quot;staggered&quot;
    class=&quot;self-start overflow-hidden rounded-xl&quot;
  >
    <div class=&quot;h-64 bg-linear-to-br from-primary-container to-tertiary-container&quot; />
  </MWatermark>
  <div class=&quot;flex flex-col gap-3&quot;>
    <MSlider v-model=&quot;angle&quot; :min=&quot;-90&quot; :max=&quot;90&quot; label=&quot;Angle&quot; />
    <MSlider v-model=&quot;space&quot; :min=&quot;0&quot; :max=&quot;120&quot; label=&quot;Gap&quot; />
    <MSlider v-model=&quot;visible&quot; :min=&quot;0&quot; :max=&quot;100&quot; label=&quot;Opacity&quot; />
    <MSwitch v-model=&quot;staggered&quot; label=&quot;Stagger&quot; />
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MWatermark, MSwitch, MSlider } from '@m3ui-vue/m3ui-vue'

const angle = ref(-22)
const space = ref(48)
const visible = ref(30)
const staggered = ref(true)`"
    >
      <div class="grid w-full max-w-2xl gap-6 sm:grid-cols-2">
        <MWatermark
          image="/favicon-192.png"
          :image-width="48"
          :gap="space"
          :rotate="angle"
          :opacity="visible / 100"
          :stagger="staggered"
          class="self-start overflow-hidden rounded-xl"
        >
          <div class="h-64 bg-linear-to-br from-primary-container to-tertiary-container" />
        </MWatermark>
        <div class="flex flex-col gap-3">
          <MSlider v-model="angle" :min="-90" :max="90" label="Angle" />
          <MSlider v-model="space" :min="0" :max="120" label="Gap" />
          <MSlider v-model="visible" :min="0" :max="100" label="Opacity" />
          <MSwitch v-model="staggered" label="Stagger" />
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Putting it back"
      description="With protect, a watermark removed or hidden with the browser tools comes back. The buttons do what someone would do there."
      :code="`<div class=&quot;flex w-full max-w-md flex-col gap-4&quot;>
  <div ref=&quot;page&quot;>
    <MWatermark text=&quot;Confidential&quot; protect class=&quot;overflow-hidden rounded-lg bg-surface-container-high&quot; @tamper=&quot;restored++&quot;>
      <div class=&quot;flex h-40 items-center justify-center text-title-medium&quot;>Restored {{ restored }} times</div>
    </MWatermark>
  </div>
  <div class=&quot;flex flex-wrap gap-2&quot;>
    <MButton variant=&quot;outlined&quot; @click=&quot;mark()?.remove()&quot;>Remove it</MButton>
    <MButton variant=&quot;outlined&quot; @click=&quot;mark()?.setAttribute('style', 'display: none')&quot;>Hide it</MButton>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MWatermark, MButton } from '@m3ui-vue/m3ui-vue'

const restored = ref(0)
const page = ref<HTMLElement | null>(null)
const mark = () => page.value?.querySelector<HTMLElement>('[aria-hidden=true]')`"
    >
      <div class="flex w-full max-w-md flex-col gap-4">
        <div ref="page">
          <MWatermark text="Confidential" protect class="overflow-hidden rounded-lg bg-surface-container-high" @tamper="restored++">
            <div class="flex h-40 items-center justify-center text-title-medium">Restored {{ restored }} times</div>
          </MWatermark>
        </div>
        <div class="flex flex-wrap gap-2">
          <MButton variant="outlined" @click="mark()?.remove()">Remove it</MButton>
          <MButton variant="outlined" @click="mark()?.setAttribute('style', 'display: none')">Hide it</MButton>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="The whole page"
      description="fullscreen covers everything, dialogs and menus included, and the page keeps working under it."
      :code="`<div>
  <MSwitch v-model=&quot;everywhere&quot; label=&quot;Cover the page&quot; />
  <MWatermark v-if=&quot;everywhere&quot; text=&quot;Staging&quot; fullscreen color=&quot;error&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MWatermark, MSwitch } from '@m3ui-vue/m3ui-vue'

const everywhere = ref(false)`"
    >
      <div>
        <MSwitch v-model="everywhere" label="Cover the page" />
        <MWatermark v-if="everywhere" text="Staging" fullscreen color="error" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="componentProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="componentEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="componentSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">What protect can and cannot do</h3>
    <p class="mt-4 text-body-medium text-on-surface-variant">
      It undoes changes to the watermark's own elements: removing them, editing them, adding a style that hides them. That stops a
      casual attempt. It is a deterrent, not security: whoever has the page can still turn scripts off, change the styles around it,
      or read the content from the network. If the content must not leave without its mark, add the mark on the server, in the image
      or the file itself.
    </p>
    <p class="mt-4 text-body-medium text-on-surface-variant">
      Screen readers skip the watermark. If it says something they need to know (that this is a draft), say it in the content too.
    </p>

    <ComponentPager current="MWatermark" />
  </div>
</template>
