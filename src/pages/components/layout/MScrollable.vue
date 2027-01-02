<script setup lang="ts">
import { ref } from 'vue'
import { MScrollable, MCard, MText, MBox, MFlex } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const scrollableProps: PropDef[] = [
  { name: 'direction', type: "'vertical' | 'horizontal' | 'both'", default: "'vertical'", description: 'Scroll direction' },
  { name: 'height', type: 'string', description: 'Fixed height (CSS value)' },
  { name: 'maxHeight', type: 'string', description: 'Maximum height (CSS value)' },
  { name: 'scrollbar', type: "'native' | 'indicator' | 'interactive' | 'expressive' | 'none'", default: "'native'", description: "The browser's scrollbar, Material 3's thin visual-only indicator, Material 3's interactive scrollbar (drag the thumb, press the track to jump), or none. 'expressive' (not Material 3): thin while scrolling, wider with the mouse near the edge, to drag it" },
  { name: 'scrollbarFade', type: 'boolean', default: 'true', description: 'With the indicator or the interactive scrollbar: show it only while scrolling (false keeps it visible). Hovering the interactive one keeps it visible too' },
  { name: 'scrollbarColors', type: 'string | ScrollbarColors', description: "Scrollbar colors. A CSS color is the shorthand: the thumb in that color at Material 3's 70% (80% hovered, 95% pressed or dragged). An object is Compose's InteractiveScrollbarColors, each color used as given: { thumbColor, hoveredThumbColor, pressedThumbColor, draggedThumbColor, trackColor }; any left out keeps its default (outline at those opacities, a transparent track). The indicator uses thumbColor and trackColor" },
  { name: 'scrollbarBands', type: 'ScrollbarBand[] | ((el, axis) => ScrollbarBand[])', description: "Stretches of the content with their own colors, { start, end, thumbColor, trackColor? } in px from the start of the content along the scrollbar's axis, or a function (el, axis) => bands that measures them. M3's opacities go on top of thumbColor; outside the bands, the usual colors" },
  { name: 'thumbState', type: 'ScrollbarThumbStates', description: "The interactive thumb's state per axis, { vertical?: { hovered, pressed, dragged }, horizontal?: … } (v-model:thumb-state, Compose's hoisted thumbInteractionSource). Bound, it also drives the thumb's look, so a state set from outside previews it (look only: turn scrollbarFade off to see it)" },
]

const scrollableEvents = [
  { name: 'thumbInteraction', description: "Each interaction with the interactive scrollbar's thumb, as Compose emits them into its thumbInteractionSource: { axis, type, state }, type one of hover-enter, hover-exit, press, release, press-cancel, drag-start, drag-stop, drag-cancel. A press on the track isn't one (it becomes a drag once the thumb is under the pointer and it moves)" },
  { name: 'update:thumbState', description: "The thumbs' states after each interaction (v-model:thumb-state)" },
]

const exposed = [
  { name: 'Exposed', fields: [{ name: 'measureBands', type: '() => void', description: "With scrollbarBands as a function: measures them again, when their colors changed and no size did" }] },
]

