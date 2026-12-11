<script setup lang="ts">
import { ref } from 'vue'
import { MPullToRefresh, MCard, MIcon, MList, MListItem, MSwitch, MButton, MSegmentedButton, MCircleProgressBar } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const ptrItems = ref(Array.from({ length: 14 }, (_, i) => `Item ${i + 1}`))
const ptrRefreshing = ref(false)
function handlePullRefresh() {
  ptrRefreshing.value = true
  setTimeout(() => {
    ptrItems.value = [`New item · ${new Date().toLocaleTimeString()}`, ...ptrItems.value]
    ptrRefreshing.value = false
  }, 1500)
}

// Inbox demo
const senders = ['Ana Torres', 'Luis Gómez', 'Marta Ruiz', 'Diego Pérez', 'Sofía Lima', 'Pablo Ortiz', 'Carla Vidal', 'Jorge Molina']
const subjects = ['Weekly sync notes', 'Invoice #2048', 'Design review', 'Lunch on Friday?', 'Release checklist', 'Re: API changes', 'Trip photos', 'Contract draft']
let mailSeq = 0
function makeMail() {
  const i = mailSeq++
  return { id: i, from: senders[i % senders.length]!, subject: subjects[(i * 3) % subjects.length]! }
}
const inbox = ref(Array.from({ length: 8 }, makeMail))
const inboxRefreshing = ref(false)
function refreshInbox() {
  inboxRefreshing.value = true
  setTimeout(() => {
    inbox.value = [makeMail(), makeMail(), ...inbox.value]
    inboxRefreshing.value = false
  }, 1200)
}

// Variants demo
type PtrVariant = 'loading' | 'arrow' | 'scale' | 'linear'
const variant = ref<PtrVariant>('arrow')
const variantOptions = [
  { value: 'loading' as const, label: 'loading' },
  { value: 'arrow' as const, label: 'arrow' },
  { value: 'scale' as const, label: 'scale' },
  { value: 'linear' as const, label: 'linear' },
]
const variantRefreshing = ref(false)
const variantCount = ref(0)
function refreshVariant() {
  variantRefreshing.value = true
  setTimeout(() => {
    variantCount.value++
    variantRefreshing.value = false
  }, 1500)
}

// Custom indicator demo
const customRefreshing = ref(false)
function refreshCustom() {
  customRefreshing.value = true
  setTimeout(() => (customRefreshing.value = false), 1500)
}

// Color / size / threshold demo
const tunedItems = Array.from({ length: 12 }, (_, i) => `Item ${i + 1}`)
const tunedRefreshing = ref(false)
const tunedCount = ref(0)
function refreshTuned() {
  tunedRefreshing.value = true
  setTimeout(() => {
    tunedCount.value++
    tunedRefreshing.value = false
  }, 1200)
}

// Disabled toggle demo
const ptrEnabled = ref(true)
const toggledRefreshing = ref(false)
const toggledLast = ref<string | null>(null)
function refreshToggled() {
  toggledRefreshing.value = true
  setTimeout(() => {
    toggledLast.value = new Date().toLocaleTimeString()
    toggledRefreshing.value = false
  }, 1000)
}

// Short content demo
const shortItems = ref(['Only item'])
const shortRefreshing = ref(false)
function refreshShort() {
  shortRefreshing.value = true
  setTimeout(() => {
    shortItems.value = [...shortItems.value, `Item ${shortItems.value.length + 1}`]
    shortRefreshing.value = false
  }, 1000)
}

// Programmatic demo
const progItems = ref(Array.from({ length: 10 }, (_, i) => `Row ${i + 1}`))
const progRefreshing = ref(false)
function refreshProg() {
  if (progRefreshing.value) return
  progRefreshing.value = true
  setTimeout(() => {
    progItems.value = [`Synced · ${new Date().toLocaleTimeString()}`, ...progItems.value]
    progRefreshing.value = false
  }, 1500)
}

// Scroll from code + KeepAlive demo
const feedTab = ref<'news' | 'saved'>('news')
const feedTabs = [{ value: 'news' as const, label: 'News' }, { value: 'saved' as const, label: 'Saved' }]
const feedPull = ref<InstanceType<typeof MPullToRefresh>>()
const feedRefreshing = ref(false)
function refreshFeed() {
  feedRefreshing.value = true
  setTimeout(() => (feedRefreshing.value = false), 1000)
}

