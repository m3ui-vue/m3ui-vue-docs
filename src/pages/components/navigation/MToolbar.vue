<script setup lang="ts">
import { computed, ref } from 'vue'
import { MToolbar, MIconButton, MButton, MDivider, MFab, MTextField, MAppBarRow } from '@m3ui-vue/m3ui-vue'
import type { AppBarRowItem } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const toolbarProps: PropDef[] = [
  { name: 'variant', type: "'docked' | 'floating'", default: "'docked'", description: "Docked (edge-attached, full width/height: M3's docked toolbar, Compose's FlexibleBottomAppBar) or floating (rounded pill: Compose's Horizontal/VerticalFloatingToolbar)" },
  { name: 'orientation', type: "'horizontal' | 'vertical'", default: "'horizontal'", description: 'Layout direction' },
  { name: 'color', type: "'surface' | 'primary' | 'secondary' | 'tertiary'", default: "'surface'", description: "Background color scheme: surface is M3's standard toolbar (surfaceContainer), primary the vibrant one (primaryContainer); secondary and tertiary are extras, not in M3" },
  { name: 'fabPosition', type: "'start' | 'end' | 'none'", default: "'none'", description: 'Where the #fab slot renders relative to the toolbar body' },
  { name: 'align', type: "'start' | 'center' | 'end' | 'between' | 'fixed'", default: "'between' (docked), 'center' (floating)", description: "Item alignment along the main axis. between is the docked toolbar's default arrangement in Compose (FlexibleHorizontalArrangement); fixed its other one: centered, 32px between the items' 48px boxes (40px between icon buttons). start and end are extras. Items sit side by side with no gap: icon buttons are 48px apart through their minimum interactive size" },
  { name: 'divider', type: 'boolean', default: 'false', description: "Draw a divider line along a docked toolbar's inner edge (the look before 2.0.0; M3's docked toolbar has none)" },
  { name: 'safeArea', type: 'boolean', default: 'false', description: "Pad a horizontal docked toolbar by the bottom and side safe areas (gesture bar, notch), as Compose's windowInsets does, for one at the bottom of the screen" },
  { name: 'expanded (v-model)', type: 'boolean', default: 'true', description: 'A floating toolbar\'s state. Collapsed, a toolbar with a FAB shows only the FAB (which grows to 80px) and one without shows only its center, closing #leading and #trailing. What it hides is out of reach for keyboard and screen readers. While keyboard focus is inside it shows expanded whatever expanded says (without changing it), as Compose does under a screen reader, and Escape collapses it until focus leaves (Compose\'s Collapse accessibility action). No effect on a docked toolbar' },
  { name: 'collapseOnScroll', type: 'boolean | string | HTMLElement | null', default: 'false', description: 'Collapse a floating toolbar as the content scrolls down and expand it as it scrolls back up (40px each way, like Compose): true follows the window, or pass the scrolling element or a CSS selector for it' },
  { name: 'hideOnScroll', type: 'boolean | string | HTMLElement | null', default: 'false', description: "Slide the whole toolbar off hideDirection's edge as the content scrolls down, following it pixel for pixel, and back as it scrolls up; when the scroll stops it finishes showing or hiding, whichever is nearer (Compose's exitAlwaysScrollBehavior). true follows the window, or pass the scrolling element or a CSS selector. While it's off its place it can't take keyboard focus (as in Compose); keyboard focus inside keeps it in view." },
  { name: 'hideDirection', type: "'bottom' | 'top' | 'start' | 'end'", default: "'bottom'", description: 'Which edge hideOnScroll slides it off: the window\'s, or the nearest ancestor that clips it. start / end follow the page direction.' },
]

const toolbarEvents = [
  { name: 'update:expanded', payload: 'boolean', description: 'The toolbar collapsed or expanded on scroll (collapseOnScroll)' },
]

const toolbarSlots: SlotDef[] = [
  { name: '#default', description: "Toolbar items — typically MIconButton/MButton, separated with MDivider. With #leading or #trailing, the center, which stays when a floating toolbar without a FAB collapses. Icon buttons in it take the toolbar's content color (on-surface, on-primary-container on the vibrant one), as Compose's LocalContentColor" },
  { name: '#leading', description: 'Items before the center, closed when a floating toolbar without a FAB collapses' },
  { name: '#trailing', description: 'Items after the center, closed when a floating toolbar without a FAB collapses' },
  { name: '#fab', description: 'A FAB rendered alongside the toolbar body, positioned by fabPosition. The toolbar sizes an MFab in it (56px, 80px collapsed) and colors it (primary container, tertiary on a colored toolbar); its label names it' },
]