const thumbState = ref<Record<string, { hovered?: boolean; pressed?: boolean; dragged?: boolean }>>({})
const lastInteraction = ref('')
const stateLabel = () => {
  const s = thumbState.value.vertical
  return s?.dragged ? 'dragged' : s?.pressed ? 'pressed' : s?.hovered ? 'hovered' : 'idle'
}
const demoColors = {
  thumbColor: 'color-mix(in srgb, var(--color-primary) 50%, transparent)',
  hoveredThumbColor: 'var(--color-primary)',
  pressedThumbColor: 'var(--color-tertiary)',
  draggedThumbColor: 'var(--color-tertiary)',
  trackColor: 'var(--color-surface-container-high)',
}
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MScrollable</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A constrained scroll area — vertical, horizontal, or both directions. It can swap the browser's scrollbar for
        one of Material 3's: the thin scroll indicator, which only shows where you are, or the interactive scrollbar,
        which you can drag. Both appear while you scroll and fade out shortly after.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Scroll Directions"
      description="Constrained scroll areas in vertical, horizontal, or both directions."
      :code="`<template>
  <div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
    <MCard variant=&quot;outlined&quot; class=&quot;overflow-hidden&quot;>
      <MText variant=&quot;label-medium&quot; class=&quot;block border-b border-outline-variant px-3 py-2 text-on-surface-variant&quot;>vertical</MText>
      <MScrollable max-height=&quot;120px&quot;>
        <div class=&quot;space-y-1 p-3&quot;>
          <MText v-for=&quot;i in 12&quot; :key=&quot;i&quot; variant=&quot;body-small&quot; color=&quot;on-surface-variant&quot;>Line {{ i }}</MText>
        </div>
      </MScrollable>
    </MCard>
    <MCard variant=&quot;outlined&quot; class=&quot;overflow-hidden&quot;>
      <MText variant=&quot;label-medium&quot; class=&quot;block border-b border-outline-variant px-3 py-2 text-on-surface-variant&quot;>horizontal</MText>
      <MScrollable direction=&quot;horizontal&quot; class=&quot;p-3&quot;>
        <MFlex gap=&quot;sm&quot; class=&quot;w-max&quot;>
          <MBox v-for=&quot;i in 10&quot; :key=&quot;i&quot; surface=&quot;primary-container&quot; padding=&quot;sm&quot; rounded=&quot;md&quot; class=&quot;shrink-0&quot;>
            <MText variant=&quot;body-small&quot;>Item {{ i }}</MText>
          </MBox>
        </MFlex>
      </MScrollable>
    </MCard>
  </div>
</template>`"
      :script="`import { MScrollable, MCard, MText, MBox, MFlex } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MCard variant="outlined" class="overflow-hidden">
          <MText variant="label-medium" class="block border-b border-outline-variant px-3 py-2 text-on-surface-variant">vertical</MText>
          <MScrollable max-height="120px">
            <div class="space-y-1 p-3">
              <MText v-for="i in 12" :key="i" variant="body-small" color="on-surface-variant">Line {{ i }}</MText>
            </div>
          </MScrollable>
        </MCard>
        <MCard variant="outlined" class="overflow-hidden">
          <MText variant="label-medium" class="block border-b border-outline-variant px-3 py-2 text-on-surface-variant">horizontal</MText>
          <MScrollable direction="horizontal" class="p-3">
            <MFlex gap="sm" class="w-max">
              <MBox v-for="i in 10" :key="i" surface="primary-container" padding="sm" rounded="md" class="shrink-0">
                <MText variant="body-small">Item {{ i }}</MText>
              </MBox>
            </MFlex>
          </MScrollable>
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Scroll Indicator"
      description="scrollbar=&quot;indicator&quot; draws Material 3's 4px scroll indicator instead of the browser's scrollbar. Scroll to see it; it fades out 400ms after you stop. The second one stays visible."
      :code="`<template>
  <div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
    <MCard v-for=&quot;fade in [true, false]&quot; :key=&quot;String(fade)&quot; variant=&quot;outlined&quot; class=&quot;overflow-hidden&quot;>
      <MText variant=&quot;label-medium&quot; class=&quot;block border-b border-outline-variant px-3 py-2 text-on-surface-variant&quot;>{{ fade ? 'fades out' : 'always visible' }}</MText>
      <MScrollable max-height=&quot;180px&quot; scrollbar=&quot;indicator&quot; :scrollbar-fade=&quot;fade&quot;>
        <div class=&quot;space-y-3 p-3&quot;>
          <MText v-for=&quot;i in 14&quot; :key=&quot;i&quot; variant=&quot;body-small&quot; color=&quot;on-surface-variant&quot;>Paragraph {{ i }}: the indicator only shows where you are in the content.</MText>
        </div>
      </MScrollable>
    </MCard>
  </div>
