<script setup lang="ts">
import { computed, ref } from 'vue'
import { MZoomable, MIconButton, MButton, MChip, MSegmentedButton, MSlider, MIcon, type ZoomableViewport, type ZoomableBounds } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const photo = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&q=80'

// ── Map-like canvas ─────────────────────────────────────────────────────────────────────────────────────
const blocks = Array.from({ length: 48 }, (_, i) => ({ x: 40 + (i % 8) * 140, y: 40 + Math.floor(i / 8) * 125, park: i === 10 || i === 29 }))
const pins = [
  { x: 330, y: 180, label: 'Café' },
  { x: 760, y: 420, label: 'Museum' },
  { x: 1010, y: 660, label: 'Station' },
]
const mapView = ref<ZoomableViewport>({ x: 0, y: 0, zoom: 1 })

// ── Bounds ──────────────────────────────────────────────────────────────────────────────────────────────
const bounds = ref<ZoomableBounds>('contain')
const boundsOptions = [
  { value: 'contain', label: 'contain' },
  { value: 'visible', label: 'visible' },
  { value: 'none', label: 'none' },
]

// ── Custom controls ─────────────────────────────────────────────────────────────────────────────────────
const zoom = ref(1)
const pct = computed(() => `${Math.round(zoom.value * 100)}%`)

// ── Programmatic ────────────────────────────────────────────────────────────────────────────────────────
const view = ref<InstanceType<typeof MZoomable>>()
const places = [
  { label: 'Café', x: 330, y: 180 },
  { label: 'Museum', x: 760, y: 420 },
  { label: 'Station', x: 1010, y: 660 },
]

const zoomableProps: PropDef[] = [
  { name: 'viewport', type: 'ZoomableViewport', description: 'The view as { x, y, zoom } (v-model:viewport): content point p shows at p × zoom + (x, y) px from the top-left. One object, since a zoom at a point moves the pan too; setting it jumps there. Unset: starts at home' },
  { name: 'zoom', type: 'number', description: 'The zoom alone (v-model:zoom), for a slider or a readout; setting it zooms at the center, animated' },
  { name: 'minZoom', type: 'number', default: '0.25', description: 'Smallest zoom' },
  { name: 'maxZoom', type: 'number', default: '8', description: 'Largest zoom' },
  { name: 'zoomStep', type: 'number', default: '1.5', description: 'Factor of zoomIn() / zoomOut(), the buttons and the + / - keys' },
  { name: 'wheel', type: "'pan' | 'zoom' | 'page'", default: "'pan'", description: "What a plain wheel does: pan the view (Shift: sideways; when bounds stop it, the page scrolls), zoom it at the cursor, or scroll the page. Ctrl/⌘ + wheel and a trackpad pinch always zoom" },
  { name: 'panButton', type: "'left' | 'middle' | 'right' | 'none'", default: "'left'", description: 'Mouse button that drags the view (a pen pans like left; one finger always pans on touch)' },
  { name: 'panModifier', type: "'none' | 'space' | 'shift' | 'alt' | 'ctrl'", default: "'none'", description: "Key that must be held for panButton to pan, e.g. 'space' as in design tools" },
  { name: 'bounds', type: "'none' | 'contain' | 'visible'", default: "'none'", description: 'contain: no empty space while the content is bigger than the view, centered while it is smaller. visible: keeps boundsMargin px of it on screen. none: pan anywhere' },
  { name: 'boundsMargin', type: 'number', default: '48', description: "Px of content kept on screen with bounds='visible'" },
  { name: 'fitContent', type: 'boolean', default: 'false', description: 'Starts fitted to the content; reset() fits again, and the view refits on resize (an image loading, a window resize) until the user moves it' },
  { name: 'fitPadding', type: 'number', default: '0', description: 'Space around the content when fitting, in px' },
  { name: 'contentWidth', type: 'number', description: 'Content width in content px, when its layout box is not its real extent (default: measured)' },
  { name: 'contentHeight', type: 'number', description: 'Content height in content px (default: measured)' },
  { name: 'inertia', type: 'boolean', default: 'true', description: "A pan released with speed keeps going on Android's fling curve" },
  { name: 'doubleTap', type: 'boolean', default: 'true', description: 'Double click / double tap zooms in ×2 at the point; at maxZoom it goes back home' },
  { name: 'keyboard', type: 'boolean', default: 'true', description: 'While focused: + / - zoom, 0 resets, arrows pan (Shift: further)' },
  { name: 'controls', type: 'boolean', default: 'false', description: 'Built-in zoom in / zoom out / reset buttons in the bottom end corner' },
  { name: 'label', type: 'string', description: "Accessible name (default: the locale's 'Zoomable view')" },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'No zooming or panning by the user; the exposed methods still work' },
]

