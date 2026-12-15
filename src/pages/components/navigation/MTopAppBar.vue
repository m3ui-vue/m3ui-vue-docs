<script setup lang="ts">
import { computed, ref } from 'vue'
import { MTopAppBar, MIconButton, MCard, MResponsive, MSegmentedButton, MAppBarRow, useWindowSizeClass } from '@m3ui-vue/m3ui-vue'
import type { AppBarRowItem } from '@m3ui-vue/m3ui-vue'
import type { SegmentedOption } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const topAppBarProps: PropDef[] = [
  { name: 'collapsedHeight', type: 'number', default: '64', description: "Height in px of a medium/large bar's top row, the bar's height once collapsed (Compose's collapsedHeight)" },
  { name: 'expandedHeight', type: 'number', description: "Height in px of the bar expanded (Compose's expandedHeight): a medium/large bar's two rows together, or a single-row bar's height. Default: the variant's (64, 112, 152; flexible 112/136, 120/152). Never below collapsedHeight" },
  { name: 'title', type: 'string', description: 'App bar title' },
  { name: 'variant', type: "'center' | 'small' | 'medium' | 'large'", default: "'small'", description: '64dp small/center-aligned row, or a 112dp medium / 152dp large two-row layout with the title below' },
  { name: 'subtitle', type: 'string', description: 'A line below the title: small, center-aligned and flexible medium/large bars' },
  { name: 'flexible', type: 'boolean', default: 'false', description: "Medium/large only: Material 3 Expressive's flexible bars, with a bigger title (headline-medium / display-small) and room for a subtitle (112/136px and 120/152px tall, without/with one)" },
  { name: 'titleAlignment', type: "'start' | 'center'", default: "'start'", description: 'Where the title sits, in a small or medium/large bar (the center variant is always centered). A centered title is centered on the whole bar, not between the navigation icon and the actions' },
  { name: 'navigationIcon', type: 'string', description: 'Leading icon (e.g. menu, arrow_back)' },
  { name: 'navigationLabel', type: 'string', description: "Accessible label for the navigation icon — defaults to the locale's \"Menu\"; override when navigationIcon is a back arrow instead" },
  { name: 'elevated', type: 'boolean', default: 'false', description: 'Swaps both container color (surface → surface-container) and elevation (level 0 → level 2), matching the real M3 on-scroll container tokens rather than just adding a shadow' },
  { name: 'bordered', type: 'boolean', default: 'false', description: 'Add a bottom border (border-outline-variant)' },
  { name: 'scrollBehavior', type: "'pinned' | 'enter-always' | 'exit-until-collapsed'", description: "How the bar reacts to scrollTarget scrolling. pinned stays put and takes the scrolled color once content moves under it; enter-always hides (a medium/large bar collapses to the small one) while scrolling down and returns as soon as you scroll up; exit-until-collapsed collapses a medium/large bar with the content and expands it only back at the top. A bar left half-way snaps open or closed once the scroll stops and the finger lifts (exit-until-collapsed scrolls the content with it). The last two make the bar sticky: put it at the top of the scrolling element (or of the page). A bar outside the element it follows (above it, as in MNavigationSuite's #top-bar) isn't sticky: the element gets a top padding as large as the bar has collapsed, so the content still moves with the finger and the scroll range holds still. exit-until-collapsed stays expanded when the content can't scroll as far as the collapse travels" },
  { name: 'contentWidth', type: 'string | number', default: 'undefined', description: "Caps the navigation, titles and actions to a centered column of this width (a number is px) while the bar, its color and shadow, spans the whole width: for pages whose content is a centered column on wide screens. Not in M3. Also --m3-app-bar-content-width on the bar or a parent" },
  { name: 'scrollTarget', type: 'HTMLElement | string | null', default: 'null', description: "What scrollBehavior follows: an element or a CSS selector for it. Unset, the content of the MNavigationSuite the bar is in, or else the window" },
  { name: 'colors', type: '{ containerColor?, scrolledContainerColor? }', description: "The container colors (Compose's TopAppBarColors): containerColor at rest, scrolledContainerColor once content scrolls under it (a medium/large bar blends between them as it collapses). Each an M3 role (surface-container) or any CSS color; unset ones keep surface / surface-container. Also --m3-app-bar-container / --m3-app-bar-scrolled-container on the bar or a parent" },
  { name: 'dragResize', type: 'boolean', default: 'true', description: "With enter-always or exit-until-collapsed, dragging the bar itself collapses or expands it (hides or shows a single-row bar), then flings and snaps it as a scroll does (Compose's appBarDragModifier). The bar takes the gesture: a drag that starts on it doesn't scroll the page. false turns it off" },
]

