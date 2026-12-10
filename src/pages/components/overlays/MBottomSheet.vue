<script setup lang="ts">
import { ref } from 'vue'
import { MBottomSheet, MButton, MConfirmDialog, MListItem, MTextField } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'

const bottomSheetProps: PropDef[] = [
  { name: 'modelValue', type: 'boolean', description: 'Open/closed state (v-model)' },
  { name: 'title', type: 'string', description: 'Sheet header title' },
  { name: 'maxHeight', type: 'string', default: "'60vh'", description: "Tallest the sheet gets, as a CSS length ('480px', '70dvh'); past it the content scrolls. With partial the default is the whole screen" },
  { name: 'partial', type: 'boolean | number', default: 'false', description: 'Opens a sheet taller than this share of the screen partially expanded (true = half, or a ratio like 0.4); dragging the handle or the content up expands it fully' },
  { name: 'expanded', type: 'boolean', default: 'false', description: 'Fully (true) or partially (false) expanded, with partial (v-model:expanded)' },
  { name: 'squareCornersWhenFull', type: 'boolean', default: 'false', description: "Squares the top corners while the expanded sheet fills the screen, as Android's views sheet does" },
  { name: 'safeArea', type: 'boolean', default: 'true', description: "Pads the sheet by the bottom and side safe areas and keeps the top one clear when it fills the screen (viewport-fit=cover, Capacitor)" },
  { name: 'modal', type: 'boolean', default: 'true', description: "Blocks the page behind a scrim, traps focus and locks its scroll. With false it's Compose's standalone BottomSheet: no scrim, the page stays usable, Escape still closes it" },
  { name: 'dismissOnScrim', type: 'boolean', default: 'true', description: 'Tapping the scrim closes the sheet (Compose: shouldDismissOnClickOutside)' },
  { name: 'dismissOnEscape', type: 'boolean', default: 'true', description: 'Escape (or a back gesture) closes the sheet, or first collapses an expanded one that has a partially expanded state (Compose: shouldDismissOnBackPress)' },
  { name: 'swipeEnabled', type: 'boolean', default: 'true', description: 'The sheet can be dragged by its handle and content (Compose: sheetGesturesEnabled); taps on the handle still work' },
  { name: 'handle', type: 'boolean', default: 'true', description: 'Shows the drag handle' },
  { name: 'confirmValueChange', type: "(value: 'hidden' | 'partial' | 'expanded') => boolean", description: 'Confirms or vetoes a change the user asks for (drag, handle, scrim, Escape, close button): return false and the sheet stays where it was' },
  { name: 'fullHeight', type: 'boolean', default: 'false', description: 'Deprecated: use max-height="92vh"' },
]

const bottomSheetEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'boolean', description: 'Emitted when the sheet closes (scrim click, drag-to-dismiss, Escape, the handle or the close button), unless confirmValueChange vetoes it — powers v-model' },
  { name: 'update:expanded', payload: 'boolean', description: 'Emitted when the sheet moves between partially and fully expanded (or closes) — powers v-model:expanded' },
]

const bottomSheetSlots: SlotDef[] = [
  { name: 'default', description: 'Sheet body content (scrollable)' },
  { name: 'actions', description: 'Footer action buttons, shown in a bordered strip below the content' },
  { name: 'handle', description: "Replaces the drag handle's pill (the 48px row around it still drags and toggles the sheet)" },
]

const sheetOpen = ref(false)
const sheetMaxHeight = ref(false)
const sheetPartial = ref(false)
const sheetPartialExpanded = ref(false)
const sheetActions = ref(false)
const sheetStack = ref(false)
const confirmDelete = ref(false)
const sheetLocked = ref(false)
const sheetDraft = ref(false)
const draftText = ref('')
const confirmDiscard = ref(false)
const sheetStandalone = ref(false)
// Asked on every change the user starts: closing with unsaved text asks first
function confirmDraft(value: string) {
  if (value !== 'hidden' || !draftText.value) return true
  confirmDiscard.value = true
  return false
}
</script>

<template>
  <div>
    <h1 class="mb-2 text-headline-large font-medium">MBottomSheet</h1>
    <p class="mb-8 text-body-large text-on-surface-variant">
      A sheet that slides up from the bottom of the screen, capped at a 640px max width and rounded top
      corners. Supports drag-to-dismiss via the handle bar, or tapping the scrim, and optionally a partially
      expanded state that expands to the full screen. A drag released more than 56px down, or flung faster than
      125px/s, moves to the next state, as Compose's ModalBottomSheet does; tapping the handle collapses or expands a
      partial sheet and dismisses one without that state. For a standard sheet that stays
      on screen without a scrim, use <RouterLink to="/components/overlays/mbottomsheetscaffold" class="text-primary underline">MBottomSheetScaffold</RouterLink>.
    </p>

    <ComponentDemo
      title="Basic Bottom Sheet"
      description="A sheet that slides up from the bottom. Supports drag-to-dismiss via the handle bar."
      :code="`<script setup>