// Demos
const centered = ref(true)
const fabbed = ref(true)
const scroller = ref<HTMLElement | null>(null)
const hideScroller = ref<HTMLElement | null>(null)
const bold = ref(false)
const overflowItems = computed<AppBarRowItem[]>(() => [
  { icon: 'format_bold', label: 'Bold', checked: bold.value, onCheckedChange: (v) => (bold.value = v) },
  { icon: 'format_italic', label: 'Italic' },
  { icon: 'format_underlined', label: 'Underline' },
  { icon: 'format_color_text', label: 'Text color' },
  { icon: 'format_list_bulleted', label: 'Bulleted list' },
  { icon: 'link', label: 'Insert link' },
])
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MToolbar</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A container for grouping icon buttons and actions — docked to an edge or floating as a rounded pill,
        horizontal or vertical, with an optional paired FAB.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Floating Toolbar"
      description="Floating variant with rounded corners and shadow. Supports different color schemes."
      :code="`<div class=&quot;flex flex-col items-center gap-4&quot;>
  <MToolbar variant=&quot;floating&quot;>
    <MIconButton icon=&quot;format_bold&quot; label=&quot;Bold&quot; />
    <MIconButton icon=&quot;format_italic&quot; label=&quot;Italic&quot; />
    <MIconButton icon=&quot;format_underlined&quot; label=&quot;Underline&quot; />
    <MDivider vertical class=&quot;h-6 my-auto&quot; />
    <MIconButton icon=&quot;format_align_left&quot; label=&quot;Align left&quot; />
    <MIconButton icon=&quot;format_align_center&quot; label=&quot;Align center&quot; />
    <MIconButton icon=&quot;format_align_right&quot; label=&quot;Align right&quot; />
  </MToolbar>

  <MToolbar variant=&quot;floating&quot; color=&quot;primary&quot;>
    <MIconButton icon=&quot;undo&quot; label=&quot;Undo&quot; />
    <MIconButton icon=&quot;redo&quot; label=&quot;Redo&quot; />
    <MDivider vertical class=&quot;h-6 my-auto&quot; />
    <MIconButton icon=&quot;content_cut&quot; label=&quot;Cut&quot; />
    <MIconButton icon=&quot;content_copy&quot; label=&quot;Copy&quot; />
    <MIconButton icon=&quot;content_paste&quot; label=&quot;Paste&quot; />
  </MToolbar>

  <MToolbar variant=&quot;floating&quot; color=&quot;tertiary&quot;>
    <MIconButton icon=&quot;brush&quot; label=&quot;Brush&quot; />
    <MIconButton icon=&quot;palette&quot; label=&quot;Color&quot; />
    <MIconButton icon=&quot;format_paint&quot; label=&quot;Fill&quot; />
    <MIconButton icon=&quot;auto_fix_high&quot; label=&quot;Magic&quot; />
  </MToolbar>