</template>`"
      :script="`import { MScrollable, MCard, MText } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MCard v-for="fade in [true, false]" :key="String(fade)" variant="outlined" class="overflow-hidden">
          <MText variant="label-medium" class="block border-b border-outline-variant px-3 py-2 text-on-surface-variant">{{ fade ? 'fades out' : 'always visible' }}</MText>
          <MScrollable max-height="180px" scrollbar="indicator" :scrollbar-fade="fade">
            <div class="space-y-3 p-3">
              <MText v-for="i in 14" :key="i" variant="body-small" color="on-surface-variant">Paragraph {{ i }}: the indicator only shows where you are in the content.</MText>
            </div>
          </MScrollable>
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Interactive Scrollbar"
      description="scrollbar=&quot;interactive&quot; draws Material 3's 8px interactive scrollbar. Drag its thumb, or press the track to jump there and keep dragging. Hovering it keeps it visible and darkens the thumb."
      :code="`<template>
  <MCard variant=&quot;outlined&quot; class=&quot;w-full max-w-md overflow-hidden&quot;>
    <MScrollable max-height=&quot;220px&quot; scrollbar=&quot;interactive&quot;>
      <div class=&quot;space-y-3 p-3 pe-5&quot;>
        <MText v-for=&quot;i in 30&quot; :key=&quot;i&quot; variant=&quot;body-small&quot; color=&quot;on-surface-variant&quot;>Paragraph {{ i }}: drag the scrollbar's thumb, or press anywhere on its track.</MText>
      </div>
    </MScrollable>
  </MCard>
</template>`"
      :script="`import { MScrollable, MCard, MText } from '@m3ui-vue/m3ui-vue'`"
    >
      <MCard variant="outlined" class="w-full max-w-md overflow-hidden">
        <MScrollable max-height="220px" scrollbar="interactive">
          <div class="space-y-3 p-3 pe-5">
            <MText v-for="i in 30" :key="i" variant="body-small" color="on-surface-variant">Paragraph {{ i }}: drag the scrollbar's thumb, or press anywhere on its track.</MText>
          </div>
        </MScrollable>
      </MCard>
    </ComponentDemo>

    <ComponentDemo
      title="Expressive Scrollbar"
      description="'expressive' is our own, not a Material 3 scrollbar: thin while you scroll, and with the mouse near the edge it widens and shows its track, to drag the thumb or press to jump. It stays wide while you drag. Touch never widens it."
      :code="`<template>
  <MCard variant=&quot;outlined&quot; class=&quot;w-full max-w-md overflow-hidden&quot;>
    <MScrollable max-height=&quot;220px&quot; scrollbar=&quot;expressive&quot;>
      <div class=&quot;space-y-3 p-3 pe-5&quot;>
        <MText v-for=&quot;i in 30&quot; :key=&quot;i&quot; variant=&quot;body-small&quot; color=&quot;on-surface-variant&quot;>Paragraph {{ i }}: thin while you scroll, wider with the mouse near the edge.</MText>
      </div>
    </MScrollable>
  </MCard>