const open = ref(false)
<\/script>

<template>
  <MButton @click=&quot;open = true&quot;>Open Sheet</MButton>
  <MBottomSheet v-model=&quot;open&quot; title=&quot;My Sheet&quot;>
    <p>Sheet content goes here.</p>
  </MBottomSheet>
</template>`"
    >
      <MButton @click="sheetOpen = true">Open Bottom Sheet</MButton>
      <MBottomSheet v-model="sheetOpen" title="Example Sheet">
        <p class="text-body-medium text-on-surface-variant">
          This is a basic bottom sheet. You can drag the handle bar at the top to dismiss it,
          or tap the scrim behind it.
        </p>
      </MBottomSheet>
    </ComponentDemo>

    <ComponentDemo
      title="Fixed Max Height"
      description="maxHeight caps the sheet at any CSS length; past it the content scrolls inside. Without it the cap is 60vh."
      :code="`<script setup>
const open = ref(false)
<\/script>

<template>
  <MButton @click=&quot;open = true&quot;>Open</MButton>
  <MBottomSheet v-model=&quot;open&quot; title=&quot;Fixed Height&quot; max-height=&quot;420px&quot;>
    <p>Scrollable content here...</p>
  </MBottomSheet>
</template>`"
    >
      <MButton variant="tonal" @click="sheetMaxHeight = true">Open 420px Sheet</MButton>
      <MBottomSheet v-model="sheetMaxHeight" title="Fixed Height" max-height="420px">
        <div class="space-y-4 text-body-medium text-on-surface-variant">
          <p>This sheet never grows past 420px; the content scrolls inside it.</p>
          <p v-for="n in 8" :key="n">
            Paragraph {{ n }} &mdash; Lorem ipsum dolor sit amet, consectetur adipiscing elit.
            Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
          </p>
        </div>
      </MBottomSheet>
    </ComponentDemo>

    <ComponentDemo
      title="Partially Expanded"
      description="With partial, a sheet taller than half the screen opens halfway. Drag the handle or the content up (or scroll the wheel, or tap the handle) to expand it to the full screen; the content scrolls once it's expanded, and dragging it down from the top collapses it again. squareCornersWhenFull squares the corners when it fills the screen."
      :code="`<script setup>
const open = ref(false)
const expanded = ref(false)
<\/script>

<template>
  <MButton @click=&quot;open = true&quot;>Open</MButton>
  <MBottomSheet
    v-model=&quot;open&quot;
    v-model:expanded=&quot;expanded&quot;
    title=&quot;Nearby places&quot;
    partial
    square-corners-when-full
  >
    <!-- long content -->
  </MBottomSheet>
</template>`"
    >
      <div class="flex flex-wrap items-center gap-3">
        <MButton variant="tonal" @click="sheetPartial = true">Open Partial Sheet</MButton>
        <span class="text-body-medium text-on-surface-variant">expanded: {{ sheetPartialExpanded }}</span>
      </div>
      <MBottomSheet v-model="sheetPartial" v-model:expanded="sheetPartialExpanded" title="Nearby places" partial square-corners-when-full>
        <div class="space-y-4 text-body-medium text-on-surface-variant">
          <p v-for="n in 16" :key="n">
            Place {{ n }} &mdash; Lorem ipsum dolor sit amet, consectetur adipiscing elit.
            Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
          </p>
        </div>
      </MBottomSheet>
    </ComponentDemo>

    <ComponentDemo
      title="Sheet with Actions"
      description="Use the actions slot to place footer buttons in the sheet."
      :code="`<script setup>
const open = ref(false)
<\/script>

<template>
  <MButton @click=&quot;open = true&quot;>Open</MButton>
  <MBottomSheet v-model=&quot;open&quot; title=&quot;Confirm Action&quot;>
    <p>Are you sure you want to proceed?</p>
    <template #actions>
      <MButton variant=&quot;text&quot; @click=&quot;open = false&quot;>Cancel</MButton>
      <MButton @click=&quot;open = false&quot;>Confirm</MButton>
    </template>
  </MBottomSheet>
</template>`"
    >
      <MButton variant="tonal" @click="sheetActions = true">Open Sheet with Actions</MButton>
      <MBottomSheet v-model="sheetActions" title="Confirm Action">
        <p class="text-body-medium text-on-surface-variant">
          Are you sure you want to proceed with this action?
        </p>
        <template #actions>
          <MButton variant="text" @click="sheetActions = false">Cancel</MButton>
          <MButton @click="sheetActions = false">Confirm</MButton>
        </template>
      </MBottomSheet>
    </ComponentDemo>

    <ComponentDemo
      title="Dialog from a Sheet"
      description="A dialog, menu or another sheet opened from a sheet goes on top of it: modal surfaces stack in the order they were opened, whatever their kind."
      :code="`<script setup>
const open = ref(false)
const confirm = ref(false)
<\/script>