</div>`"
    >
      <div class="flex flex-col items-center gap-4">
        <MToolbar variant="floating">
          <MIconButton icon="format_bold" label="Bold" />
          <MIconButton icon="format_italic" label="Italic" />
          <MIconButton icon="format_underlined" label="Underline" />
          <MDivider vertical class="h-6 my-auto" />
          <MIconButton icon="format_align_left" label="Align left" />
          <MIconButton icon="format_align_center" label="Align center" />
          <MIconButton icon="format_align_right" label="Align right" />
        </MToolbar>

        <MToolbar variant="floating" color="primary">
          <MIconButton icon="undo" label="Undo" />
          <MIconButton icon="redo" label="Redo" />
          <MDivider vertical class="h-6 my-auto" />
          <MIconButton icon="content_cut" label="Cut" />
          <MIconButton icon="content_copy" label="Copy" />
          <MIconButton icon="content_paste" label="Paste" />
        </MToolbar>

        <MToolbar variant="floating" color="tertiary">
          <MIconButton icon="brush" label="Brush" />
          <MIconButton icon="palette" label="Color" />
          <MIconButton icon="format_paint" label="Fill" />
          <MIconButton icon="auto_fix_high" label="Magic" />
        </MToolbar>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="With FAB"
      description="Pair the toolbar with a FAB at start or end for emphasis on a primary action. The toolbar sizes and colors an MFab in the slot; its label names it. Longer than the room it has, the toolbar part scrolls (Compose's horizontalScroll), as the narrow one below does."
      :code="`<div class=&quot;flex flex-col items-center gap-4&quot;>
  <MToolbar variant=&quot;floating&quot; fab-position=&quot;end&quot;>
    <MIconButton icon=&quot;image&quot; label=&quot;Photo&quot; />
    <MIconButton icon=&quot;videocam&quot; label=&quot;Video&quot; />
    <MIconButton icon=&quot;mic&quot; label=&quot;Audio&quot; />
    <MIconButton icon=&quot;attach_file&quot; label=&quot;File&quot; />
    <template #fab>
      <MFab icon=&quot;send&quot; label=&quot;Send&quot; />
    </template>
  </MToolbar>

  <MToolbar variant=&quot;floating&quot; fab-position=&quot;start&quot; color=&quot;secondary&quot;>
    <MIconButton icon=&quot;reply&quot; label=&quot;Reply&quot; />
    <MIconButton icon=&quot;forward&quot; label=&quot;Forward&quot; />
    <MIconButton icon=&quot;delete&quot; label=&quot;Delete&quot; />
    <template #fab>
      <MFab icon=&quot;edit&quot; label=&quot;Compose&quot; color=&quot;secondary&quot; />
    </template>
  </MToolbar>

  <div class=&quot;w-64 max-w-full&quot;>
    <MToolbar variant=&quot;floating&quot; fab-position=&quot;end&quot;>
      <MIconButton icon=&quot;format_bold&quot; label=&quot;Bold&quot; />
      <MIconButton icon=&quot;format_italic&quot; label=&quot;Italic&quot; />
      <MIconButton icon=&quot;format_underlined&quot; label=&quot;Underline&quot; />
      <MIconButton icon=&quot;strikethrough_s&quot; label=&quot;Strikethrough&quot; />
      <MIconButton icon=&quot;link&quot; label=&quot;Link&quot; />
      <MIconButton icon=&quot;format_list_bulleted&quot; label=&quot;List&quot; />
      <template #fab>
        <MFab icon=&quot;check&quot; label=&quot;Done&quot; />
      </template>
    </MToolbar>
  </div>
</div>`"
    >
      <div class="flex flex-col items-center gap-4">
        <MToolbar variant="floating" fab-position="end">
          <MIconButton icon="image" label="Photo" />
          <MIconButton icon="videocam" label="Video" />
          <MIconButton icon="mic" label="Audio" />
          <MIconButton icon="attach_file" label="File" />
          <template #fab>
            <MFab icon="send" label="Send" />
          </template>
        </MToolbar>

        <MToolbar variant="floating" fab-position="start" color="secondary">
          <MIconButton icon="reply" label="Reply" />
          <MIconButton icon="forward" label="Forward" />
          <MIconButton icon="delete" label="Delete" />
          <template #fab>
            <MFab icon="edit" label="Compose" color="secondary" />
          </template>
        </MToolbar>

        <div class="w-64 max-w-full">
          <MToolbar variant="floating" fab-position="end">
            <MIconButton icon="format_bold" label="Bold" />
            <MIconButton icon="format_italic" label="Italic" />
            <MIconButton icon="format_underlined" label="Underline" />
            <MIconButton icon="strikethrough_s" label="Strikethrough" />
            <MIconButton icon="link" label="Link" />
            <MIconButton icon="format_list_bulleted" label="List" />
            <template #fab>
              <MFab icon="check" label="Done" />
            </template>
          </MToolbar>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Collapsing to a Center Button"
      description="#leading and #trailing close toward the center (the default slot) when v-model:expanded is false, on M3 Expressive's FastSpatial spring. Typically a filled button in the middle that stays. Alone, the center gets extra side padding so the pill's edge is as far from the button as its top is (Compose's minimumInteractiveBalancedPadding)."
      :code="`<div class=&quot;flex flex-col items-center gap-4&quot;>
  <MToolbar v-model:expanded=&quot;expanded&quot; variant=&quot;floating&quot;>
    <template #leading>
      <MIconButton icon=&quot;arrow_back&quot; label=&quot;Back&quot; />
      <MIconButton icon=&quot;bookmark&quot; label=&quot;Save&quot; />
    </template>
    <MIconButton icon=&quot;add&quot; label=&quot;New&quot; variant=&quot;filled&quot; class=&quot;w-16&quot; />
    <template #trailing>
      <MIconButton icon=&quot;share&quot; label=&quot;Share&quot; />
      <MIconButton icon=&quot;more_vert&quot; label=&quot;More&quot; />
    </template>
  </MToolbar>
  <MButton variant=&quot;tonal&quot; :icon=&quot;expanded ? 'unfold_less' : 'unfold_more'&quot; @click=&quot;expanded = !expanded&quot;>
    {{ expanded ? 'Collapse' : 'Expand' }}
  </MButton>