type Behavior = 'pinned' | 'enter-always' | 'exit-until-collapsed'
const behavior = ref<Behavior>('exit-until-collapsed')
const behaviorOptions: SegmentedOption[] = [
  { value: 'pinned', label: 'Pinned' },
  { value: 'enter-always', label: 'Enter always' },
  { value: 'exit-until-collapsed', label: 'Exit until collapsed' },
]
type ScrollVariant = 'small' | 'medium' | 'large'
const scrollVariant = ref<ScrollVariant>('medium')
const scrollVariantOptions: SegmentedOption[] = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
]
const scrollEl = ref<HTMLElement | null>(null)
const customScrollEl = ref<HTMLElement | null>(null)
const chatEl = ref<HTMLElement | null>(null)
const chat = Array.from({ length: 40 }, (_, i) => ({ id: i, mine: i % 3 === 0, text: `Message ${40 - i}` }))
const mails = Array.from({ length: 24 }, (_, i) => ({ from: ['Ana', 'Bruno', 'Carla', 'Diego'][i % 4], subject: `Message ${i + 1}` }))

const topAppBarEvents = [
  { name: 'navigation', description: 'Emitted when the default navigation icon button is clicked (not emitted when the #navigation slot is overridden — that content is fully custom)' },
]

const topAppBarSlots: SlotDef[] = [
  { name: '#title', description: "Custom title content (default: renders the title prop). Props: { expanded }, true in a medium/large bar's big bottom row and false in its small top row (and in a single-row bar), so each can show a different title (Compose's TwoRowsTopAppBar title(expanded))" },
  { name: '#subtitle', description: "Custom subtitle content (default: renders the subtitle prop). Props: { expanded }, as #title's" },
  { name: '#navigation', description: 'Custom leading area (default: an MIconButton built from the navigationIcon prop)' },
  { name: '#actions', description: 'Trailing action buttons' },
]
const starred = ref(false)
// M3: 3 actions at most in a compact width, 5 elsewhere (as Compose's sample); the frame stands in for the window
const adaptiveFrame = ref<HTMLElement | null>(null)
const { widthClass: adaptiveWidth } = useWindowSizeClass(adaptiveFrame)
const adaptiveMax = computed(() => (adaptiveWidth.value === 'compact' ? 3 : 5))
const adaptiveActions = computed<AppBarRowItem[]>(() => [
  { icon: 'attach_file', label: 'Attach' },
  { icon: 'star', label: 'Star', checked: starred.value, onCheckedChange: (v) => (starred.value = v) },
  { icon: 'archive', label: 'Archive' },
  { icon: 'delete', label: 'Delete' },
  { icon: 'mark_email_unread', label: 'Mark unread' },
])
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MTopAppBar</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A top app bar in four M3 layouts — center-aligned, small, medium, and large — with a leading
        navigation icon and trailing actions. Medium and large can be Material 3 Expressive's flexible bars,
        with a subtitle, and any of them can react to scrolling: change color, hide, or collapse to the small bar.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Variants"
      description="Four top app bar layouts: center-aligned, small, medium, and large. Medium/large are 112dp/152dp two-row layouts with the title below the top row."
      :code="`<div class=&quot;w-full space-y-4&quot;>
  <MCard v-for=&quot;v in (['center', 'small', 'medium', 'large'] as const)&quot; :key=&quot;v&quot; variant=&quot;outlined&quot; class=&quot;overflow-hidden&quot;>
    <MTopAppBar :title=&quot;\`\${v.charAt(0).toUpperCase() + v.slice(1)} variant\`&quot; :variant=&quot;v&quot; navigation-icon=&quot;menu&quot;>
      <template #actions>
        <MIconButton icon=&quot;search&quot; label=&quot;Search&quot; />
        <MIconButton icon=&quot;more_vert&quot; label=&quot;More&quot; />
      </template>
    </MTopAppBar>
  </MCard>
</div>`"
    >
      <div class="w-full space-y-4">
        <MCard v-for="v in (['center', 'small', 'medium', 'large'] as const)" :key="v" variant="outlined" class="overflow-hidden">
          <MTopAppBar :title="`${v.charAt(0).toUpperCase() + v.slice(1)} variant`" :variant="v" navigation-icon="menu">
            <template #actions>
              <MIconButton icon="search" label="Search" />
              <MIconButton icon="more_vert" label="More" />
            </template>
          </MTopAppBar>
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Flexible Medium and Large"
      description="Material 3 Expressive's flexible bars: a bigger title, an optional subtitle, and start or centered titles."
      :code="`<div class=&quot;w-full space-y-4&quot;>
  <MCard variant=&quot;outlined&quot; class=&quot;overflow-hidden&quot;>
    <MTopAppBar variant=&quot;medium&quot; flexible title=&quot;Inbox&quot; subtitle=&quot;3 unread&quot; navigation-icon=&quot;menu&quot;>
      <template #actions>
        <MIconButton icon=&quot;search&quot; label=&quot;Search&quot; />
      </template>
    </MTopAppBar>
  </MCard>
  <MCard variant=&quot;outlined&quot; class=&quot;overflow-hidden&quot;>
    <MTopAppBar variant=&quot;large&quot; flexible title=&quot;Photos&quot; subtitle=&quot;Last week&quot; title-alignment=&quot;center&quot; navigation-icon=&quot;arrow_back&quot; navigation-label=&quot;Back&quot;>
      <template #actions>
        <MIconButton icon=&quot;more_vert&quot; label=&quot;More&quot; />
      </template>
    </MTopAppBar>
  </MCard>
  <MCard variant=&quot;outlined&quot; class=&quot;overflow-hidden&quot;>
    <MTopAppBar title=&quot;Inbox&quot; subtitle=&quot;3 unread&quot; navigation-icon=&quot;menu&quot; />
  </MCard>