<template>
  <MButton @click=&quot;open = true&quot;>Open</MButton>
  <MBottomSheet v-model=&quot;open&quot; title=&quot;Photo&quot;>
    <MListItem title=&quot;Delete&quot; icon=&quot;delete&quot; clickable @click=&quot;confirm = true&quot; />
  </MBottomSheet>
  <MConfirmDialog
    v-model=&quot;confirm&quot;
    title=&quot;Delete photo?&quot;
    message=&quot;It will be removed from all your devices.&quot;
    danger
    @confirm=&quot;confirm = false; open = false&quot;
  />
</template>`"
    >
      <MButton variant="tonal" @click="sheetStack = true">Open Sheet</MButton>
      <MBottomSheet v-model="sheetStack" title="Photo">
        <MListItem title="Share" icon="share" clickable @click="sheetStack = false" />
        <MListItem title="Delete" icon="delete" clickable @click="confirmDelete = true" />
      </MBottomSheet>
      <MConfirmDialog
        v-model="confirmDelete"
        title="Delete photo?"
        message="It will be removed from all your devices."
        danger
        @confirm="confirmDelete = false; sheetStack = false"
      />
    </ComponentDemo>

    <ComponentDemo
      title="Dismissal Controls"
      description="dismissOnScrim, dismissOnEscape and swipeEnabled turn off each way of closing, and handle hides the drag handle: this sheet only closes from its button. confirmValueChange vetoes a change instead, so you can ask first (type something, then try to close the second sheet)."
      :code="`<script setup>
const open = ref(false)
const text = ref('')
const askDiscard = ref(false)
function confirmChange(value) {
  if (value !== 'hidden' || !text.value) return true
  askDiscard.value = true
  return false
}
<\/script>

<template>
  <MBottomSheet
    v-model=&quot;locked&quot;
    title=&quot;Terms&quot;
    :dismiss-on-scrim=&quot;false&quot;
    :dismiss-on-escape=&quot;false&quot;
    :swipe-enabled=&quot;false&quot;
    :handle=&quot;false&quot;
  >
    ...
  </MBottomSheet>

  <MBottomSheet v-model=&quot;open&quot; title=&quot;Reply&quot; :confirm-value-change=&quot;confirmChange&quot;>
    <MTextField v-model=&quot;text&quot; label=&quot;Message&quot; />
  </MBottomSheet>
  <MConfirmDialog
    v-model=&quot;askDiscard&quot;
    title=&quot;Discard reply?&quot;
    @confirm=&quot;text = ''; askDiscard = false; open = false&quot;
  />
</template>`"
    >
      <div class="flex flex-wrap gap-3">
        <MButton variant="tonal" @click="sheetLocked = true">Open Locked Sheet</MButton>
        <MButton variant="tonal" @click="sheetDraft = true">Open Sheet that Asks</MButton>
      </div>
      <MBottomSheet
        v-model="sheetLocked"
        title="Terms"
        :dismiss-on-scrim="false"
        :dismiss-on-escape="false"
        :swipe-enabled="false"
        :handle="false"
      >
        <p class="text-body-medium text-on-surface-variant">
          The scrim, Escape and dragging don't close this sheet, and it has no handle: only the buttons below do.
        </p>
        <template #actions>
          <div class="flex justify-end gap-2">
            <MButton variant="text" @click="sheetLocked = false">Decline</MButton>
            <MButton @click="sheetLocked = false">Accept</MButton>
          </div>
        </template>
      </MBottomSheet>
      <MBottomSheet v-model="sheetDraft" title="Reply" :confirm-value-change="confirmDraft">
        <MTextField v-model="draftText" label="Message" />
      </MBottomSheet>
      <MConfirmDialog
        v-model="confirmDiscard"
        title="Discard reply?"
        message="What you typed will be lost."
        @confirm="draftText = ''; confirmDiscard = false; sheetDraft = false"
      />
    </ComponentDemo>

    <ComponentDemo
      title="Standalone (Non-modal) Sheet"
      description="With :modal=&quot;false&quot; the sheet has no scrim and doesn't trap focus or lock the scroll: the page behind stays usable while it's open (Compose's standalone BottomSheet). It still drags, and Escape still closes it. For a sheet that peeks out of a screen layout, see MBottomSheetScaffold."
      :code="`<MBottomSheet v-model=&quot;open&quot; title=&quot;Now playing&quot; :modal=&quot;false&quot;>
  ...
</MBottomSheet>`"
    >
      <MButton variant="tonal" @click="sheetStandalone = !sheetStandalone">{{ sheetStandalone ? 'Close' : 'Open' }} Standalone Sheet</MButton>
      <MBottomSheet v-model="sheetStandalone" title="Now playing" :modal="false" max-height="240px">
        <p class="text-body-medium text-on-surface-variant">
          The page behind this sheet still scrolls and takes clicks: try the button again to close it.
        </p>
      </MBottomSheet>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="bottomSheetProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="bottomSheetEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="bottomSheetSlots" />

    <ComponentPager current="MBottomSheet" />
  </div>
</template>
