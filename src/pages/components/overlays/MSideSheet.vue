<script setup lang="ts">
import { ref } from 'vue'
import { MSideSheet, MButton, MIcon } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const sideSheetProps: PropDef[] = [
  { name: 'modelValue', type: 'boolean', description: 'Open/closed state (v-model)' },
  { name: 'title', type: 'string', description: 'Sheet header title, ignored if the header slot is used' },
  { name: 'width', type: 'string', default: "'w-80'", description: 'Tailwind width class for the panel (capped at max-w-[90vw])' },
  { name: 'modal', type: 'boolean', default: 'true', description: "true: the modal side sheet, over the page with a scrim. false: the standard side sheet (MDC's Widget.Material3.SideSheet), in the page's layout beside the content, which gives it room as its width springs open (DefaultSpatial); surface color, no elevation, corners or scrim, and no focus trap, scroll lock, Escape or drag" },
  { name: 'closable', type: 'boolean', default: 'true', description: 'Shows the close button in the header' },
  { name: 'safeArea', type: 'boolean', default: 'true', description: 'Pads the panel by the end, top and bottom safe areas (viewport-fit=cover, Capacitor)' },
  { name: 'detached', type: 'boolean', default: 'false', description: 'Floats the sheet 16px from the screen edges with all four corners rounded (M3 detached side sheet)' },
  { name: 'dismissOnScrim', type: 'boolean', default: 'true', description: 'Tapping the scrim closes the sheet' },
  { name: 'dismissOnEscape', type: 'boolean', default: 'true', description: 'Escape (or a back gesture) closes the sheet' },
  { name: 'swipeEnabled', type: 'boolean', default: 'true', description: 'The sheet can be dragged closed: by touch or pen from anywhere on it, by mouse from its inner edge (so a mouse still selects text). Add data-sheet-no-drag to an element to keep drags on it its own' },
  { name: 'confirmValueChange', type: "(value: 'hidden' | 'expanded') => boolean", description: 'Confirms or vetoes a close the user asks for (drag, scrim, Escape, close button): return false and the sheet stays open' },
]

const sideSheetEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'boolean', description: 'Emitted when the sheet closes (scrim click, drag-to-dismiss, Escape, or the close button), unless confirmValueChange vetoes it — powers v-model' },
]

const sideSheetSlots: SlotDef[] = [
  { name: 'default', description: 'Sheet body content (scrollable)' },
  { name: 'header', description: 'Replaces the default title text entirely — the close button stays' },
  { name: 'actions', description: 'Footer action buttons, shown in a bordered strip below the content' },
]

const sideSheetOpen = ref(false)
const sideSheetWide = ref(false)
const sideSheetHeader = ref(false)
const sideSheetDetached = ref(false)
const sideSheetStandard = ref(true)
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MSideSheet</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A modal side sheet: a panel that slides in from the end edge of the screen (the right, or the left in a
        right-to-left page), with 16px corners on its inner edge. A finger or pen drags it closed from anywhere on
        it, as Android's side sheet does, and a mouse from its inner edge (released past half its width, or flung faster than 500px/s), or tapping the scrim. Compose has no side sheet,
        so its tokens and thresholds follow Material Components for Android.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Basic Side Sheet"
      description="A panel that slides in from the right. Swipe it closed with a finger from anywhere on it, or drag its left edge with a mouse."
      :code="`<MButton @click=&quot;open = true&quot;>Open Side Sheet</MButton>
<MSideSheet v-model=&quot;open&quot; title=&quot;Details&quot;>
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>
    This is a basic side sheet that slides in from the right side of the screen.
    Swipe it to the right to dismiss it (with a mouse, from its left edge).
  </p>
</MSideSheet>`"
      :script="`import { ref } from 'vue'
import { MButton, MSideSheet } from '@m3ui-vue/m3ui-vue'

const open = ref(false)`"
    >
      <MButton @click="sideSheetOpen = true">Open Side Sheet</MButton>
      <MSideSheet v-model="sideSheetOpen" title="Details">
        <p class="text-body-medium text-on-surface-variant">
          This is a basic side sheet that slides in from the right side of the screen.
          Swipe it to the right to dismiss it (with a mouse, from its left edge).
        </p>
      </MSideSheet>
    </ComponentDemo>

    <ComponentDemo
      title="Wide Side Sheet with Form"
      description="Use the width prop to control the panel width. Supports actions and custom header slots."
      :code="`<MButton variant=&quot;tonal&quot; @click=&quot;open = true&quot;>Open Wide Sheet</MButton>
<MSideSheet v-model=&quot;open&quot; title=&quot;Edit Profile&quot; width=&quot;w-96&quot;>
  <div class=&quot;space-y-4 text-body-medium text-on-surface-variant&quot;>
    <p>This side sheet uses a wider panel (w-96) and includes action buttons in the footer.</p>
    <p>You could place form fields, settings, or any detailed content here.</p>
  </div>
  <template #actions>
    <MButton variant=&quot;text&quot; @click=&quot;open = false&quot;>Cancel</MButton>
    <MButton @click=&quot;open = false&quot;>Save</MButton>
  </template>