</div>`"
      :script="`import { ref } from 'vue'
import { MToolbar, MIconButton, MButton } from '@m3ui-vue/m3ui-vue'

const expanded = ref(true)`"
    >
      <div class="flex flex-col items-center gap-4">
        <MToolbar v-model:expanded="centered" variant="floating">
          <template #leading>
            <MIconButton icon="arrow_back" label="Back" />
            <MIconButton icon="bookmark" label="Save" />
          </template>
          <MIconButton icon="add" label="New" variant="filled" class="w-16" />
          <template #trailing>
            <MIconButton icon="share" label="Share" />
            <MIconButton icon="more_vert" label="More" />
          </template>
        </MToolbar>
        <MButton variant="tonal" :icon="centered ? 'unfold_less' : 'unfold_more'" @click="centered = !centered">
          {{ centered ? 'Collapse' : 'Expand' }}
        </MButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="FAB That Hides the Toolbar"
      description="With a FAB, a collapsed toolbar closes into it and the FAB grows from 56 to 80px, keeping the toolbar's footprint so nothing around it moves; its shadow fades out as it closes (Level 1 to 0, like Compose). Toggle expanded from the FAB's click."
      :code="`<div class=&quot;flex flex-col items-center gap-6&quot;>
  <MToolbar v-model:expanded=&quot;expanded&quot; variant=&quot;floating&quot; fab-position=&quot;end&quot;>
    <MIconButton icon=&quot;format_bold&quot; label=&quot;Bold&quot; />
    <MIconButton icon=&quot;format_italic&quot; label=&quot;Italic&quot; />
    <MIconButton icon=&quot;format_underlined&quot; label=&quot;Underline&quot; />
    <MIconButton icon=&quot;link&quot; label=&quot;Link&quot; />
    <MIconButton icon=&quot;format_list_bulleted&quot; label=&quot;List&quot; />
    <template #fab>
      <MFab :icon=&quot;expanded ? 'close' : 'edit'&quot; :label=&quot;expanded ? 'Hide tools' : 'Show tools'&quot; @click=&quot;expanded = !expanded&quot; />
    </template>
  </MToolbar>
</div>`"
      :script="`import { ref } from 'vue'
import { MToolbar, MIconButton, MFab } from '@m3ui-vue/m3ui-vue'

const expanded = ref(true)`"
    >
      <div class="flex flex-col items-center gap-6">
        <MToolbar v-model:expanded="fabbed" variant="floating" fab-position="end">
          <MIconButton icon="format_bold" label="Bold" />
          <MIconButton icon="format_italic" label="Italic" />
          <MIconButton icon="format_underlined" label="Underline" />
          <MIconButton icon="link" label="Link" />
          <MIconButton icon="format_list_bulleted" label="List" />
          <template #fab>
            <MFab :icon="fabbed ? 'close' : 'edit'" :label="fabbed ? 'Hide tools' : 'Show tools'" @click="fabbed = !fabbed" />
          </template>
        </MToolbar>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Collapse on Scroll"
      description="Opt in with collapse-on-scroll: the toolbar collapses as the content scrolls down and comes back as it scrolls up. Pass the scrolling element (a template ref or a CSS selector), or true for the window."
      :code="`<div class=&quot;relative h-96 w-full overflow-hidden rounded-xl border border-outline-variant&quot;>
  <div ref=&quot;list&quot; class=&quot;h-full overflow-y-auto px-4 pb-28 pt-2&quot;>
    <div v-for=&quot;n in 40&quot; :key=&quot;n&quot; class=&quot;border-b border-outline-variant py-3 text-body-large text-on-surface&quot;>Item {{ n }}</div>
  </div>
  <MToolbar :collapse-on-scroll=&quot;list&quot; variant=&quot;floating&quot; fab-position=&quot;end&quot; class=&quot;absolute bottom-4 end-4&quot;>
    <MIconButton icon=&quot;search&quot; label=&quot;Search&quot; />
    <MIconButton icon=&quot;filter_list&quot; label=&quot;Filter&quot; />
    <MIconButton icon=&quot;sort&quot; label=&quot;Sort&quot; />
    <template #fab>
      <MFab icon=&quot;add&quot; label=&quot;New&quot; />
    </template>
  </MToolbar>