const pullToRefreshProps: PropDef[] = [
  { name: 'refreshing', type: 'boolean', default: 'false', description: "Controlled loading state — set it to true in your @refresh handler and back to false once the fetch resolves; the indicator settles and releases accordingly, same pattern as MInfiniteScroll's loading prop. If it's still false once the handler has run, the indicator goes back up (as in Compose)" },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the pull gesture' },
  { name: 'threshold', type: 'number', default: '80', description: "How far the indicator has to come down, in px, for a release to refresh (Compose's PositionalThreshold, 80dp). The finger travels twice that: the pull is halved (Compose's DragMultiplier, 0.5)" },
  { name: 'variant', type: "'loading' | 'arrow' | 'scale' | 'linear'", default: "'loading'", description: "The indicator. loading: the M3 Expressive contained loading indicator, morphing with the pull (PullToRefreshDefaults.LoadingIndicator). arrow: the baseline one, a raised circle with an arc and an arrow that grow and turn with the pull, then a spinner (PullToRefreshDefaults.Indicator). scale: the same, also growing from nothing as it comes down (Compose's scaling sample). linear: a progress bar across the top that fills with the pull, indeterminate while refreshing (Compose's linear sample)" },
  { name: 'size', type: 'number', default: '48 / 40', description: 'Indicator size in px: 48 for loading (LoadingIndicatorDefaults.ContainerWidth/Height), 40 for arrow and scale (the circle; the arc inside stays 16)' },
  { name: 'color', type: "'primary' | 'secondary' | 'tertiary' | 'error'", default: '—', description: "Indicator color. loading: the contained indicator's role (primary by default); arrow/scale: the arc, arrow and spinner (on-surface-variant by default); linear: the bar (primary by default)" },
  { name: 'maxDistance', type: 'number', default: '80', description: "Where the indicator rests at the threshold and while refreshing: its bottom edge this many px below the top (Compose's IndicatorMaxDistance, 80dp)" },
]

const pullToRefreshEvents: EventDef[] = [
  { name: 'refresh', description: 'Emitted when the user drags past threshold and releases. Set refreshing to true in the handler, then back to false once the fetch resolves.' },
]