</MSideSheet>`"
      :script="`import { ref } from 'vue'
import { MButton, MSideSheet } from '@m3ui-vue/m3ui-vue'

const open = ref(false)`"
    >
      <MButton variant="tonal" @click="sideSheetWide = true">Open Wide Sheet</MButton>
      <MSideSheet v-model="sideSheetWide" title="Edit Profile" width="w-96">
        <div class="space-y-4 text-body-medium text-on-surface-variant">
          <p>This side sheet uses a wider panel (w-96) and includes action buttons in the footer.</p>
          <p>You could place form fields, settings, or any detailed content here.</p>
        </div>
        <template #actions>
          <MButton variant="text" @click="sideSheetWide = false">Cancel</MButton>
          <MButton @click="sideSheetWide = false">Save</MButton>
        </template>
      </MSideSheet>
    </ComponentDemo>

    <ComponentDemo
      title="Custom Header"
      description="Use the header slot to replace the title text entirely — the close button is still rendered alongside it."
      :code="`<MButton variant=&quot;tonal&quot; @click=&quot;open = true&quot;>Open Sheet with Custom Header</MButton>
<MSideSheet v-model=&quot;open&quot;>
  <template #header>
    <div class=&quot;flex items-center gap-2 text-on-surface&quot;>
      <MIcon name=&quot;filter_list&quot; :size=&quot;20&quot; />
      <span class=&quot;text-title-large&quot;>Filters</span>
    </div>
  </template>
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>
    The header slot replaces the default title text — useful when you need an icon or
    other rich content next to the title.
  </p>
</MSideSheet>`"
      :script="`import { ref } from 'vue'
import { MButton, MSideSheet, MIcon } from '@m3ui-vue/m3ui-vue'

const open = ref(false)`"
    >
      <MButton variant="tonal" @click="sideSheetHeader = true">Open Sheet with Custom Header</MButton>
      <MSideSheet v-model="sideSheetHeader">
        <template #header>
          <div class="flex items-center gap-2 text-on-surface">
            <MIcon name="filter_list" :size="20" />
            <span class="text-title-large">Filters</span>
          </div>
        </template>
        <p class="text-body-medium text-on-surface-variant">
          The header slot replaces the default title text — useful when you need an icon or
          other rich content next to the title.
        </p>
      </MSideSheet>
    </ComponentDemo>

    <ComponentDemo
      title="Detached"
      description="detached floats the sheet 16px from the screen edges with all four corners rounded."
      :code="`<MButton variant=&quot;tonal&quot; @click=&quot;open = true&quot;>Open Detached Sheet</MButton>
<MSideSheet v-model=&quot;open&quot; title=&quot;Details&quot; detached>
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>
    A detached side sheet keeps a 16px margin from the edges of the screen.
  </p>
</MSideSheet>`"
      :script="`import { ref } from 'vue'
import { MButton, MSideSheet } from '@m3ui-vue/m3ui-vue'

const open = ref(false)`"
    >
      <MButton variant="tonal" @click="sideSheetDetached = true">Open Detached Sheet</MButton>
      <MSideSheet v-model="sideSheetDetached" title="Details" detached>
        <p class="text-body-medium text-on-surface-variant">
          A detached side sheet keeps a 16px margin from the edges of the screen.
        </p>
      </MSideSheet>
    </ComponentDemo>

    <ComponentDemo
      title="Standard side sheet"
      description="With :modal=&quot;false&quot; the sheet sits in the layout beside the content, which makes room for it as it opens, and the page stays usable: M3's standard side sheet, in surface with no scrim or elevation."
      :code="`<div class=&quot;flex h-80&quot;>
  <div class=&quot;min-w-0 flex-1 p-4&quot;>
    <MButton variant=&quot;tonal&quot; @click=&quot;open = !open&quot;>Toggle filters</MButton>
  </div>
  <MSideSheet v-model=&quot;open&quot; :modal=&quot;false&quot; title=&quot;Filters&quot; width=&quot;w-64&quot;>
    <p class=&quot;text-body-medium text-on-surface-variant&quot;>Filters for the list beside them.</p>
  </MSideSheet>
</div>`"
      :script="`import { ref } from 'vue'
import { MButton, MSideSheet } from '@m3ui-vue/m3ui-vue'

const open = ref(true)`"
    >
      <div class="flex h-80 w-full overflow-hidden rounded-xl border border-outline-variant">
        <div class="min-w-0 flex-1 bg-surface-container-low p-4">
          <MButton variant="tonal" @click="sideSheetStandard = !sideSheetStandard">Toggle filters</MButton>
          <p class="mt-4 text-body-medium text-on-surface-variant">The content narrows as the sheet opens beside it.</p>
        </div>
        <MSideSheet v-model="sideSheetStandard" :modal="false" title="Filters" width="w-64" :safe-area="false">
          <p class="text-body-medium text-on-surface-variant">Filters for the list beside them.</p>
        </MSideSheet>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="sideSheetProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="sideSheetEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="sideSheetSlots" />

    <ComponentPager current="MSideSheet" />
  </div>
</template>