</div>`"
      :script="`import { ref } from 'vue'
import { MToolbar, MIconButton, MFab } from '@m3ui-vue/m3ui-vue'

const list = ref<HTMLElement | null>(null)`"
    >
      <div class="relative h-96 w-full overflow-hidden rounded-xl border border-outline-variant">
        <div ref="scroller" class="h-full overflow-y-auto px-4 pb-28 pt-2">
          <div v-for="n in 40" :key="n" class="border-b border-outline-variant py-3 text-body-large text-on-surface">Item {{ n }}</div>
        </div>
        <MToolbar :collapse-on-scroll="scroller" variant="floating" fab-position="end" class="absolute bottom-4 end-4">
          <MIconButton icon="search" label="Search" />
          <MIconButton icon="filter_list" label="Filter" />
          <MIconButton icon="sort" label="Sort" />
          <template #fab>
            <MFab icon="add" label="New" />
          </template>
        </MToolbar>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Hide on Scroll"
      description="hide-on-scroll slides the whole toolbar off an edge (hide-direction, bottom by default) as the content scrolls down, following the scroll, and brings it back as it scrolls up; when the scroll stops it finishes showing or hiding, whichever is nearer. In Compose this is exitAlwaysScrollBehavior. M3 places a floating toolbar 16dp from the edge."
      :code="`<div class=&quot;relative h-96 w-full overflow-hidden rounded-xl border border-outline-variant&quot;>
  <div ref=&quot;list&quot; class=&quot;h-full overflow-y-auto px-4 pb-28 pt-2&quot;>
    <div v-for=&quot;n in 40&quot; :key=&quot;n&quot; class=&quot;border-b border-outline-variant py-3 text-body-large text-on-surface&quot;>Paragraph {{ n }}</div>
  </div>
  <MToolbar :hide-on-scroll=&quot;list&quot; variant=&quot;floating&quot; class=&quot;absolute bottom-4 left-1/2 -translate-x-1/2&quot;>
    <MIconButton icon=&quot;format_bold&quot; label=&quot;Bold&quot; />
    <MIconButton icon=&quot;format_italic&quot; label=&quot;Italic&quot; />
    <MIconButton icon=&quot;format_underlined&quot; label=&quot;Underline&quot; />
    <MIconButton icon=&quot;link&quot; label=&quot;Link&quot; />
  </MToolbar>
</div>`"
      :script="`import { ref } from 'vue'
import { MToolbar, MIconButton } from '@m3ui-vue/m3ui-vue'

const list = ref<HTMLElement | null>(null)`"
    >
      <div class="relative h-96 w-full overflow-hidden rounded-xl border border-outline-variant">
        <div ref="hideScroller" class="h-full overflow-y-auto px-4 pb-28 pt-2">
          <div v-for="n in 40" :key="n" class="border-b border-outline-variant py-3 text-body-large text-on-surface">Paragraph {{ n }}</div>
        </div>
        <MToolbar :hide-on-scroll="hideScroller" variant="floating" class="absolute bottom-4 left-1/2 -translate-x-1/2">
          <MIconButton icon="format_bold" label="Bold" />
          <MIconButton icon="format_italic" label="Italic" />
          <MIconButton icon="format_underlined" label="Underline" />
          <MIconButton icon="link" label="Link" />
        </MToolbar>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Overflow"
      description="Put an MAppBarRow in the toolbar (Compose's AppBarRow, as in its overflowing toolbar samples): actions stay icon buttons while they fit and the rest go into a ⋮ menu by their label. A floating toolbar sizes to its content, so give the row a max-width. For a vertical toolbar use MAppBarColumn."
      :code="`<MToolbar variant=&quot;floating&quot; color=&quot;primary&quot; fab-position=&quot;end&quot;>
  <MAppBarRow :items=&quot;items&quot; style=&quot;max-width: 200px&quot; />
  <template #fab>
    <MFab icon=&quot;edit&quot; label=&quot;Edit&quot; />
  </template>