const pullToRefreshSlots: SlotDef[] = [
  { name: 'default', description: 'The scrollable content. A pull starts only when it\'s scrolled to the top; otherwise touch scrolls it normally' },
  { name: 'indicator', scope: '{ progress: number, refreshing: boolean }', description: "Your own indicator in place of the built-in one (Compose's IndicatorBox with custom content): it slides down with the pull, with no container of its own. progress is the pull as a fraction of the threshold: 0 at rest, 1 at the threshold and while refreshing, up to 2 when pulled further" },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MPullToRefresh</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Wraps its own scrollable container and fires a refresh event when the user pulls past a threshold at
        the very top of the scroll.
      </p>
    </PageHeader>

    <MCard class="mb-6 flex items-start gap-3 p-4">
      <MIcon name="info" :size="22" class="mt-0.5 shrink-0 text-primary" />
      <p class="text-body-medium text-on-surface">
        Only worth reaching for on a container that scrolls <em>on its own</em> — a panel, a list inside a
        fixed-height card, a chat pane. Mobile browsers already give you pull-to-refresh for free when the
        <strong>page itself</strong> is scrolled to the top; that native gesture only fires on the outermost
        window scroll, never inside a nested <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">overflow-y: auto</code>
        element, so this fills that gap.
      </p>
    </MCard>

    <MCard class="mb-6 flex items-start gap-3 p-4">
      <MIcon name="touch_app" :size="22" class="mt-0.5 shrink-0 text-tertiary" />
      <p class="text-body-medium text-on-surface">
        The pull is a drag at the top of the list: touch on mobile, click-and-drag with a mouse or pen.
        The mouse wheel, trackpad and scrollbar only scroll and never trigger it. On touch, the first
        movement decides the gesture: dragging down while the list is at the top becomes a pull (and the
        browser's own scroll is blocked until the finger lifts), while anything else stays a normal scroll.
      </p>
    </MCard>

    <ComponentDemo
      title="Pull to refresh"
      description="Wraps its own scrollable container. With the list at the top, drag down past the threshold and release to fire @refresh. Try it below."
      :code="`<MPullToRefresh
  :refreshing=&quot;refreshing&quot;
  @refresh=&quot;handleRefresh&quot;
  class=&quot;h-64 w-full max-w-sm rounded-lg border border-outline-variant&quot;
>
  <ul class=&quot;divide-y divide-outline-variant&quot;>
    <li v-for=&quot;item in items&quot; :key=&quot;item&quot; class=&quot;px-4 py-3 text-body-medium&quot;>{{ item }}</li>
  </ul>
</MPullToRefresh>`"
      :script="`import { ref } from 'vue'
import { MPullToRefresh } from '@m3ui-vue/m3ui-vue'

const items = ref(Array.from({ length: 14 }, (_, i) => \`Item \${i + 1}\`))
const refreshing = ref(false)
function handleRefresh() {
  refreshing.value = true
  setTimeout(() => {
    items.value = [\`New item · \${new Date().toLocaleTimeString()}\`, ...items.value]
    refreshing.value = false
  }, 1500)
}`"
    >
      <MPullToRefresh
        :refreshing="ptrRefreshing"
        @refresh="handlePullRefresh"
        class="h-64 w-full max-w-sm rounded-lg border border-outline-variant"
      >
        <ul class="divide-y divide-outline-variant">
          <li v-for="item in ptrItems" :key="item" class="px-4 py-3 text-body-medium">{{ item }}</li>
        </ul>
      </MPullToRefresh>
    </ComponentDemo>

    <ComponentDemo
      title="Inbox"
      description="A typical use: a list of MListItem inside a fixed-height pane. Each refresh prepends two new messages."
      :code="`<MPullToRefresh
  :refreshing=&quot;refreshing&quot;
  @refresh=&quot;refreshInbox&quot;
  class=&quot;h-80 w-full max-w-md rounded-xl bg-surface-container-low&quot;
>
  <MList>
    <MListItem
      v-for=&quot;mail in inbox&quot;
      :key=&quot;mail.id&quot;
      leading=&quot;avatar&quot;
      :avatar-name=&quot;mail.from&quot;
      :title=&quot;mail.from&quot;
      :subtitle=&quot;mail.subject&quot;
    />
  </MList>
</MPullToRefresh>`"
      :script="`import { ref } from 'vue'
import { MPullToRefresh, MList, MListItem } from '@m3ui-vue/m3ui-vue'

const senders = ['Ana Torres', 'Luis Gómez', 'Marta Ruiz', 'Diego Pérez', 'Sofía Lima', 'Pablo Ortiz', 'Carla Vidal', 'Jorge Molina']
const subjects = ['Weekly sync notes', 'Invoice #2048', 'Design review', 'Lunch on Friday?', 'Release checklist', 'Re: API changes', 'Trip photos', 'Contract draft']
let mailSeq = 0
function makeMail() {
  const i = mailSeq++
  return { id: i, from: senders[i % senders.length]!, subject: subjects[(i * 3) % subjects.length]! }
}
const inbox = ref(Array.from({ length: 8 }, makeMail))
const refreshing = ref(false)
function refreshInbox() {
  refreshing.value = true
  setTimeout(() => {
    inbox.value = [makeMail(), makeMail(), ...inbox.value]
    refreshing.value = false
  }, 1200)
}`"
    >
      <MPullToRefresh
        :refreshing="inboxRefreshing"
        @refresh="refreshInbox"
        class="h-80 w-full max-w-md rounded-xl bg-surface-container-low"
      >
        <MList>
          <MListItem
            v-for="mail in inbox"
            :key="mail.id"
            leading="avatar"
            :avatar-name="mail.from"
            :title="mail.from"
            :subtitle="mail.subject"
          />
        </MList>
      </MPullToRefresh>
    </ComponentDemo>

    <ComponentDemo
      title="Indicator variants"
      description="variant picks the indicator, each one a Compose original. loading (the default) is the M3 Expressive contained loading indicator: its shape morphs as you pull and it keeps turning past the threshold. arrow is the baseline indicator: a raised surface-container-high circle whose arc and arrow grow and turn with the pull, turning solid at the threshold, then a spinner. scale is the same one also growing from nothing as it comes down. linear is a progress bar across the top that fills with the pull."
      :code="`<div class=&quot;flex w-full flex-col items-start gap-3&quot;>
  <MSegmentedButton v-model=&quot;variant&quot; :options=&quot;options&quot; />
  <MPullToRefresh
    :variant=&quot;variant&quot;
    :refreshing=&quot;refreshing&quot;
    @refresh=&quot;onRefresh&quot;
    class=&quot;h-64 w-full max-w-sm rounded-lg border border-outline-variant&quot;
  >
    <ul class=&quot;divide-y divide-outline-variant&quot;>
      <li v-for=&quot;n in 12&quot; :key=&quot;n&quot; class=&quot;px-4 py-3 text-body-medium&quot;>Item {{ n }}</li>
    </ul>
  </MPullToRefresh>
  <span class=&quot;text-label-medium text-on-surface-variant&quot;>Refreshed {{ count }} times</span>
</div>`"
      :script="`import { ref } from 'vue'
import { MPullToRefresh, MSegmentedButton } from '@m3ui-vue/m3ui-vue'

type PtrVariant = 'loading' | 'arrow' | 'scale' | 'linear'
const variant = ref<PtrVariant>('arrow')
const options = [
  { value: 'loading' as const, label: 'loading' },
  { value: 'arrow' as const, label: 'arrow' },
  { value: 'scale' as const, label: 'scale' },
  { value: 'linear' as const, label: 'linear' },
]
const refreshing = ref(false)
const count = ref(0)
function onRefresh() {
  refreshing.value = true
  setTimeout(() => {
    count.value++
    refreshing.value = false
  }, 1500)
}`"
    >
      <div class="flex w-full flex-col items-start gap-3">
        <MSegmentedButton v-model="variant" :options="variantOptions" />
        <MPullToRefresh
          :variant="variant"
          :refreshing="variantRefreshing"
          @refresh="refreshVariant"
          class="h-64 w-full max-w-sm rounded-lg border border-outline-variant"
        >
          <ul class="divide-y divide-outline-variant">
            <li v-for="n in 12" :key="n" class="px-4 py-3 text-body-medium">Item {{ n }}</li>
          </ul>
        </MPullToRefresh>
        <span class="text-label-medium text-on-surface-variant">Refreshed {{ variantCount }} times</span>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Custom indicator"
      description="The #indicator slot replaces the indicator and still slides down with the pull. It gets progress (the pull as a fraction of the threshold, up to 2) and refreshing. This is Compose's custom indicator sample: a determinate MCircleProgressBar that fills with the pull, indeterminate while refreshing."
      :code="`<MPullToRefresh
  :refreshing=&quot;refreshing&quot;
  @refresh=&quot;onRefresh&quot;
  class=&quot;h-64 w-full max-w-sm rounded-lg border border-outline-variant&quot;
>
  <template #indicator=&quot;{ progress, refreshing }&quot;>
    <MCircleProgressBar v-if=&quot;refreshing&quot; variant=&quot;circle&quot; indeterminate track-color=&quot;transparent&quot; />
    <MCircleProgressBar v-else variant=&quot;circle&quot; :value=&quot;progress * 100&quot; track-color=&quot;transparent&quot; />
  </template>
  <ul class=&quot;divide-y divide-outline-variant&quot;>
    <li v-for=&quot;n in 12&quot; :key=&quot;n&quot; class=&quot;px-4 py-3 text-body-medium&quot;>Item {{ n }}</li>
  </ul>
</MPullToRefresh>`"
      :script="`import { ref } from 'vue'
import { MPullToRefresh, MCircleProgressBar } from '@m3ui-vue/m3ui-vue'

const refreshing = ref(false)
function onRefresh() {
  refreshing.value = true
  setTimeout(() => (refreshing.value = false), 1500)
}`"
    >
      <MPullToRefresh
        :refreshing="customRefreshing"
        @refresh="refreshCustom"
        class="h-64 w-full max-w-sm rounded-lg border border-outline-variant"
      >
        <template #indicator="{ progress, refreshing }">
          <MCircleProgressBar v-if="refreshing" variant="circle" indeterminate track-color="transparent" />
          <MCircleProgressBar v-else variant="circle" :value="progress * 100" track-color="transparent" />
        </template>
        <ul class="divide-y divide-outline-variant">
          <li v-for="n in 12" :key="n" class="px-4 py-3 text-body-medium">Item {{ n }}</li>
        </ul>
      </MPullToRefresh>
    </ComponentDemo>

    <ComponentDemo
      title="Color, size and threshold"
      description="color picks the indicator's M3 role, size its diameter, and threshold how far the indicator has to come down (the finger travels twice that, as in Compose). This one triggers with a shorter 60px pull (120px of finger, against the default 80/160) and shows a smaller tertiary indicator."
      :code="`<div class=&quot;flex w-full flex-col gap-2&quot;>
  <MPullToRefresh
    :refreshing=&quot;refreshing&quot;
    color=&quot;tertiary&quot;
    :size=&quot;40&quot;
    :threshold=&quot;60&quot;
    @refresh=&quot;onRefresh&quot;
    class=&quot;h-64 w-full max-w-sm rounded-lg border border-outline-variant&quot;
  >
    <ul class=&quot;divide-y divide-outline-variant&quot;>
      <li v-for=&quot;item in items&quot; :key=&quot;item&quot; class=&quot;px-4 py-3 text-body-medium&quot;>{{ item }}</li>
    </ul>
  </MPullToRefresh>
  <span class=&quot;text-label-medium text-on-surface-variant&quot;>Refreshed {{ count }} times</span>
</div>`"
      :script="`import { ref } from 'vue'
import { MPullToRefresh } from '@m3ui-vue/m3ui-vue'

const items = Array.from({ length: 12 }, (_, i) => \`Item \${i + 1}\`)
const refreshing = ref(false)
const count = ref(0)
function onRefresh() {
  refreshing.value = true
  setTimeout(() => {
    count.value++
    refreshing.value = false
  }, 1200)
}`"
    >
      <div class="flex w-full flex-col gap-2">
        <MPullToRefresh
          :refreshing="tunedRefreshing"
          color="tertiary"
          :size="40"
          :threshold="60"
          @refresh="refreshTuned"
          class="h-64 w-full max-w-sm rounded-lg border border-outline-variant"
        >
          <ul class="divide-y divide-outline-variant">
            <li v-for="item in tunedItems" :key="item" class="px-4 py-3 text-body-medium">{{ item }}</li>
          </ul>
        </MPullToRefresh>
        <span class="text-label-medium text-on-surface-variant">Refreshed {{ tunedCount }} times</span>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Disabled"
      description="disabled turns the gesture off and the container keeps scrolling normally. Toggle it and try pulling."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <div class=&quot;flex flex-wrap items-center gap-4&quot;>
    <MSwitch v-model=&quot;enabled&quot; label=&quot;Pull to refresh&quot; />
    <span class=&quot;text-label-medium text-on-surface-variant&quot;>
      {{ lastRefresh ? \`Last refresh: \${lastRefresh}\` : 'Not refreshed yet' }}
    </span>
  </div>
  <MPullToRefresh
    :disabled=&quot;!enabled&quot;
    :refreshing=&quot;refreshing&quot;
    @refresh=&quot;onRefresh&quot;
    class=&quot;h-48 w-full max-w-sm rounded-lg border border-outline-variant&quot;
  >
    <ul class=&quot;divide-y divide-outline-variant&quot;>
      <li v-for=&quot;n in 10&quot; :key=&quot;n&quot; class=&quot;px-4 py-3 text-body-medium&quot;>Item {{ n }}</li>
    </ul>
  </MPullToRefresh>
</div>`"
      :script="`import { ref } from 'vue'
import { MPullToRefresh, MSwitch } from '@m3ui-vue/m3ui-vue'

const enabled = ref(true)
const refreshing = ref(false)
const lastRefresh = ref<string | null>(null)
function onRefresh() {
  refreshing.value = true
  setTimeout(() => {
    lastRefresh.value = new Date().toLocaleTimeString()
    refreshing.value = false
  }, 1000)
}`"
    >
      <div class="flex w-full flex-col gap-3">
        <div class="flex flex-wrap items-center gap-4">
          <MSwitch v-model="ptrEnabled" label="Pull to refresh" />
          <span class="text-label-medium text-on-surface-variant">
            {{ toggledLast ? `Last refresh: ${toggledLast}` : 'Not refreshed yet' }}
          </span>
        </div>
        <MPullToRefresh
          :disabled="!ptrEnabled"
          :refreshing="toggledRefreshing"
          @refresh="refreshToggled"
          class="h-48 w-full max-w-sm rounded-lg border border-outline-variant"
        >
          <ul class="divide-y divide-outline-variant">
            <li v-for="n in 10" :key="n" class="px-4 py-3 text-body-medium">Item {{ n }}</li>
          </ul>
        </MPullToRefresh>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Short content"
      description="The pull still works when the content doesn't fill the container and there's nothing to scroll, such as an empty or nearly empty list. Each refresh adds one item."
      :code="`<MPullToRefresh
  :refreshing=&quot;refreshing&quot;
  @refresh=&quot;onRefresh&quot;
  class=&quot;h-56 w-full max-w-sm rounded-lg border border-outline-variant&quot;
>
  <ul class=&quot;divide-y divide-outline-variant&quot;>
    <li v-for=&quot;item in items&quot; :key=&quot;item&quot; class=&quot;px-4 py-3 text-body-medium&quot;>{{ item }}</li>
  </ul>
</MPullToRefresh>`"
      :script="`import { ref } from 'vue'
import { MPullToRefresh } from '@m3ui-vue/m3ui-vue'

const items = ref(['Only item'])
const refreshing = ref(false)
function onRefresh() {
  refreshing.value = true
  setTimeout(() => {
    items.value = [...items.value, \`Item \${items.value.length + 1}\`]
    refreshing.value = false
  }, 1000)
}`"
    >
      <MPullToRefresh
        :refreshing="shortRefreshing"
        @refresh="refreshShort"
        class="h-56 w-full max-w-sm rounded-lg border border-outline-variant"
      >
        <ul class="divide-y divide-outline-variant">
          <li v-for="item in shortItems" :key="item" class="px-4 py-3 text-body-medium">{{ item }}</li>
        </ul>
      </MPullToRefresh>
    </ComponentDemo>

    <ComponentDemo
      title="Programmatic refresh"
      description="Setting refreshing to true without a drag also shows the indicator, so a refresh button and the pull gesture can share the same state. Pulling is ignored while a refresh is in progress."
      :code="`<div class=&quot;flex w-full flex-col items-start gap-3&quot;>
  <MButton variant=&quot;tonal&quot; icon=&quot;refresh&quot; :disabled=&quot;refreshing&quot; @click=&quot;onRefresh&quot;>Sync</MButton>
  <MPullToRefresh
    :refreshing=&quot;refreshing&quot;
    @refresh=&quot;onRefresh&quot;
    class=&quot;h-64 w-full max-w-sm rounded-lg border border-outline-variant&quot;
  >
    <ul class=&quot;divide-y divide-outline-variant&quot;>
      <li v-for=&quot;item in items&quot; :key=&quot;item&quot; class=&quot;px-4 py-3 text-body-medium&quot;>{{ item }}</li>
    </ul>
  </MPullToRefresh>
</div>`"
      :script="`import { ref } from 'vue'
import { MPullToRefresh, MButton } from '@m3ui-vue/m3ui-vue'

const items = ref(Array.from({ length: 10 }, (_, i) => \`Row \${i + 1}\`))
const refreshing = ref(false)
function onRefresh() {
  if (refreshing.value) return
  refreshing.value = true
  setTimeout(() => {
    items.value = [\`Synced · \${new Date().toLocaleTimeString()}\`, ...items.value]
    refreshing.value = false
  }, 1500)
}`"
    >
      <div class="flex w-full flex-col items-start gap-3">
        <MButton variant="tonal" icon="refresh" :disabled="progRefreshing" @click="refreshProg">Sync</MButton>
        <MPullToRefresh
          :refreshing="progRefreshing"
          @refresh="refreshProg"
          class="h-64 w-full max-w-sm rounded-lg border border-outline-variant"
        >
          <ul class="divide-y divide-outline-variant">
            <li v-for="item in progItems" :key="item" class="px-4 py-3 text-body-medium">{{ item }}</li>
          </ul>
        </MPullToRefresh>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Scrolling from code and KeepAlive"
      description="A template ref exposes scrollEl (the element that scrolls) and scrollTo(), e.g. for a back-to-top button or a 'new posts' pill. Inside a KeepAlive it keeps its scroll position on its own: scroll News down, switch to Saved and back."
      :code="`<div class=&quot;flex w-full flex-col items-start gap-3&quot;>
  <div class=&quot;flex flex-wrap items-center gap-3&quot;>
    <MSegmentedButton v-model=&quot;tab&quot; :options=&quot;tabs&quot; />
    <MButton
      variant=&quot;tonal&quot;
      icon=&quot;vertical_align_top&quot;
      :disabled=&quot;tab !== 'news'&quot;
      @click=&quot;pull?.scrollTo({ top: 0, behavior: 'smooth' })&quot;
    >
      Back to top
    </MButton>
  </div>
  <KeepAlive>
    <MPullToRefresh
      v-if=&quot;tab === 'news'&quot;
      key=&quot;news&quot;
      ref=&quot;pull&quot;
      :refreshing=&quot;refreshing&quot;
      @refresh=&quot;onRefresh&quot;
      class=&quot;h-64 w-full max-w-sm rounded-lg border border-outline-variant&quot;
    >
      <ul class=&quot;divide-y divide-outline-variant&quot;>
        <li v-for=&quot;n in 40&quot; :key=&quot;n&quot; class=&quot;px-4 py-3 text-body-medium&quot;>Story {{ n }}</li>
      </ul>
    </MPullToRefresh>
    <MPullToRefresh
      v-else
      key=&quot;saved&quot;
      :refreshing=&quot;refreshing&quot;
      @refresh=&quot;onRefresh&quot;
      class=&quot;h-64 w-full max-w-sm rounded-lg border border-outline-variant&quot;
    >
      <ul class=&quot;divide-y divide-outline-variant&quot;>
        <li v-for=&quot;n in 20&quot; :key=&quot;n&quot; class=&quot;px-4 py-3 text-body-medium&quot;>Saved {{ n }}</li>
      </ul>
    </MPullToRefresh>
  </KeepAlive>
</div>`"
      :script="`import { ref } from 'vue'
import { MPullToRefresh, MSegmentedButton, MButton } from '@m3ui-vue/m3ui-vue'

const tab = ref<'news' | 'saved'>('news')
const tabs = [{ value: 'news' as const, label: 'News' }, { value: 'saved' as const, label: 'Saved' }]
const pull = ref<InstanceType<typeof MPullToRefresh>>()
const refreshing = ref(false)
function onRefresh() {
  refreshing.value = true
  setTimeout(() => (refreshing.value = false), 1000)
}`"
    >
      <div class="flex w-full flex-col items-start gap-3">
        <div class="flex flex-wrap items-center gap-3">
          <MSegmentedButton v-model="feedTab" :options="feedTabs" />
          <MButton
            variant="tonal"
            icon="vertical_align_top"
            :disabled="feedTab !== 'news'"
            @click="feedPull?.scrollTo({ top: 0, behavior: 'smooth' })"
          >
            Back to top
          </MButton>
        </div>
        <KeepAlive>
          <MPullToRefresh
            v-if="feedTab === 'news'"
            key="news"
            ref="feedPull"
            :refreshing="feedRefreshing"
            @refresh="refreshFeed"
            class="h-64 w-full max-w-sm rounded-lg border border-outline-variant"
          >
            <ul class="divide-y divide-outline-variant">
              <li v-for="n in 40" :key="n" class="px-4 py-3 text-body-medium">Story {{ n }}</li>
            </ul>
          </MPullToRefresh>
          <MPullToRefresh
            v-else
            key="saved"
            :refreshing="feedRefreshing"
            @refresh="refreshFeed"
            class="h-64 w-full max-w-sm rounded-lg border border-outline-variant"
          >
            <ul class="divide-y divide-outline-variant">
              <li v-for="n in 20" :key="n" class="px-4 py-3 text-body-medium">Saved {{ n }}</li>
            </ul>
          </MPullToRefresh>
        </KeepAlive>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="pullToRefreshProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="pullToRefreshEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="pullToRefreshSlots" />

    <MCard class="mt-4 border-s-4 border-s-tertiary p-5">
      <p class="mb-2 text-title-small font-medium">Exposed (via template ref)</p>
      <pre class="overflow-x-auto rounded-lg bg-surface-container p-3 text-body-small"><code>scrollEl: HTMLElement           — The element that scrolls the slot's content
scrollTo(options: ScrollToOptions) — Scrolls it, like Element.scrollTo()</code></pre>
    </MCard>

    <ComponentPager current="MPullToRefresh" />
  </div>
</template>