</template>`"
      :script="`import { MScrollable, MCard, MText } from '@m3ui-vue/m3ui-vue'`"
    >
      <MCard variant="outlined" class="w-full max-w-md overflow-hidden">
        <MScrollable max-height="220px" scrollbar="expressive">
          <div class="space-y-3 p-3 pe-5">
            <MText v-for="i in 30" :key="i" variant="body-small" color="on-surface-variant">Paragraph {{ i }}: thin while you scroll, wider with the mouse near the edge.</MText>
          </div>
        </MScrollable>
      </MCard>
    </ComponentDemo>

    <ComponentDemo
      title="Scrollbar Colors and Thumb State"
      description="scrollbar-colors takes one color (Material 3's opacities go on top) or Compose's per-state colors, each used as given. v-model:thumb-state and the thumbInteraction event report the thumb's hover, press and drag, like Compose's thumbInteractionSource. Hover, press and drag the thumb."
      :code="`<template>
  <div class=&quot;flex w-full max-w-md flex-col gap-2&quot;>
    <MText variant=&quot;label-large&quot; color=&quot;on-surface-variant&quot;>Thumb: {{ stateLabel() }} · last: {{ lastInteraction || '—' }}</MText>
    <MCard variant=&quot;outlined&quot; class=&quot;overflow-hidden&quot;>
      <MScrollable
        v-model:thumb-state=&quot;thumbState&quot;
        max-height=&quot;220px&quot;
        scrollbar=&quot;interactive&quot;
        :scrollbar-fade=&quot;false&quot;
        :scrollbar-colors=&quot;demoColors&quot;
        @thumb-interaction=&quot;(i: { type: string }) => (lastInteraction = i.type)&quot;
      >
        <div class=&quot;space-y-3 p-3 pe-5&quot;>
          <MText v-for=&quot;i in 30&quot; :key=&quot;i&quot; variant=&quot;body-small&quot; color=&quot;on-surface-variant&quot;>Paragraph {{ i }}: each state of the thumb has its own color.</MText>
        </div>
      </MScrollable>
    </MCard>
    <MCard variant=&quot;outlined&quot; class=&quot;overflow-hidden&quot;>
      <MScrollable max-height=&quot;160px&quot; scrollbar=&quot;interactive&quot; :scrollbar-fade=&quot;false&quot; scrollbar-colors=&quot;var(--color-primary)&quot;>
        <div class=&quot;space-y-3 p-3 pe-5&quot;>
          <MText v-for=&quot;i in 20&quot; :key=&quot;i&quot; variant=&quot;body-small&quot; color=&quot;on-surface-variant&quot;>Paragraph {{ i }}: one color, Material 3's opacities per state.</MText>
        </div>
      </MScrollable>
    </MCard>
  </div>
</template>`"
      :script="`import { ref } from 'vue'
import { MScrollable, MCard, MText } from '@m3ui-vue/m3ui-vue'

const thumbState = ref<Record<string, { hovered?: boolean; pressed?: boolean; dragged?: boolean }>>({})
const lastInteraction = ref('')
const stateLabel = () => {
  const s = thumbState.value.vertical
  return s?.dragged ? 'dragged' : s?.pressed ? 'pressed' : s?.hovered ? 'hovered' : 'idle'
}
const demoColors = {
  thumbColor: 'color-mix(in srgb, var(--color-primary) 50%, transparent)',
  hoveredThumbColor: 'var(--color-primary)',
  pressedThumbColor: 'var(--color-tertiary)',
  draggedThumbColor: 'var(--color-tertiary)',
  trackColor: 'var(--color-surface-container-high)',
}`"
    >
      <div class="flex w-full max-w-md flex-col gap-2">
        <MText variant="label-large" color="on-surface-variant">Thumb: {{ stateLabel() }} · last: {{ lastInteraction || '—' }}</MText>
        <MCard variant="outlined" class="overflow-hidden">
          <MScrollable
            v-model:thumb-state="thumbState"
            max-height="220px"
            scrollbar="interactive"
            :scrollbar-fade="false"
            :scrollbar-colors="demoColors"
            @thumb-interaction="(i: { type: string }) => (lastInteraction = i.type)"
          >
            <div class="space-y-3 p-3 pe-5">
              <MText v-for="i in 30" :key="i" variant="body-small" color="on-surface-variant">Paragraph {{ i }}: each state of the thumb has its own color.</MText>
            </div>
          </MScrollable>
        </MCard>
        <MCard variant="outlined" class="overflow-hidden">
          <MScrollable max-height="160px" scrollbar="interactive" :scrollbar-fade="false" scrollbar-colors="var(--color-primary)">
            <div class="space-y-3 p-3 pe-5">
              <MText v-for="i in 20" :key="i" variant="body-small" color="on-surface-variant">Paragraph {{ i }}: one color, Material 3's opacities per state.</MText>
            </div>
          </MScrollable>
        </MCard>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="scrollableProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="scrollableEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Methods</h3>
    <TypesTable :types="exposed" />

    <ComponentPager current="MScrollable" />
  </div>
</template>