</MToolbar>`"
      :script="`import { computed, ref } from 'vue'
import { MToolbar, MAppBarRow, MFab, type AppBarRowItem } from '@m3ui-vue/m3ui-vue'

const bold = ref(false)
const items = computed<AppBarRowItem[]>(() => [
  { icon: 'format_bold', label: 'Bold', checked: bold.value, onCheckedChange: (v) => (bold.value = v) },
  { icon: 'format_italic', label: 'Italic' },
  { icon: 'format_underlined', label: 'Underline' },
  { icon: 'format_color_text', label: 'Text color' },
  { icon: 'format_list_bulleted', label: 'Bulleted list' },
  { icon: 'link', label: 'Insert link' },
])`"
    >
      <MToolbar variant="floating" color="primary" fab-position="end">
        <MAppBarRow :items="overflowItems" style="max-width: 200px" />
        <template #fab>
          <MFab icon="edit" label="Edit" />
        </template>
      </MToolbar>
    </ComponentDemo>

    <ComponentDemo
      title="Vertical"
      description="Vertical floating toolbar — useful for side panels or drawing tools."
      :code="`<div class=&quot;flex items-start gap-6&quot;>
  <MToolbar variant=&quot;floating&quot; orientation=&quot;vertical&quot;>
    <MIconButton icon=&quot;brush&quot; label=&quot;Brush&quot; />
    <MIconButton icon=&quot;square&quot; label=&quot;Rectangle&quot; />
    <MIconButton icon=&quot;circle&quot; label=&quot;Circle&quot; />
    <MIconButton icon=&quot;pen_size_2&quot; label=&quot;Pen&quot; />
    <MDivider class=&quot;w-6&quot; />
    <MIconButton icon=&quot;colorize&quot; label=&quot;Eyedropper&quot; />
    <MIconButton icon=&quot;delete&quot; label=&quot;Eraser&quot; />
  </MToolbar>

  <MToolbar variant=&quot;floating&quot; orientation=&quot;vertical&quot; color=&quot;tertiary&quot; fab-position=&quot;end&quot;>
    <MIconButton icon=&quot;zoom_in&quot; label=&quot;Zoom in&quot; />
    <MIconButton icon=&quot;zoom_out&quot; label=&quot;Zoom out&quot; />
    <MIconButton icon=&quot;fit_screen&quot; label=&quot;Fit&quot; />
    <template #fab>
      <MFab icon=&quot;fullscreen&quot; label=&quot;Full screen&quot; />
    </template>
  </MToolbar>