const zoomableEvents: EventDef[] = [
  { name: 'update:viewport', payload: 'ZoomableViewport', description: 'The viewport, once per frame while it changes — powers v-model:viewport' },
  { name: 'update:zoom', payload: 'number', description: 'The zoom, when it changes — powers v-model:zoom' },
]

const zoomableSlots: SlotDef[] = [
  { name: 'default', description: 'The content, transformed. Slot props: zoom, x, y (scale markers by 1 / zoom to keep them their size)' },
  { name: 'controls', description: 'Replaces the built-in buttons (shown with controls or when this slot is given). Slot props: zoom, zoomIn, zoomOut, reset, fit, canZoomIn, canZoomOut' },
  { name: 'overlay', description: 'An untransformed layer over the view, pointer-events off (turn them on for your own controls). Slot props: zoom, x, y' },
]

const exposedRows: PropDef[] = [
  { name: 'zoomIn(opts?) / zoomOut(opts?)', type: 'void', description: 'Zoom by zoomStep at the center, animated (opts: { animate })' },
  { name: 'zoomTo(zoom, anchor?, opts?)', type: 'void', description: 'Zoom to a level keeping anchor ({ x, y } px from the top-left; default the center) still' },
  { name: 'panTo(point, opts?)', type: 'void', description: 'Center the view on a content point, optionally at opts.zoom' },
  { name: 'panBy(dx, dy, opts?)', type: 'void', description: 'Move the content by view px' },
  { name: 'fit(opts?)', type: 'void', description: 'Fit the content, or opts.rect (content units), with opts.padding and an opts.maxZoom cap' },
  { name: 'reset(opts?)', type: 'void', description: 'Back home: fitted with fitContent, else 0, 0 at zoom 1' },
  { name: 'setViewport(vp, opts?)', type: 'void', description: 'Set the whole viewport (animated unless { animate: false })' },
  { name: 'toContent(clientX, clientY)', type: '{ x, y }', description: "A client point (a pointer event's) in content units" },
  { name: 'getViewport()', type: 'ZoomableViewport', description: 'The viewport now (mid-animation: where it is)' },
  { name: 'refresh()', type: 'void', description: 'Re-applies bounds and, while untouched with fitContent, refits (a ResizeObserver does this on its own)' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MZoomable</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A view that zooms and pans whatever you put in it: a photo, a map-like canvas, a diagram, an SVG. Ctrl/⌘ +
        wheel or a trackpad pinch zooms at the cursor, a drag pans (and flings), two fingers pinch around their
        midpoint, a double click or double tap zooms in, and the keyboard works once it's focused (+, -, 0 and the
        arrows), with the zoom level announced. Programmatic moves spring on the DefaultSpatial motion token. Not an
        M3 component: Material has no zoom container, so this is a plus built from M3 pieces.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Photo viewer"
      description="fitContent starts with the whole photo in view (and refits once it loads), bounds=&quot;contain&quot; never shows empty space past its edges, and controls adds the zoom buttons. Double click (or double tap) to zoom in."
      :code="`<MZoomable class=&quot;h-80 w-full rounded-xl bg-surface-container&quot; fit-content bounds=&quot;contain&quot; controls :min-zoom=&quot;0.1&quot;>
  <img :src=&quot;photo&quot; alt=&quot;Mountain lake at dawn&quot; class=&quot;block max-w-none&quot; />
</MZoomable>`"
      :script="`import { MZoomable } from '@m3ui-vue/m3ui-vue'

const photo = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&q=80'`"
    >
      <MZoomable class="h-80 w-full rounded-xl bg-surface-container" fit-content bounds="contain" controls :min-zoom="0.1">
        <img :src="photo" alt="Mountain lake at dawn" class="block max-w-none" />
      </MZoomable>
    </ComponentDemo>

    <ComponentDemo
      title="Map-like canvas"
      description="An SVG plan bigger than the view. The wheel pans (Shift sideways), Ctrl/⌘ + wheel zooms. The default slot gets zoom, so the pins scale by 1 / zoom and keep their size. v-model:viewport reads the state."
      :code="`<MZoomable v-model:viewport=&quot;view&quot; v-slot=&quot;{ zoom }&quot; class=&quot;h-96 w-full rounded-xl bg-surface-container-low&quot; bounds=&quot;visible&quot; controls label=&quot;City map&quot;>
  <svg width=&quot;1200&quot; height=&quot;800&quot; class=&quot;block&quot;>
    <rect width=&quot;1200&quot; height=&quot;800&quot; class=&quot;fill-surface-container&quot; />
    <path d=&quot;M0 560 C 300 480, 520 700, 800 600 S 1100 520, 1200 560&quot; class=&quot;fill-none stroke-primary-container&quot; stroke-width=&quot;36&quot; />
    <rect v-for=&quot;(b, i) in blocks&quot; :key=&quot;i&quot; :x=&quot;b.x&quot; :y=&quot;b.y&quot; width=&quot;110&quot; height=&quot;95&quot; rx=&quot;8&quot;
      :class=&quot;b.park ? 'fill-tertiary-container' : 'fill-surface-container-highest'&quot; />
    <g v-for=&quot;p in pins&quot; :key=&quot;p.label&quot; :transform=&quot;\`translate(\${p.x} \${p.y}) scale(\${1 / zoom})\`&quot;>
      <circle r=&quot;10&quot; class=&quot;fill-primary stroke-on-primary&quot; stroke-width=&quot;3&quot; />
      <text y=&quot;-16&quot; text-anchor=&quot;middle&quot; class=&quot;fill-on-surface text-label-large&quot;>{{ p.label }}</text>
    </g>
  </svg>
</MZoomable>
<p>x {{ view.x.toFixed(0) }} · y {{ view.y.toFixed(0) }} · zoom {{ view.zoom.toFixed(2) }}</p>`"
      :script="`import { ref } from 'vue'
import { MZoomable, type ZoomableViewport } from '@m3ui-vue/m3ui-vue'

const blocks = Array.from({ length: 48 }, (_, i) => ({ x: 40 + (i % 8) * 140, y: 40 + Math.floor(i / 8) * 125, park: i === 10 || i === 29 }))
const pins = [
  { x: 330, y: 180, label: 'Café' },
  { x: 760, y: 420, label: 'Museum' },
  { x: 1010, y: 660, label: 'Station' },
]
const view = ref<ZoomableViewport>({ x: 0, y: 0, zoom: 1 })`"
    >
      <div class="w-full">
        <MZoomable v-model:viewport="mapView" v-slot="{ zoom: z }" class="h-96 w-full rounded-xl bg-surface-container-low" bounds="visible" controls label="City map">
          <svg width="1200" height="800" class="block">
            <rect width="1200" height="800" class="fill-surface-container" />
            <path d="M0 560 C 300 480, 520 700, 800 600 S 1100 520, 1200 560" class="fill-none stroke-primary-container" stroke-width="36" />
            <rect
              v-for="(b, i) in blocks"
              :key="i"
              :x="b.x"
              :y="b.y"
              width="110"
              height="95"
              rx="8"
              :class="b.park ? 'fill-tertiary-container' : 'fill-surface-container-highest'"
            />
            <g v-for="p in pins" :key="p.label" :transform="`translate(${p.x} ${p.y}) scale(${1 / z})`">
              <circle r="10" class="fill-primary stroke-on-primary" stroke-width="3" />
              <text y="-16" text-anchor="middle" class="fill-on-surface text-label-large">{{ p.label }}</text>
            </g>
          </svg>
        </MZoomable>
        <p class="mt-2 font-mono text-body-small text-on-surface-variant">
          x {{ mapView.x.toFixed(0) }} · y {{ mapView.y.toFixed(0) }} · zoom {{ mapView.zoom.toFixed(2) }}
        </p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Bounds"
      description="contain keeps the content covering the view (centered when it's smaller, as when zoomed out); visible lets it go but keeps boundsMargin px on screen; none pans anywhere. With contain or visible, a wheel that can't pan any further scrolls the page."
      :code="`<MSegmentedButton v-model=&quot;bounds&quot; :options=&quot;boundsOptions&quot; />
<MZoomable class=&quot;h-72 w-full rounded-xl bg-surface-container&quot; :bounds=&quot;bounds&quot; :min-zoom=&quot;0.3&quot; controls>
  <div class=&quot;grid h-[480px] w-[640px] grid-cols-4 gap-2 p-2&quot;>
    <div v-for=&quot;n in 16&quot; :key=&quot;n&quot; class=&quot;grid place-items-center rounded-lg bg-secondary-container text-title-large text-on-secondary-container&quot;>{{ n }}</div>
  </div>
</MZoomable>`"
      :script="`import { ref } from 'vue'
import { MSegmentedButton, MZoomable, type ZoomableBounds } from '@m3ui-vue/m3ui-vue'

const bounds = ref<ZoomableBounds>('contain')
const boundsOptions = [
  { value: 'contain', label: 'contain' },
  { value: 'visible', label: 'visible' },
  { value: 'none', label: 'none' },
]`"
    >
      <div class="flex w-full flex-col gap-3">
        <MSegmentedButton v-model="bounds" :options="boundsOptions" />
        <MZoomable class="h-72 w-full rounded-xl bg-surface-container" :bounds="bounds" :min-zoom="0.3" controls>
          <div class="grid h-[480px] w-[640px] grid-cols-4 gap-2 p-2">
            <div v-for="n in 16" :key="n" class="grid place-items-center rounded-lg bg-secondary-container text-title-large text-on-secondary-container">{{ n }}</div>
          </div>
        </MZoomable>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Custom controls and v-model:zoom"
      description="The controls slot replaces the buttons and gets the actions and limits. v-model:zoom drives a slider: setting it zooms at the center on the spring. Here a mouse drag pans only with Space held (panModifier), so a plain drag stays free for the content, like selecting its text; one finger still pans on touch."
      :code="`<MZoomable v-model:zoom=&quot;zoom&quot; class=&quot;h-72 w-full rounded-xl bg-surface-container&quot; pan-modifier=&quot;space&quot; fit-content :fit-padding=&quot;24&quot;>
  <div class=&quot;w-[560px] rounded-2xl bg-surface p-6 shadow-elevation-1&quot;>
    <h3 class=&quot;text-title-large text-on-surface&quot;>Release notes</h3>
    <p class=&quot;mt-2 text-body-medium text-on-surface-variant&quot;>Hold Space and drag to pan; the slider and the buttons zoom.</p>
  </div>
  <template #controls=&quot;{ zoomIn, zoomOut, reset, canZoomIn, canZoomOut }&quot;>
    <div class=&quot;flex items-center gap-1 rounded-full bg-surface-container-high p-1 shadow-elevation-2&quot;>
      <MIconButton icon=&quot;remove&quot; size=&quot;sm&quot; aria-label=&quot;Zoom out&quot; :disabled=&quot;!canZoomOut&quot; @click=&quot;zoomOut()&quot; />
      <MChip class=&quot;min-w-16 justify-center&quot; @click=&quot;reset()&quot;>{{ pct }}</MChip>
      <MIconButton icon=&quot;add&quot; size=&quot;sm&quot; aria-label=&quot;Zoom in&quot; :disabled=&quot;!canZoomIn&quot; @click=&quot;zoomIn()&quot; />
    </div>
  </template>
</MZoomable>
<MSlider v-model=&quot;zoom&quot; :min=&quot;0.25&quot; :max=&quot;4&quot; :step=&quot;0.05&quot; />`"
      :script="`import { computed, ref } from 'vue'
import { MChip, MIconButton, MSlider, MZoomable } from '@m3ui-vue/m3ui-vue'

const zoom = ref(1)
const pct = computed(() => \`\${Math.round(zoom.value * 100)}%\`)`"
    >
      <div class="flex w-full flex-col gap-3">
        <MZoomable v-model:zoom="zoom" class="h-72 w-full rounded-xl bg-surface-container" pan-modifier="space" fit-content :fit-padding="24" :max-zoom="4">
          <div class="w-[560px] rounded-2xl bg-surface p-6 shadow-elevation-1">
            <h3 class="text-title-large text-on-surface">Release notes</h3>
            <p class="mt-2 text-body-medium text-on-surface-variant">Hold Space and drag to pan; the slider and the buttons zoom.</p>
          </div>
          <template #controls="{ zoomIn, zoomOut, reset, canZoomIn, canZoomOut }">
            <div class="flex items-center gap-1 rounded-full bg-surface-container-high p-1 shadow-elevation-2">
              <MIconButton icon="remove" size="sm" aria-label="Zoom out" :disabled="!canZoomOut" @click="zoomOut()" />
              <MChip class="min-w-16 justify-center" @click="reset()">{{ pct }}</MChip>
              <MIconButton icon="add" size="sm" aria-label="Zoom in" :disabled="!canZoomIn" @click="zoomIn()" />
            </div>
          </template>
        </MZoomable>
        <MSlider v-model="zoom" :min="0.25" :max="4" :step="0.05" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Programmatic zoom"
      description="A template ref exposes zoomTo, panTo, panBy, fit and reset. Each springs there, and a zoom keeps its anchor still the whole way, not only at the ends."
      :code="`<div class=&quot;flex flex-wrap gap-2&quot;>
  <MButton v-for=&quot;p in places&quot; :key=&quot;p.label&quot; variant=&quot;tonal&quot; @click=&quot;view?.panTo(p, { zoom: 2.5 })&quot;>{{ p.label }}</MButton>
  <MButton variant=&quot;outlined&quot; @click=&quot;view?.zoomTo(4, { x: 0, y: 0 })&quot;>400% at the top-left</MButton>
  <MButton variant=&quot;text&quot; @click=&quot;view?.fit({ padding: 16 })&quot;>Fit</MButton>
</div>
<MZoomable ref=&quot;view&quot; class=&quot;h-80 w-full rounded-xl bg-surface-container-low&quot; :min-zoom=&quot;0.2&quot; fit-content :fit-padding=&quot;16&quot;>
  <svg width=&quot;1200&quot; height=&quot;800&quot; class=&quot;block&quot;>
    <rect width=&quot;1200&quot; height=&quot;800&quot; rx=&quot;24&quot; class=&quot;fill-surface-container&quot; />
    <g v-for=&quot;p in places&quot; :key=&quot;p.label&quot;>
      <circle :cx=&quot;p.x&quot; :cy=&quot;p.y&quot; r=&quot;40&quot; class=&quot;fill-tertiary-container&quot; />
      <text :x=&quot;p.x&quot; :y=&quot;p.y + 6&quot; text-anchor=&quot;middle&quot; class=&quot;fill-on-tertiary-container text-title-medium&quot;>{{ p.label }}</text>
    </g>
  </svg>
</MZoomable>`"
      :script="`import { ref } from 'vue'
import { MButton, MZoomable } from '@m3ui-vue/m3ui-vue'

const view = ref<InstanceType<typeof MZoomable>>()
const places = [
  { label: 'Café', x: 330, y: 180 },
  { label: 'Museum', x: 760, y: 420 },
  { label: 'Station', x: 1010, y: 660 },
]`"
    >
      <div class="flex w-full flex-col gap-3">
        <div class="flex flex-wrap gap-2">
          <MButton v-for="p in places" :key="p.label" variant="tonal" @click="view?.panTo(p, { zoom: 2.5 })">{{ p.label }}</MButton>
          <MButton variant="outlined" @click="view?.zoomTo(4, { x: 0, y: 0 })">400% at the top-left</MButton>
          <MButton variant="text" @click="view?.fit({ padding: 16 })">Fit</MButton>
        </div>
        <MZoomable ref="view" class="h-80 w-full rounded-xl bg-surface-container-low" :min-zoom="0.2" fit-content :fit-padding="16">
          <svg width="1200" height="800" class="block">
            <rect width="1200" height="800" rx="24" class="fill-surface-container" />
            <g v-for="p in places" :key="p.label">
              <circle :cx="p.x" :cy="p.y" r="40" class="fill-tertiary-container" />
              <text :x="p.x" :y="p.y + 6" text-anchor="middle" class="fill-on-tertiary-container text-title-medium">{{ p.label }}</text>
            </g>
          </svg>
        </MZoomable>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="In a scrolling page"
      description="wheel=&quot;page&quot; leaves a plain wheel to the page, so the view never traps scrolling; Ctrl/⌘ + wheel and pinches still zoom. The overlay slot adds an untransformed hint."
      :code="`<MZoomable class=&quot;h-64 w-full rounded-xl bg-surface-container&quot; wheel=&quot;page&quot; fit-content bounds=&quot;contain&quot;>
  <img :src=&quot;photo&quot; alt=&quot;Mountain lake at dawn&quot; class=&quot;block max-w-none&quot; />
  <template #overlay=&quot;{ zoom }&quot;>
    <div v-if=&quot;zoom < 0.5&quot; class=&quot;absolute start-3 top-3 flex items-center gap-1 rounded-full bg-inverse-surface/80 px-3 py-1 text-label-medium text-inverse-on-surface&quot;>
      <MIcon name=&quot;pinch&quot; :size=&quot;16&quot; /> Ctrl + scroll or pinch to zoom
    </div>
  </template>
</MZoomable>`"
      :script="`import { MIcon, MZoomable } from '@m3ui-vue/m3ui-vue'

const photo = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1600&q=80'`"
    >
      <MZoomable class="h-64 w-full rounded-xl bg-surface-container" wheel="page" fit-content bounds="contain" :min-zoom="0.1">
        <img :src="photo" alt="Mountain lake at dawn" class="block max-w-none" />
        <template #overlay="{ zoom: z }">
          <div v-if="z < 0.5" class="absolute start-3 top-3 flex items-center gap-1 rounded-full bg-inverse-surface/80 px-3 py-1 text-label-medium text-inverse-on-surface">
            <MIcon name="pinch" :size="16" /> Ctrl + scroll or pinch to zoom
          </div>
        </template>
      </MZoomable>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="zoomableProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="zoomableEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="zoomableSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Exposed methods</h3>
    <PropsTable :props="exposedRows" />

    <ComponentPager current="MZoomable" />
  </div>
</template>
