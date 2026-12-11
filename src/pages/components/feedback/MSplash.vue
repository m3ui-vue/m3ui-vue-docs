<script setup lang="ts">
import { ref } from 'vue'
import { MSplash, MButton, MCard, MIcon } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'

const code = 'rounded bg-surface-container-high px-1.5 py-0.5 text-primary'

// The demo boots a fake app: the splash covers the page for a while, as it would at startup
const booting = ref(false)
const slow = ref(false)
function boot(ms: number) {
  slow.value = ms > 1500
  booting.value = true
  setTimeout(() => (booting.value = false), ms)
}

const splashProps: PropDef[] = [
  { name: 'modelValue', type: 'boolean', description: 'Shown while true (start it as true); false plays the exit, after minDuration' },
  { name: 'logo', type: 'string', description: 'Image URL of the logo' },
  { name: 'icon', type: 'string', description: 'A Material Symbol instead of an image' },
  { name: 'size', type: 'number', default: '112', description: "The logo's size in px" },
  { name: 'title', type: 'string', description: "The app's name, under the logo (also its accessible name)" },
  { name: 'loading', type: 'boolean', default: 'true', description: 'Shows a loading indicator when it is still up after loadingDelay' },
  { name: 'loadingDelay', type: 'number', default: '800', description: 'ms before the loading indicator appears' },
  { name: 'minDuration', type: 'number', default: '0', description: "Stays at least this long (ms) once shown, so a fast start doesn't flash it" },
]

const splashSlots: SlotDef[] = [
  { name: '#default', description: 'Replaces the logo' },
  { name: '#footer', description: 'Under everything, at the bottom, clear of the safe area (a brand line, a version)' },
]

const splashEvents: EventDef[] = [
  { name: 'shown', description: "On screen with its logo loaded (image decoded, fonts ready): the moment to hide a native splash under it" },
  { name: 'hidden', description: 'Its exit finished and it is gone' },
]

const nativeCode = `// main.ts: Capacitor's own splash waits (launchAutoHide: false in capacitor.config)
import { hideNativeSplash } from '@m3ui-vue/capacitor/splash'`
import PageHeader from '@/components/PageHeader.vue'
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MSplash</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A launch screen over the whole app while it starts: the logo (an image or a Material Symbol) centered on the
        surface color, the app's name, a loading indicator if it takes a while, and an exit where the logo grows a
        little as everything fades. M3 leaves the launch screen to the platform, so this isn't a spec component; it's
        the piece that continues a native app's own splash (Android, iOS) while yours loads its data.
      </p>
    </PageHeader>

    <ComponentDemo
      title="At startup"
      description="Start it shown, and turn it off when the app is ready. Past loadingDelay a loading indicator appears."
      :code="`<div class=&quot;flex flex-wrap gap-3&quot;>
  <MButton variant=&quot;tonal&quot; @click=&quot;boot(1200)&quot;>Fast start</MButton>
  <MButton variant=&quot;tonal&quot; @click=&quot;boot(3000)&quot;>Slow start</MButton>
</div>
<MSplash v-model=&quot;booting&quot; icon=&quot;bolt&quot; title=&quot;Chime&quot; :min-duration=&quot;600&quot;>
  <template #footer>{{ slow ? 'Loading your library…' : 'v2.4' }}</template>
</MSplash>`"
      :script="`import { ref } from 'vue'
import { MSplash, MButton } from '@m3ui-vue/m3ui-vue'

// Boots a fake app: the splash covers the page for a while, as it would at startup
const booting = ref(false)
const slow = ref(false)
function boot(ms: number) {
  slow.value = ms > 1500
  booting.value = true
  setTimeout(() => (booting.value = false), ms)
}`"
    >
      <div class="flex flex-wrap gap-3">
        <MButton variant="tonal" @click="boot(1200)">Fast start</MButton>
        <MButton variant="tonal" @click="boot(3000)">Slow start</MButton>
      </div>
      <MSplash v-model="booting" icon="bolt" title="Chime" :min-duration="600">
        <template #footer>{{ slow ? 'Loading your library…' : 'v2.4' }}</template>
      </MSplash>
    </ComponentDemo>

    <h2 class="mb-3 mt-8 text-headline-small font-medium">In a native app</h2>
    <p class="mb-3 text-body-medium text-on-surface-variant">
      The system shows its own splash while the WebView starts. Keep it up until MSplash is on screen, then hide it on
      <code :class="code">@shown</code> (it waits for the logo's image and fonts, so nothing blinks in between):
    </p>
    <MCard variant="outlined" class="mb-3 overflow-x-auto p-4">
      <pre class="text-body-small"><code>{{ nativeCode }}
&lt;MSplash v-model="booting" logo="/icon.svg" title="Chime" @shown="hideNativeSplash" /&gt;</code></pre>
    </MCard>
    <p class="mb-6 flex items-start gap-2 text-body-medium text-on-surface-variant">
      <MIcon name="info" :size="20" class="mt-0.5 shrink-0 text-primary" />
      <span>
        Give the native splash the same background and logo as MSplash: on Android, Capacitor shows its own splash
        image (<code :class="code">res/drawable/splash</code>) between the system's icon and your page. See
        <RouterLink to="/integrations/capacitor" class="text-primary underline">Capacitor</RouterLink>.
      </span>
    </p>
    <p class="mb-6 text-body-medium text-on-surface-variant">
      While it's on screen (until its exit ends) <code :class="code">&lt;html&gt;</code> carries
      <code :class="code">data-m3-splash</code>, for chrome no page element can cover: in Electron with native
      controls, MTitleBar paints the system's buttons in the splash's color, so they blend into it.
    </p>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="splashProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="splashSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="splashEvents" />

    <ComponentPager current="MSplash" />
  </div>
</template>