</div>`"
    >
      <div class="flex items-start gap-6">
        <MToolbar variant="floating" orientation="vertical">
          <MIconButton icon="brush" label="Brush" />
          <MIconButton icon="square" label="Rectangle" />
          <MIconButton icon="circle" label="Circle" />
          <MIconButton icon="pen_size_2" label="Pen" />
          <MDivider class="w-6" />
          <MIconButton icon="colorize" label="Eyedropper" />
          <MIconButton icon="delete" label="Eraser" />
        </MToolbar>

        <MToolbar variant="floating" orientation="vertical" color="tertiary" fab-position="end">
          <MIconButton icon="zoom_in" label="Zoom in" />
          <MIconButton icon="zoom_out" label="Zoom out" />
          <MIconButton icon="fit_screen" label="Fit" />
          <template #fab>
            <MFab icon="fullscreen" label="Full screen" />
          </template>
        </MToolbar>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Docked Toolbar"
      description="M3's docked toolbar (Compose's FlexibleBottomAppBar): edge to edge, 64px tall, no divider. It spreads the actions by default (align=&quot;between&quot;, Compose's default arrangement); align=&quot;fixed&quot; centers them 40px apart. safe-area pads it by the gesture bar when it sits at the bottom of the screen; divider brings back a line along its edge. Spans the full width (or height if vertical)."
      :code="`<div class=&quot;flex w-full flex-col gap-4&quot;>
  <div class=&quot;w-full overflow-hidden rounded-xl border border-outline-variant&quot;>
    <div class=&quot;flex h-32 items-center justify-center bg-surface text-body-medium text-on-surface-variant&quot;>
      align=&quot;between&quot;
    </div>
    <MToolbar variant=&quot;docked&quot; align=&quot;between&quot;>
      <MIconButton icon=&quot;arrow_back&quot; label=&quot;Back&quot; />
      <MIconButton icon=&quot;share&quot; label=&quot;Share&quot; />
      <MIconButton icon=&quot;favorite&quot; label=&quot;Favorite&quot; />
      <MIconButton icon=&quot;more_vert&quot; label=&quot;More&quot; />
    </MToolbar>
  </div>
  <div class=&quot;w-full overflow-hidden rounded-xl border border-outline-variant&quot;>
    <div class=&quot;flex h-32 items-center justify-center bg-surface text-body-medium text-on-surface-variant&quot;>
      align=&quot;fixed&quot;
    </div>
    <MToolbar variant=&quot;docked&quot; align=&quot;fixed&quot;>
      <MIconButton icon=&quot;arrow_back&quot; label=&quot;Back&quot; />
      <MIconButton icon=&quot;share&quot; label=&quot;Share&quot; />
      <MIconButton icon=&quot;favorite&quot; label=&quot;Favorite&quot; />
      <MIconButton icon=&quot;more_vert&quot; label=&quot;More&quot; />
    </MToolbar>
  </div>
</div>`"
    >
      <div class="flex w-full flex-col gap-4">
        <div class="w-full overflow-hidden rounded-xl border border-outline-variant">
          <div class="flex h-32 items-center justify-center bg-surface text-body-medium text-on-surface-variant">
            align="between"
          </div>
          <MToolbar variant="docked" align="between">
            <MIconButton icon="arrow_back" label="Back" />
            <MIconButton icon="share" label="Share" />
            <MIconButton icon="favorite" label="Favorite" />
            <MIconButton icon="more_vert" label="More" />
          </MToolbar>
        </div>
        <div class="w-full overflow-hidden rounded-xl border border-outline-variant">
          <div class="flex h-32 items-center justify-center bg-surface text-body-medium text-on-surface-variant">
            align="fixed"
          </div>
          <MToolbar variant="docked" align="fixed">
            <MIconButton icon="arrow_back" label="Back" />
            <MIconButton icon="share" label="Share" />
            <MIconButton icon="favorite" label="Favorite" />
            <MIconButton icon="more_vert" label="More" />
          </MToolbar>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Image Editor"
      description="A complete image editor layout combining vertical side toolbar, horizontal bottom toolbar with FAB, and a docked top bar."
      :code="`<div class=&quot;w-full overflow-hidden rounded-xl border border-outline-variant&quot;>
  <MToolbar variant=&quot;docked&quot; align=&quot;between&quot;>
    <div class=&quot;flex items-center gap-2&quot;>
      <MIconButton icon=&quot;arrow_back&quot; label=&quot;Back&quot; />
      <span class=&quot;text-title-medium font-medium text-on-surface&quot;>Photo Editor</span>
    </div>
    <div class=&quot;flex items-center gap-1&quot;>
      <MButton variant=&quot;text&quot; icon=&quot;undo&quot;>Undo</MButton>
      <MButton variant=&quot;text&quot; icon=&quot;redo&quot;>Redo</MButton>
      <MButton variant=&quot;tonal&quot; icon=&quot;save&quot;>Save</MButton>
    </div>
  </MToolbar>

  <div class=&quot;flex&quot; style=&quot;height: 420px&quot;>
    <div class=&quot;flex items-center border-e border-outline-variant bg-surface px-1 py-3&quot;>
      <MToolbar variant=&quot;floating&quot; orientation=&quot;vertical&quot; color=&quot;surface&quot;>
        <MIconButton icon=&quot;crop&quot; label=&quot;Crop&quot; variant=&quot;tonal&quot; />
        <MIconButton icon=&quot;rotate_right&quot; label=&quot;Rotate&quot; />
        <MIconButton icon=&quot;flip&quot; label=&quot;Flip&quot; />
        <MDivider class=&quot;w-6&quot; />
        <MIconButton icon=&quot;brush&quot; label=&quot;Brush&quot; />
        <MIconButton icon=&quot;auto_fix_high&quot; label=&quot;Enhance&quot; />
        <MIconButton icon=&quot;blur_on&quot; label=&quot;Blur&quot; />
        <MDivider class=&quot;w-6&quot; />
        <MIconButton icon=&quot;text_fields&quot; label=&quot;Text&quot; />
        <MIconButton icon=&quot;category&quot; label=&quot;Shapes&quot; />
      </MToolbar>
    </div>

    <div class=&quot;flex flex-1 items-center justify-center bg-surface-container-lowest&quot;>
      <div class=&quot;flex h-48 w-64 items-center justify-center rounded-lg bg-surface-container text-body-medium text-on-surface-variant&quot;>
        Canvas
      </div>
    </div>
  </div>

  <div class=&quot;flex items-center justify-center border-t border-outline-variant bg-surface px-4 py-2&quot;>
    <MToolbar variant=&quot;floating&quot; color=&quot;secondary&quot; fab-position=&quot;end&quot;>
      <MIconButton icon=&quot;tune&quot; label=&quot;Adjust&quot; />
      <MIconButton icon=&quot;filter&quot; label=&quot;Filter&quot; />
      <MIconButton icon=&quot;wb_sunny&quot; label=&quot;Light&quot; />
      <MIconButton icon=&quot;contrast&quot; label=&quot;Contrast&quot; />
      <MIconButton icon=&quot;palette&quot; label=&quot;Color&quot; />
      <template #fab>
        <MFab icon=&quot;check&quot; label=&quot;Done&quot; />
      </template>
    </MToolbar>
  </div>