</div>`"
    >
      <div class="w-full space-y-4">
        <MCard variant="outlined" class="overflow-hidden">
          <MTopAppBar variant="medium" flexible title="Inbox" subtitle="3 unread" navigation-icon="menu">
            <template #actions>
              <MIconButton icon="search" label="Search" />
            </template>
          </MTopAppBar>
        </MCard>
        <MCard variant="outlined" class="overflow-hidden">
          <MTopAppBar variant="large" flexible title="Photos" subtitle="Last week" title-alignment="center" navigation-icon="arrow_back" navigation-label="Back">
            <template #actions>
              <MIconButton icon="more_vert" label="More" />
            </template>
          </MTopAppBar>
        </MCard>
        <MCard variant="outlined" class="overflow-hidden">
          <MTopAppBar title="Inbox" subtitle="3 unread" navigation-icon="menu" />
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Scroll Behaviors"
      description="Scroll the list. Pinned stays and changes color; enter-always hides while you scroll down (a medium/large bar collapses to the small one) and comes back as soon as you scroll up; exit-until-collapsed shrinks with the content and expands only at the top. With enter-always and exit-until-collapsed you can also drag the bar itself, by finger or mouse, to collapse or expand it; let go and it flings and snaps like a scroll (dragResize). The bar is the first child of the scrolling element."
      :code="`<div class=&quot;flex w-full max-w-sm flex-col gap-3&quot;>
  <MSegmentedButton v-model=&quot;behavior&quot; :options=&quot;behaviorOptions&quot; density=&quot;compact&quot; />
  <MSegmentedButton v-model=&quot;scrollVariant&quot; :options=&quot;scrollVariantOptions&quot; density=&quot;compact&quot; />
  <div ref=&quot;scrollEl&quot; class=&quot;h-[480px] overflow-y-auto rounded-xl border border-outline-variant bg-surface&quot;>
    <MTopAppBar
      :key=&quot;\`\${behavior}-\${scrollVariant}\`&quot;
      :variant=&quot;scrollVariant&quot;
      flexible
      title=&quot;Inbox&quot;
      subtitle=&quot;24 messages&quot;
      navigation-icon=&quot;menu&quot;
      :scroll-behavior=&quot;behavior&quot;
      :scroll-target=&quot;scrollEl&quot;
    >
      <template #actions>
        <MIconButton icon=&quot;search&quot; label=&quot;Search&quot; />
      </template>
    </MTopAppBar>
    <div
      v-for=&quot;m in mails&quot;
      :key=&quot;m.subject&quot;
      class=&quot;border-b border-outline-variant px-4 py-3&quot;
    >
      <p class=&quot;text-title-small text-on-surface&quot;>{{ m.from }}</p>
      <p class=&quot;text-body-medium text-on-surface-variant&quot;>{{ m.subject }}</p>
    </div>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MSegmentedButton, MTopAppBar, MIconButton, type SegmentedOption } from '@m3ui-vue/m3ui-vue'

type Behavior = 'pinned' | 'enter-always' | 'exit-until-collapsed'
const behavior = ref<Behavior>('exit-until-collapsed')
const behaviorOptions: SegmentedOption[] = [
  { value: 'pinned', label: 'Pinned' },
  { value: 'enter-always', label: 'Enter always' },
  { value: 'exit-until-collapsed', label: 'Exit until collapsed' },
]
type ScrollVariant = 'small' | 'medium' | 'large'
const scrollVariant = ref<ScrollVariant>('medium')
const scrollVariantOptions: SegmentedOption[] = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
]
const scrollEl = ref<HTMLElement | null>(null)
const mails = Array.from({ length: 24 }, (_, i) => ({ from: ['Ana', 'Bruno', 'Carla', 'Diego'][i % 4], subject: \`Message \${i + 1}\` }))`"
    >
      <div class="flex w-full max-w-sm flex-col gap-3">
        <MSegmentedButton v-model="behavior" :options="behaviorOptions" density="compact" />
        <MSegmentedButton v-model="scrollVariant" :options="scrollVariantOptions" density="compact" />
        <div ref="scrollEl" class="h-[480px] overflow-y-auto rounded-xl border border-outline-variant bg-surface">
          <MTopAppBar
            :key="`${behavior}-${scrollVariant}`"
            :variant="scrollVariant"
            flexible
            title="Inbox"
            subtitle="24 messages"
            navigation-icon="menu"
            :scroll-behavior="behavior"
            :scroll-target="scrollEl"
          >
            <template #actions>
              <MIconButton icon="search" label="Search" />
            </template>
          </MTopAppBar>
          <div
            v-for="m in mails"
            :key="m.subject"
            class="border-b border-outline-variant px-4 py-3"
          >
            <p class="text-title-small text-on-surface">{{ m.from }}</p>
            <p class="text-body-medium text-on-surface-variant">{{ m.subject }}</p>
          </div>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Custom Heights and Titles"
      description="collapsed-height and expanded-height set a medium/large bar's heights (Compose's TwoRowsTopAppBar), and #title / #subtitle get { expanded } so the big row and the collapsed one can say different things. Scroll the list."
      :code="`<div ref=&quot;scrollEl&quot; class=&quot;h-[420px] w-full max-w-sm overflow-y-auto rounded-xl border border-outline-variant bg-surface&quot;>
  <MTopAppBar
    variant=&quot;large&quot;
    :collapsed-height=&quot;56&quot;
    :expanded-height=&quot;200&quot;
    scroll-behavior=&quot;exit-until-collapsed&quot;
    :scroll-target=&quot;scrollEl&quot;
    navigation-icon=&quot;arrow_back&quot;
    navigation-label=&quot;Back&quot;
  >
    <template #title=&quot;{ expanded }&quot;>{{ expanded ? 'Good morning, Ana' : 'Home' }}</template>
  </MTopAppBar>
  <div v-for=&quot;m in mails&quot; :key=&quot;m.subject&quot; class=&quot;border-b border-outline-variant px-4 py-3&quot;>
    <p class=&quot;text-title-small text-on-surface&quot;>{{ m.from }}</p>
    <p class=&quot;text-body-medium text-on-surface-variant&quot;>{{ m.subject }}</p>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MTopAppBar } from '@m3ui-vue/m3ui-vue'

