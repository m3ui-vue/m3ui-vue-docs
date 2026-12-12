<script setup lang="ts">
import { MCard, MAvatar, MButton } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import { ref } from 'vue'
import PageHeader from '@/components/PageHeader.vue'

const cardProps: PropDef[] = [
  { name: 'variant', type: "'elevated' | 'filled' | 'outlined'", default: "'elevated'", description: 'Card surface style' },
  { name: 'elevated', type: 'boolean', default: 'false', description: "Shortcut that forces the elevated variant regardless of variant — true is equivalent to variant='elevated'" },
  { name: 'clickable', type: 'boolean', default: 'false', description: 'Makes the card an interactive element — hover/press elevation (varies by variant per M3), a focus ring/border on keyboard focus, and reachable/activatable via Tab + Enter/Space, not just mouse. Controls inside it (buttons, links, fields, data-card-action) keep their own clicks' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disabled visual state (own per-variant color, not just a dimmed one, and content at 38%) and, when combined with clickable, blocks interaction entirely' },
  { name: 'dragged', type: 'boolean', default: 'false', description: "Dragged state (M3 DraggedContainerElevation: elevated Level 4, filled/outlined Level 3, plus the 16% dragged state layer). Set it while your drag code moves the card, e.g. from MDragDropList's dragging" },
  { name: 'shape', type: "'none' | 'extra-small' | 'small' | 'medium' | 'large' | 'large-increased' | 'extra-large' | 'extra-large-increased' | 'extra-extra-large' | 'full' | CSS radius", default: "'medium'", description: "Corner shape, as Compose's shape parameter: a step of the M3 shape scale (medium 12px is the spec's card shape; large 16, large-increased 20, extra-large 28, extra-large-increased 32, extra-extra-large 48 for expressive layouts; extra-small 4, small 8, none, full) or any CSS border-radius ('24px')" },
  { name: 'containerColor', type: 'string', description: "Container color, as Compose's CardDefaults.cardColors(containerColor): an M3 role or any CSS color. A disabled card keeps its spec color" },
  { name: 'contentColor', type: 'string', description: "Content color (text, and icon buttons inside): an M3 role or any CSS color. Defaults to the role meant for containerColor (on-primary-container on primary-container)" },
  { name: 'image', type: 'string', description: 'URL for a full-bleed header image' },
  { name: 'imageAlt', type: 'string', description: 'Alt text for the header image' },
  { name: 'imageHeight', type: 'string', default: "'h-48'", description: 'Tailwind height class for the image' },
  { name: 'title', type: 'string', description: 'Card title text' },
  { name: 'subtitle', type: 'string', description: 'Supporting text below the title' },
]

const cardSlots: SlotDef[] = [
  { name: '#default', description: 'Main content area (raw, no wrapper)' },
  { name: '#header', description: 'Custom header content (overrides title/subtitle props)' },
  { name: '#media', description: 'Custom media content (alternative to the image prop)' },
  { name: '#actions', description: 'Bottom action buttons (flex row, right-aligned)' },
]

const cardEvents: EventDef[] = [
  { name: 'click', payload: 'MouseEvent', description: 'A click on the card. On a clickable card, clicks on a control inside it (a button, link, field, or anything marked data-card-action) don\'t count: that control handles its own, as in Compose' },
]

const draggedCard = ref(false)
const lastAction = ref('none')
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MCard</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A flexible surface for grouping related content — three variants following the M3 elevation system,
        with optional header image, structured title/subtitle, and action buttons.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Variants"
      description="Three card surface styles following the M3 elevation system."
      :code="`<template>
  <div class=&quot;grid w-full gap-4 sm:grid-cols-3&quot;>
    <MCard variant=&quot;elevated&quot; class=&quot;p-6&quot;>
      <h3 class=&quot;text-title-medium font-medium&quot;>Elevated</h3>
      <p class=&quot;mt-1 text-body-medium text-on-surface-variant&quot;>Shadow-based elevation</p>
    </MCard>
    <MCard variant=&quot;filled&quot; class=&quot;p-6&quot;>
      <h3 class=&quot;text-title-medium font-medium&quot;>Filled</h3>
      <p class=&quot;mt-1 text-body-medium text-on-surface-variant&quot;>Tinted background</p>
    </MCard>
    <MCard variant=&quot;outlined&quot; class=&quot;p-6&quot;>
      <h3 class=&quot;text-title-medium font-medium&quot;>Outlined</h3>
      <p class=&quot;mt-1 text-body-medium text-on-surface-variant&quot;>Border-based</p>
    </MCard>
  </div>
</template>`"
      :script="`import { MCard } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-3">
        <MCard variant="elevated" class="p-6">
          <h3 class="text-title-medium font-medium">Elevated</h3>
          <p class="mt-1 text-body-medium text-on-surface-variant">Shadow-based elevation</p>
        </MCard>
        <MCard variant="filled" class="p-6">
          <h3 class="text-title-medium font-medium">Filled</h3>
          <p class="mt-1 text-body-medium text-on-surface-variant">Tinted background</p>
        </MCard>
        <MCard variant="outlined" class="p-6">
          <h3 class="text-title-medium font-medium">Outlined</h3>
          <p class="mt-1 text-body-medium text-on-surface-variant">Border-based</p>
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Clickable"
      description="Cards with hover/press elevation (varies by variant, per M3 Compose: elevated lifts to Level 2 on hover, filled to Level 1, outlined stays flat) plus an M3 state layer (8% hover, 10% on keyboard focus and press), same as MButton/MListItem. Also Tab-focusable and activatable with Enter/Space, with a focus ring (or border color, for outlined) on keyboard focus — try tabbing to one instead of clicking."
      :code="`<template>
  <div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
    <MCard :clickable=&quot;true&quot; class=&quot;p-6&quot;>
      <h3 class=&quot;text-title-medium font-medium&quot;>Clickable elevated</h3>
      <p class=&quot;mt-1 text-body-medium text-on-surface-variant&quot;>Hover/press to see the elevation change + state layer</p>
    </MCard>
    <MCard :clickable=&quot;true&quot; variant=&quot;outlined&quot; class=&quot;p-6&quot;>
      <h3 class=&quot;text-title-medium font-medium&quot;>Clickable outlined</h3>
      <p class=&quot;mt-1 text-body-medium text-on-surface-variant&quot;>No shadow on hover (M3), only the state layer</p>
    </MCard>
  </div>
</template>`"
      :script="`import { MCard } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MCard :clickable="true" class="p-6">
          <h3 class="text-title-medium font-medium">Clickable elevated</h3>
          <p class="mt-1 text-body-medium text-on-surface-variant">Hover/press to see the elevation change + state layer</p>
        </MCard>
        <MCard :clickable="true" variant="outlined" class="p-6">
          <h3 class="text-title-medium font-medium">Clickable outlined</h3>
          <p class="mt-1 text-body-medium text-on-surface-variant">No shadow on hover (M3), only the state layer</p>
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Clickable with actions inside"
      description="A whole card that opens something, with its own buttons. Pressing or clicking a button (or a link, a field, or anything marked data-card-action) doesn't press or click the card; Enter on a focused button activates the button, not the card."
      :code="`<template>
  <div class=&quot;flex w-full flex-col gap-3&quot;>
    <MCard clickable title=&quot;Mountain cabin&quot; subtitle=&quot;2 guests · 1 bedroom&quot; class=&quot;w-72&quot; @click=&quot;lastAction = 'Card opened'&quot;>
      <template #actions>
        <MButton variant=&quot;text&quot; @click=&quot;lastAction = 'Shared'&quot;>Share</MButton>
        <MButton variant=&quot;tonal&quot; @click=&quot;lastAction = 'Booked'&quot;>Book</MButton>
      </template>
    </MCard>
    <p class=&quot;text-body-medium text-on-surface-variant&quot;>Last action: {{ lastAction }}</p>
  </div>
</template>`"
      :script="`import { ref } from 'vue'
import { MCard, MButton } from '@m3ui-vue/m3ui-vue'

const lastAction = ref('none')`"
    >
      <div class="flex w-full flex-col gap-3">
        <MCard clickable title="Mountain cabin" subtitle="2 guests · 1 bedroom" class="w-72" @click="lastAction = 'Card opened'">
          <template #actions>
            <MButton variant="text" @click="lastAction = 'Shared'">Share</MButton>
            <MButton variant="tonal" @click="lastAction = 'Booked'">Book</MButton>
          </template>
        </MCard>
        <p class="text-body-medium text-on-surface-variant">Last action: {{ lastAction }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Dragged"
      description="The M3 dragged state: elevated lifts to Level 4, filled and outlined to Level 3, with the 16% dragged state layer. MCard doesn't drag by itself: set dragged from your drag code (e.g. MDragDropList's dragging slot value)."
      :code="`<template>
  <div class=&quot;flex w-full flex-col gap-4&quot;>
    <MButton variant=&quot;tonal&quot; class=&quot;self-start&quot; @click=&quot;draggedCard = !draggedCard&quot;>{{ draggedCard ? 'Drop' : 'Lift' }}</MButton>
    <div class=&quot;grid w-full gap-4 sm:grid-cols-3&quot;>
      <MCard variant=&quot;elevated&quot; :dragged=&quot;draggedCard&quot; class=&quot;p-6&quot;>Elevated</MCard>
      <MCard variant=&quot;filled&quot; :dragged=&quot;draggedCard&quot; class=&quot;p-6&quot;>Filled</MCard>
      <MCard variant=&quot;outlined&quot; :dragged=&quot;draggedCard&quot; class=&quot;p-6&quot;>Outlined</MCard>
    </div>
  </div>
</template>`"
      :script="`import { ref } from 'vue'
import { MCard, MButton } from '@m3ui-vue/m3ui-vue'

const draggedCard = ref(false)`"
    >
      <div class="flex w-full flex-col gap-4">
        <MButton variant="tonal" class="self-start" @click="draggedCard = !draggedCard">{{ draggedCard ? 'Drop' : 'Lift' }}</MButton>
        <div class="grid w-full gap-4 sm:grid-cols-3">
          <MCard variant="elevated" :dragged="draggedCard" class="p-6">Elevated</MCard>
          <MCard variant="filled" :dragged="draggedCard" class="p-6">Filled</MCard>
          <MCard variant="outlined" :dragged="draggedCard" class="p-6">Outlined</MCard>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Disabled"
      description="The disabled prop uses each variant's own M3 disabled color, opaque as in Compose (elevated swaps to plain surface and keeps its Level 1 shadow, filled to surface-variant at 38% over its own container, outlined dims only its border), with the content at 38% — and, combined with clickable, blocks all interaction (mouse, keyboard focus, and the hover/press state layer)."
      :code="`<template>
  <div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
    <MCard variant=&quot;elevated&quot; disabled class=&quot;p-6&quot;>
      <h3 class=&quot;text-title-medium font-medium&quot;>Disabled elevated</h3>
      <p class=&quot;mt-1 text-body-medium&quot;>Plain surface, keeps its Level 1 shadow</p>
    </MCard>
    <MCard variant=&quot;filled&quot; disabled class=&quot;p-6&quot;>
      <h3 class=&quot;text-title-medium font-medium&quot;>Disabled filled</h3>
      <p class=&quot;mt-1 text-body-medium&quot;>Surface-variant at 38% over its container</p>
    </MCard>
    <MCard variant=&quot;outlined&quot; disabled class=&quot;p-6&quot;>
      <h3 class=&quot;text-title-medium font-medium&quot;>Disabled outlined</h3>
      <p class=&quot;mt-1 text-body-medium&quot;>Background stays put, only the border dims (12%)</p>
    </MCard>
    <MCard variant=&quot;elevated&quot; :clickable=&quot;true&quot; disabled class=&quot;p-6&quot;>
      <h3 class=&quot;text-title-medium font-medium&quot;>Disabled + clickable</h3>
      <p class=&quot;mt-1 text-body-medium&quot;>No hover, press, or keyboard focus at all</p>
    </MCard>
  </div>
</template>`"
      :script="`import { MCard } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MCard variant="elevated" disabled class="p-6">
          <h3 class="text-title-medium font-medium">Disabled elevated</h3>
          <p class="mt-1 text-body-medium">Plain surface, keeps its Level 1 shadow</p>
        </MCard>
        <MCard variant="filled" disabled class="p-6">
          <h3 class="text-title-medium font-medium">Disabled filled</h3>
          <p class="mt-1 text-body-medium">Surface-variant at 38% over its container</p>
        </MCard>
        <MCard variant="outlined" disabled class="p-6">
          <h3 class="text-title-medium font-medium">Disabled outlined</h3>
          <p class="mt-1 text-body-medium">Background stays put, only the border dims (12%)</p>
        </MCard>
        <MCard variant="elevated" :clickable="true" disabled class="p-6">
          <h3 class="text-title-medium font-medium">Disabled + clickable</h3>
          <p class="mt-1 text-body-medium">No hover, press, or keyboard focus at all</p>
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Shape"
      description="shape picks a step of the M3 shape scale (Compose's shape parameter). medium (12px) is the spec's card shape and the default; the larger steps, including M3 Expressive's increased ones, suit hero and feature cards. Any CSS radius works too."
      :code="`<template>
  <div class=&quot;grid w-full gap-4 sm:grid-cols-3&quot;>
    <MCard variant=&quot;filled&quot; class=&quot;p-6&quot;>medium (default)</MCard>
    <MCard variant=&quot;filled&quot; shape=&quot;large&quot; class=&quot;p-6&quot;>large</MCard>
    <MCard variant=&quot;filled&quot; shape=&quot;large-increased&quot; class=&quot;p-6&quot;>large-increased</MCard>
    <MCard variant=&quot;filled&quot; shape=&quot;extra-large&quot; class=&quot;p-6&quot;>extra-large</MCard>
    <MCard variant=&quot;filled&quot; shape=&quot;extra-large-increased&quot; class=&quot;p-6&quot;>extra-large-increased</MCard>
    <MCard variant=&quot;filled&quot; shape=&quot;extra-extra-large&quot; class=&quot;p-6&quot;>extra-extra-large</MCard>
  </div>
</template>`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-3">
        <MCard variant="filled" class="p-6"><p class="text-title-medium font-medium">medium</p><p class="text-body-medium text-on-surface-variant">12px, the default</p></MCard>
        <MCard variant="filled" shape="large" class="p-6"><p class="text-title-medium font-medium">large</p><p class="text-body-medium text-on-surface-variant">16px</p></MCard>
        <MCard variant="filled" shape="large-increased" class="p-6"><p class="text-title-medium font-medium">large-increased</p><p class="text-body-medium text-on-surface-variant">20px</p></MCard>
        <MCard variant="filled" shape="extra-large" class="p-6"><p class="text-title-medium font-medium">extra-large</p><p class="text-body-medium text-on-surface-variant">28px</p></MCard>
        <MCard variant="filled" shape="extra-large-increased" class="p-6"><p class="text-title-medium font-medium">extra-large-increased</p><p class="text-body-medium text-on-surface-variant">32px</p></MCard>
        <MCard variant="filled" shape="extra-extra-large" class="p-6"><p class="text-title-medium font-medium">extra-extra-large</p><p class="text-body-medium text-on-surface-variant">48px</p></MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Container color"
      description="containerColor and contentColor, as Compose's CardDefaults.cardColors(): an M3 role or any CSS color. The content color follows the container's role on its own (on-primary-container on primary-container), and icon buttons inside pick it up."
      :code="`<template>
  <div class=&quot;grid w-full gap-4 sm:grid-cols-3&quot;>
    <MCard variant=&quot;filled&quot; container-color=&quot;primary-container&quot; shape=&quot;extra-large&quot; class=&quot;p-6&quot;>…</MCard>
    <MCard variant=&quot;filled&quot; container-color=&quot;tertiary-container&quot; shape=&quot;extra-large&quot; class=&quot;p-6&quot;>…</MCard>
    <MCard container-color=&quot;#1b1b2f&quot; content-color=&quot;#ffffff&quot; shape=&quot;extra-large&quot; class=&quot;p-6&quot;>…</MCard>
  </div>
</template>`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-3">
        <MCard variant="filled" container-color="primary-container" shape="extra-large" class="p-6">
          <h3 class="text-title-medium font-medium">Primary container</h3>
          <p class="mt-1 text-body-medium">Content follows on-primary-container</p>
        </MCard>
        <MCard variant="filled" container-color="tertiary-container" shape="extra-large" class="p-6">
          <h3 class="text-title-medium font-medium">Tertiary container</h3>
          <p class="mt-1 text-body-medium">Content follows on-tertiary-container</p>
        </MCard>
        <MCard container-color="#1b1b2f" content-color="#ffffff" shape="extra-large" class="p-6">
          <h3 class="text-title-medium font-medium">Any CSS color</h3>
          <p class="mt-1 text-body-medium">With contentColor set by hand</p>
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="With Image"
      description="Full-bleed header image via the image prop or media slot."
      :code="`<template>
  <div class=&quot;flex flex-wrap gap-4&quot;>
    <MCard image=&quot;https://picsum.photos/seed/m3ui-a/400/200&quot; image-alt=&quot;Photo&quot; class=&quot;w-72&quot;>
      <div class=&quot;p-4&quot;>
        <h3 class=&quot;text-title-medium font-medium&quot;>Mountain View</h3>
        <p class=&quot;mt-1 text-body-medium text-on-surface-variant&quot;>A beautiful landscape</p>
      </div>
    </MCard>
    <MCard image=&quot;https://picsum.photos/seed/m3ui-b/400/200&quot; image-alt=&quot;Photo&quot; variant=&quot;outlined&quot; class=&quot;w-72&quot;>
      <div class=&quot;p-4&quot;>
        <h3 class=&quot;text-title-medium font-medium&quot;>Ocean Breeze</h3>
        <p class=&quot;mt-1 text-body-medium text-on-surface-variant&quot;>Outlined variant with image</p>
      </div>
    </MCard>
  </div>
</template>`"
      :script="`import { MCard } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="flex flex-wrap gap-4">
        <MCard image="https://picsum.photos/seed/m3ui-a/400/200" image-alt="Photo" class="w-72">
          <div class="p-4">
            <h3 class="text-title-medium font-medium">Mountain View</h3>
            <p class="mt-1 text-body-medium text-on-surface-variant">A beautiful landscape</p>
          </div>
        </MCard>
        <MCard image="https://picsum.photos/seed/m3ui-b/400/200" image-alt="Photo" variant="outlined" class="w-72">
          <div class="p-4">
            <h3 class="text-title-medium font-medium">Ocean Breeze</h3>
            <p class="mt-1 text-body-medium text-on-surface-variant">Outlined variant with image</p>
          </div>
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Title & Subtitle"
      description="Use the title and subtitle props for structured text headers."
      :code="`<template>
  <div class=&quot;flex flex-wrap gap-4&quot;>
    <MCard title=&quot;Card Title&quot; subtitle=&quot;Supporting text goes here&quot; class=&quot;w-72&quot;>
      <p class=&quot;px-4 pb-4 text-body-medium text-on-surface-variant&quot;>
        Card content using title and subtitle props for a structured layout.
      </p>
    </MCard>
    <MCard title=&quot;Title Only&quot; class=&quot;w-72&quot;>
      <p class=&quot;px-4 pb-4 text-body-medium text-on-surface-variant&quot;>
        A card with just a title, no subtitle.
      </p>
    </MCard>
  </div>
</template>`"
      :script="`import { MCard } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="flex flex-wrap gap-4">
        <MCard title="Card Title" subtitle="Supporting text goes here" class="w-72">
          <p class="px-4 pb-4 text-body-medium text-on-surface-variant">
            Card content using title and subtitle props for a structured layout.
          </p>
        </MCard>
        <MCard title="Title Only" class="w-72">
          <p class="px-4 pb-4 text-body-medium text-on-surface-variant">
            A card with just a title, no subtitle.
          </p>
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Header Slot"
      description="Use the #header slot for custom layouts like an avatar with text."
      :code="`<template>
  <div class=&quot;flex flex-wrap gap-4&quot;>
    <MCard class=&quot;w-72&quot;>
      <template #header>
        <div class=&quot;flex items-center gap-3&quot;>
          <MAvatar name=&quot;Alice Brown&quot; :size=&quot;40&quot; />
          <div>
            <h3 class=&quot;text-title-medium font-medium&quot;>Alice Brown</h3>
            <p class=&quot;text-body-small text-on-surface-variant&quot;>Product Designer</p>
          </div>
        </div>
      </template>
      <p class=&quot;px-4 pb-4 text-body-medium text-on-surface-variant&quot;>
        Custom header with avatar and role information.
      </p>
    </MCard>
    <MCard variant=&quot;outlined&quot; class=&quot;w-72&quot;>
      <template #header>
        <div class=&quot;flex items-center gap-3&quot;>
          <MAvatar name=&quot;Carlos Diaz&quot; :size=&quot;40&quot; />
          <div>
            <h3 class=&quot;text-title-medium font-medium&quot;>Carlos Diaz</h3>
            <p class=&quot;text-body-small text-on-surface-variant&quot;>Engineer</p>
          </div>
        </div>
      </template>
      <p class=&quot;px-4 pb-4 text-body-medium text-on-surface-variant&quot;>
        Outlined variant with custom header slot.
      </p>
    </MCard>
  </div>
</template>`"
      :script="`import { MCard, MAvatar } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="flex flex-wrap gap-4">
        <MCard class="w-72">
          <template #header>
            <div class="flex items-center gap-3">
              <MAvatar name="Alice Brown" :size="40" />
              <div>
                <h3 class="text-title-medium font-medium">Alice Brown</h3>
                <p class="text-body-small text-on-surface-variant">Product Designer</p>
              </div>
            </div>
          </template>
          <p class="px-4 pb-4 text-body-medium text-on-surface-variant">
            Custom header with avatar and role information.
          </p>
        </MCard>
        <MCard variant="outlined" class="w-72">
          <template #header>
            <div class="flex items-center gap-3">
              <MAvatar name="Carlos Diaz" :size="40" />
              <div>
                <h3 class="text-title-medium font-medium">Carlos Diaz</h3>
                <p class="text-body-small text-on-surface-variant">Engineer</p>
              </div>
            </div>
          </template>
          <p class="px-4 pb-4 text-body-medium text-on-surface-variant">
            Outlined variant with custom header slot.
          </p>
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Actions"
      description="Use the #actions slot for bottom-aligned buttons."
      :code="`<template>
  <div class=&quot;flex flex-wrap gap-4&quot;>
    <MCard title=&quot;Confirm Action&quot; subtitle=&quot;This action cannot be undone.&quot; class=&quot;w-72&quot;>
      <p class=&quot;px-4 pb-2 text-body-medium text-on-surface-variant&quot;>
        Are you sure you want to proceed?
      </p>
      <template #actions>
        <MButton variant=&quot;text&quot;>Cancel</MButton>
        <MButton>Confirm</MButton>
      </template>
    </MCard>
  </div>
</template>`"
      :script="`import { MCard, MButton } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="flex flex-wrap gap-4">
        <MCard title="Confirm Action" subtitle="This action cannot be undone." class="w-72">
          <p class="px-4 pb-2 text-body-medium text-on-surface-variant">
            Are you sure you want to proceed?
          </p>
          <template #actions>
            <MButton variant="text">Cancel</MButton>
            <MButton>Confirm</MButton>
          </template>
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Complete Card"
      description="Image, title, subtitle, content, and action buttons combined."
      :code="`<template>
  <div class=&quot;flex flex-wrap gap-4&quot;>
    <MCard
      image=&quot;https://picsum.photos/seed/m3ui-card/400/200&quot;
      image-alt=&quot;Mountain landscape&quot;
      title=&quot;Mountain Adventure&quot;
      subtitle=&quot;Explore the great outdoors&quot;
      class=&quot;w-72&quot;
    >
      <p class=&quot;px-4 pb-2 text-body-medium text-on-surface-variant&quot;>
        An unforgettable hiking experience through scenic mountain trails.
      </p>
      <template #actions>
        <MButton variant=&quot;text&quot;>Learn More</MButton>
        <MButton>Book Now</MButton>
      </template>
    </MCard>
    <MCard
      image=&quot;https://picsum.photos/seed/m3ui-card2/400/200&quot;
      image-alt=&quot;Ocean view&quot;
      title=&quot;Beach Getaway&quot;
      subtitle=&quot;Relax by the sea&quot;
      variant=&quot;outlined&quot;
      class=&quot;w-72&quot;
    >
      <p class=&quot;px-4 pb-2 text-body-medium text-on-surface-variant&quot;>
        A perfect weekend escape with sun, sand, and waves.
      </p>
      <template #actions>
        <MButton variant=&quot;text&quot;>Details</MButton>
        <MButton variant=&quot;tonal&quot;>Reserve</MButton>
      </template>
    </MCard>
  </div>
</template>`"
      :script="`import { MCard, MButton } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="flex flex-wrap gap-4">
        <MCard
          image="https://picsum.photos/seed/m3ui-card/400/200"
          image-alt="Mountain landscape"
          title="Mountain Adventure"
          subtitle="Explore the great outdoors"
          class="w-72"
        >
          <p class="px-4 pb-2 text-body-medium text-on-surface-variant">
            An unforgettable hiking experience through scenic mountain trails.
          </p>
          <template #actions>
            <MButton variant="text">Learn More</MButton>
            <MButton>Book Now</MButton>
          </template>
        </MCard>
        <MCard
          image="https://picsum.photos/seed/m3ui-card2/400/200"
          image-alt="Ocean view"
          title="Beach Getaway"
          subtitle="Relax by the sea"
          variant="outlined"
          class="w-72"
        >
          <p class="px-4 pb-2 text-body-medium text-on-surface-variant">
            A perfect weekend escape with sun, sand, and waves.
          </p>
          <template #actions>
            <MButton variant="text">Details</MButton>
            <MButton variant="tonal">Reserve</MButton>
          </template>
        </MCard>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="cardProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="cardSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="cardEvents" />

    <ComponentPager current="MCard" />
  </div>
</template>