</div>`"
    >
      <div class="w-full overflow-hidden rounded-xl border border-outline-variant">
        <MToolbar variant="docked" align="between">
          <div class="flex items-center gap-2">
            <MIconButton icon="arrow_back" label="Back" />
            <span class="text-title-medium font-medium text-on-surface">Photo Editor</span>
          </div>
          <div class="flex items-center gap-1">
            <MButton variant="text" icon="undo">Undo</MButton>
            <MButton variant="text" icon="redo">Redo</MButton>
            <MButton variant="tonal" icon="save">Save</MButton>
          </div>
        </MToolbar>

        <div class="flex" style="height: 420px">
          <div class="flex items-center border-e border-outline-variant bg-surface px-1 py-3">
            <MToolbar variant="floating" orientation="vertical" color="surface">
              <MIconButton icon="crop" label="Crop" variant="tonal" />
              <MIconButton icon="rotate_right" label="Rotate" />
              <MIconButton icon="flip" label="Flip" />
              <MDivider class="w-6" />
              <MIconButton icon="brush" label="Brush" />
              <MIconButton icon="auto_fix_high" label="Enhance" />
              <MIconButton icon="blur_on" label="Blur" />
              <MDivider class="w-6" />
              <MIconButton icon="text_fields" label="Text" />
              <MIconButton icon="category" label="Shapes" />
            </MToolbar>
          </div>

          <div class="flex flex-1 items-center justify-center bg-surface-container-lowest">
            <div class="flex h-48 w-64 items-center justify-center rounded-lg bg-surface-container text-body-medium text-on-surface-variant">
              Canvas
            </div>
          </div>
        </div>

        <div class="flex items-center justify-center border-t border-outline-variant bg-surface px-4 py-2">
          <MToolbar variant="floating" color="secondary" fab-position="end">
            <MIconButton icon="tune" label="Adjust" />
            <MIconButton icon="filter" label="Filter" />
            <MIconButton icon="wb_sunny" label="Light" />
            <MIconButton icon="contrast" label="Contrast" />
            <MIconButton icon="palette" label="Color" />
            <template #fab>
              <MFab icon="check" label="Done" />
            </template>
          </MToolbar>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="toolbarProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="toolbarSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="toolbarEvents" />

    <ComponentPager current="MToolbar" />
  </div>
</template>