const scrollEl = ref<HTMLElement | null>(null)
const mails = Array.from({ length: 24 }, (_, i) => ({ from: ['Ana', 'Bruno', 'Carla', 'Diego'][i % 4], subject: \`Message \${i + 1}\` }))`"
    >
      <div ref="customScrollEl" class="h-[420px] w-full max-w-sm overflow-y-auto rounded-xl border border-outline-variant bg-surface">
        <MTopAppBar
          variant="large"
          :collapsed-height="56"
          :expanded-height="200"
          scroll-behavior="exit-until-collapsed"
          :scroll-target="customScrollEl"
          navigation-icon="arrow_back"
          navigation-label="Back"
        >
          <template #title="{ expanded }">{{ expanded ? 'Good morning, Ana' : 'Home' }}</template>
        </MTopAppBar>
        <div v-for="m in mails" :key="m.subject" class="border-b border-outline-variant px-4 py-3">
          <p class="text-title-small text-on-surface">{{ m.from }}</p>
          <p class="text-body-medium text-on-surface-variant">{{ m.subject }}</p>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Reversed List (Chat)"
      description="A chat list that starts at its newest message (flex-direction: column-reverse) works with enter-always too, as Compose's EnterAlwaysTopAppBarWithReverseScrolling: the bar takes the scrolled color away from the newest message, hides as you scroll toward it and comes back as you scroll to older ones."
      :code="`<div class=&quot;flex h-[420px] w-full max-w-sm flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface&quot;>
  <MTopAppBar title=&quot;Ana&quot; navigation-icon=&quot;arrow_back&quot; navigation-label=&quot;Back&quot; scroll-behavior=&quot;enter-always&quot; :scroll-target=&quot;list&quot; :safe-area=&quot;false&quot; />
  <div ref=&quot;list&quot; class=&quot;flex min-h-0 flex-1 flex-col-reverse gap-2 overflow-y-auto p-3&quot;>
    <div v-for=&quot;m in chat&quot; :key=&quot;m.id&quot; class=&quot;max-w-[75%] rounded-2xl px-3 py-2 text-body-medium&quot; :class=&quot;m.mine ? 'self-end bg-primary-container text-on-primary-container' : 'self-start bg-surface-container-high text-on-surface'&quot;>{{ m.text }}</div>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MTopAppBar } from '@m3ui-vue/m3ui-vue'

const list = ref<HTMLElement | null>(null)
const chat = Array.from({ length: 40 }, (_, i) => ({ id: i, mine: i % 3 === 0, text: \`Message \${40 - i}\` }))`"
    >
      <div class="flex h-[420px] w-full max-w-sm flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface">
        <MTopAppBar title="Ana" navigation-icon="arrow_back" navigation-label="Back" scroll-behavior="enter-always" :scroll-target="chatEl" :safe-area="false" />
        <div ref="chatEl" class="flex min-h-0 flex-1 flex-col-reverse gap-2 overflow-y-auto p-3">
          <div v-for="m in chat" :key="m.id" class="max-w-[75%] rounded-2xl px-3 py-2 text-body-medium" :class="m.mine ? 'self-end bg-primary-container text-on-primary-container' : 'self-start bg-surface-container-high text-on-surface'">{{ m.text }}</div>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Adaptive Actions"
      description="Put an MAppBarRow in #actions (Compose's SimpleTopAppBarWithAdaptiveActions): the actions that don't fit go into a ⋮ menu by their label. As in Compose, the actions are laid out first and the title takes what's left, so cap them with max-item-count: M3 asks for 3 at most in a compact width and 5 elsewhere (useWindowSizeClass). Drag the frame's corner."
      :code="`<div class=&quot;w-full&quot;>
  <div ref=&quot;adaptiveFrame&quot; class=&quot;overflow-hidden rounded-xl border border-outline-variant&quot; style=&quot;resize: horizontal; width: 680px; min-width: 220px; max-width: 100%&quot;>
    <MTopAppBar title=&quot;Inbox&quot; navigation-icon=&quot;arrow_back&quot; navigation-label=&quot;Back&quot;>
      <template #actions><MAppBarRow :items=&quot;actions&quot; :max-item-count=&quot;adaptiveMax&quot; /></template>
    </MTopAppBar>
  </div>
  <p class=&quot;mt-2 text-body-small text-on-surface-variant&quot;>Drag the frame's bottom-right corner to resize it.</p>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MTopAppBar, MAppBarRow, type AppBarRowItem, useWindowSizeClass } from '@m3ui-vue/m3ui-vue'

const starred = ref(false)
// M3: 3 actions at most in a compact width, 5 elsewhere (as Compose's sample); the frame stands in for the window
const adaptiveFrame = ref<HTMLElement | null>(null)
const { widthClass: adaptiveWidth } = useWindowSizeClass(adaptiveFrame)
const adaptiveMax = computed(() => (adaptiveWidth.value === 'compact' ? 3 : 5))
const actions = computed<AppBarRowItem[]>(() => [
  { icon: 'attach_file', label: 'Attach' },
  { icon: 'star', label: 'Star', checked: starred.value, onCheckedChange: (v) => (starred.value = v) },
  { icon: 'archive', label: 'Archive' },
  { icon: 'delete', label: 'Delete' },
  { icon: 'mark_email_unread', label: 'Mark unread' },
])`"
    >
      <div class="w-full">
        <div ref="adaptiveFrame" class="overflow-hidden rounded-xl border border-outline-variant" style="resize: horizontal; width: 680px; min-width: 220px; max-width: 100%">
          <MTopAppBar title="Inbox" navigation-icon="arrow_back" navigation-label="Back">
            <template #actions><MAppBarRow :items="adaptiveActions" :max-item-count="adaptiveMax" /></template>
          </MTopAppBar>
        </div>
        <p class="mt-2 text-body-small text-on-surface-variant">Drag the frame's bottom-right corner to resize it.</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Content in a Column"
      description="On a wide screen, a page whose content is a centered column keeps the bar full width (its scrolled color and shadow reach the edges, as M3 draws it) and lines the bar's content up with the column through contentWidth. Not in M3."
      :code="`<MCard variant=&quot;outlined&quot; class=&quot;overflow-hidden&quot;>
  <MTopAppBar title=&quot;Orders&quot; subtitle=&quot;Today&quot; variant=&quot;medium&quot; flexible elevated navigation-icon=&quot;menu&quot; :content-width=&quot;480&quot;>
    <template #actions>
      <MIconButton icon=&quot;search&quot; label=&quot;Search&quot; />
    </template>
  </MTopAppBar>
  <div class=&quot;mx-auto flex h-24 max-w-[480px] items-center rounded-lg bg-surface-container-low px-4 text-body-medium text-on-surface-variant&quot;>
    The page's 480px column
  </div>
</MCard>`"
    >
      <div class="w-full">
        <MCard variant="outlined" class="overflow-hidden pb-4">
          <MTopAppBar title="Orders" subtitle="Today" variant="medium" flexible elevated navigation-icon="menu" :content-width="480">
            <template #actions>
              <MIconButton icon="search" label="Search" />
            </template>
          </MTopAppBar>
          <div class="mx-auto mt-4 flex h-24 max-w-[480px] items-center rounded-lg bg-surface-container-low px-4 text-body-medium text-on-surface-variant">
            The page's 480px column
          </div>
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Elevated"
      description="elevated swaps the container to surface-container and adds shadow elevation 2, matching the on-scroll state — use it once the page content has scrolled under the bar."
      :code="`<div class=&quot;w-full&quot;>
  <MCard variant=&quot;outlined&quot; class=&quot;overflow-hidden&quot;>
    <MTopAppBar title=&quot;Elevated&quot; :elevated=&quot;true&quot; navigation-icon=&quot;menu&quot;>
      <template #actions>
        <MIconButton icon=&quot;search&quot; label=&quot;Search&quot; />
      </template>
    </MTopAppBar>
    <div class=&quot;flex h-16 items-center justify-center text-body-medium text-on-surface-variant&quot;>Content below</div>
  </MCard>
</div>`"
    >
      <div class="w-full">
        <MCard variant="outlined" class="overflow-hidden">
          <MTopAppBar title="Elevated" :elevated="true" navigation-icon="menu">
            <template #actions>
              <MIconButton icon="search" label="Search" />
            </template>
          </MTopAppBar>
          <div class="flex h-16 items-center justify-center text-body-medium text-on-surface-variant">Content below</div>
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Bordered"
      description="Use the bordered prop to add a bottom border. Useful when the app bar sits above content without elevation."
      :code="`<div class=&quot;w-full&quot;>
  <MCard variant=&quot;outlined&quot; class=&quot;overflow-hidden&quot;>
    <MTopAppBar title=&quot;Bordered&quot; :bordered=&quot;true&quot; navigation-icon=&quot;arrow_back&quot;>
      <template #actions>
        <MIconButton icon=&quot;search&quot; label=&quot;Search&quot; />
        <MIconButton icon=&quot;more_vert&quot; label=&quot;More&quot; />
      </template>
    </MTopAppBar>
    <div class=&quot;flex h-16 items-center justify-center text-body-medium text-on-surface-variant&quot;>Content below</div>
  </MCard>
</div>`"
    >
      <div class="w-full">
        <MCard variant="outlined" class="overflow-hidden">
          <MTopAppBar title="Bordered" :bordered="true" navigation-icon="arrow_back">
            <template #actions>
              <MIconButton icon="search" label="Search" />
              <MIconButton icon="more_vert" label="More" />
            </template>
          </MTopAppBar>
          <div class="flex h-16 items-center justify-center text-body-medium text-on-surface-variant">Content below</div>
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Navigation Slot"
      description="Use the #navigation slot for full control over the leading area — for example, to conditionally show a menu icon only on mobile. When overridden this way, the navigation event is no longer emitted by MTopAppBar itself."
      :code="`<div class=&quot;w-full&quot;>
  <MCard variant=&quot;outlined&quot; class=&quot;overflow-hidden&quot;>
    <MTopAppBar title=&quot;Dashboard&quot; :bordered=&quot;true&quot;>
      <template #navigation>
        <MIconButton icon=&quot;menu&quot; label=&quot;Menu&quot; />
      </template>
      <template #actions>
        <MIconButton icon=&quot;notifications&quot; label=&quot;Alerts&quot; />
        <MIconButton icon=&quot;more_vert&quot; label=&quot;More&quot; />
      </template>
    </MTopAppBar>
  </MCard>
</div>`"
    >
      <div class="w-full">
        <MCard variant="outlined" class="overflow-hidden">
          <MTopAppBar title="Dashboard" :bordered="true">
            <template #navigation>
              <MIconButton icon="menu" label="Menu" />
            </template>
            <template #actions>
              <MIconButton icon="notifications" label="Alerts" />
              <MIconButton icon="more_vert" label="More" />
            </template>
          </MTopAppBar>
        </MCard>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="topAppBarProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="topAppBarEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="topAppBarSlots" />

    <ComponentPager current="MTopAppBar" />
  </div>
</template>
