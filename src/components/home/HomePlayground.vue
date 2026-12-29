<script setup lang="ts">
import { tr } from '@/i18n'
// The home's 2.0 playground: an asymmetric bento of live M3 Expressive pieces, each tile linking to its docs page.
// Every demo is the real component with its real props; nothing here animates on its own except MLoadingIndicator,
// which only runs while its tile is on screen.
import { computed, ref, watch } from 'vue'
import {
  MButton, MButtonGroup, MCarousel, MDialog, MDivider, MFab, MFabMenu, MIcon, MIconButton, MLoadingIndicator,
  MMenu, MMenuGroup, MMenuItem, MNavigationRail, MShape, MSlider, MSplitButton, MSwitch, MTextField,
  MToggleButton, MToolbar, useToast, useWindowSizeClass, vReveal,
} from '@m3ui-vue/m3ui-vue'
import type { ButtonGroupOption, FabMenuItem, NavRailItem, ShapeName, SplitButtonItem } from '@m3ui-vue/m3ui-vue'
import HomeTile from './HomeTile.vue'
import { useInView } from './useInView'
import { emitDemo } from './demoEvent'

const toast = useToast()
const base = '/components'

// ── Button group: the pressed button grows and its neighbors make room ──
const view = ref<string | null>('week')
const viewOptions: ButtonGroupOption<string>[] = [
  { value: 'day', label: 'Day', icon: 'today' },
  { value: 'week', label: 'Week', icon: 'date_range' },
  { value: 'month', label: 'Month', icon: 'calendar_month' },
]
const format = ref<string[]>(['bold'])
const formatOptions: ButtonGroupOption<string>[] = [
  { value: 'bold', icon: 'format_bold', ariaLabel: 'Bold' },
  { value: 'italic', icon: 'format_italic', ariaLabel: 'Italic' },
  { value: 'underline', icon: 'format_underlined', ariaLabel: 'Underline' },
  { value: 'strike', icon: 'format_strikethrough', ariaLabel: 'Strikethrough' },
]
watch([view, format], ([v, f]) => emitDemo('button-group', { view: v, format: f }))

// ── Loading indicator: indeterminate loop (only while visible) + determinate morph driven by a slider ──
const loadingTile = ref<HTMLElement | null>(null)
const loadingVisible = useInView(loadingTile)
const progress = ref(40)
function onProgressDone(v: number | [number, number]) {
  if (v === 100) { emitDemo('loading-full'); emitDemo('slider-max', 'progress') }
  else if (v === 0) emitDemo('slider-min', 'progress')
}

// ── Shape morph toggles ──
const playing = ref(false)
const liked = ref(true)
const saved = ref(false)
const following = ref(false)
const wifi = ref(true)
watch([playing, liked, saved, following], (now, before) => {
  if (now.some((v, i) => v && !before[i])) emitDemo('toggle-on')
})
watch(wifi, (on) => emitDemo(on ? 'switch-on' : 'switch-off'))

// ── Split button ──
const lastAction = ref(tr('Nothing saved yet'))
const shareOpen = ref(false)
const splitItems: SplitButtonItem[] = [
  { label: 'Save as draft', icon: 'draft', onClick: () => runAction(tr('Saved as a draft')) },
  { label: 'Save a copy', icon: 'file_copy', onClick: () => runAction(tr('Saved a copy')) },
  { label: 'Share…', icon: 'share', onClick: () => { shareOpen.value = true; emitDemo('dialog-open', 'share') } },
]
function runAction(text: string) {
  lastAction.value = text
  emitDemo('split-action', text)
}

// ── Tonal fields ──
const name = ref('')
const site = ref('m3ui')
let typedOnce = false
watch([name, site], () => {
  if (typedOnce) return
  typedOnce = true
  emitDemo('text-typed')
})

// ── Slider tiers ──
const volume = ref(60)
const brightness = ref(35)
const warmth = ref(70)
function onSliderDone(which: string, v: number | [number, number], max = 100) {
  if (v === max) emitDemo('slider-max', which)
  else if (v === 0) emitDemo('slider-min', which)
}

// ── Floating toolbar ──
const toolbarExpanded = ref(true)
const tool = ref('brush')
const tools = [
  { id: 'brush', icon: 'brush', label: 'Brush' },
  { id: 'shapes', icon: 'interests', label: 'Shapes' },
  { id: 'text', icon: 'title', label: 'Text' },
  { id: 'eraser', icon: 'ink_eraser', label: 'Eraser' },
]
function pickTool(id: string) {
  tool.value = id
  emitDemo('toolbar-action', id)
}
const toolLabel = computed(() => tools.find((t) => t.id === tool.value)?.label ?? '')
const canvasShapes: { shape: ShapeName; cls: string }[] = [
  { shape: 'Sunny', cls: 'start-[8%] top-[14%] h-16 w-16 text-primary' },
  { shape: 'Pill', cls: 'end-[12%] top-[10%] h-12 w-12 text-tertiary' },
  { shape: 'Clover4Leaf', cls: 'start-[42%] top-[26%] h-10 w-10 text-secondary' },
]

// ── FAB menu ──
const fabOpen = ref(false)
watch(fabOpen, (open) => { if (open) emitDemo('fab-menu-open') })
const fabItems: FabMenuItem[] = [
  { icon: 'edit_note', label: 'Note', onClick: () => fabPick('Note') },
  { icon: 'photo_camera', label: 'Photo', onClick: () => fabPick('Photo') },
  { icon: 'mic', label: 'Voice memo', onClick: () => fabPick('Voice memo') },
  { icon: 'checklist', label: 'Checklist', onClick: () => fabPick('Checklist') },
]
function fabPick(label: string) {
  toast.info(`New ${label.toLowerCase()}`)
  emitDemo('fab-menu-item', label)
}

// ── Navigation rail ──
const railValue = ref<string | number>('inbox')
const railExpanded = ref(false)
const railItems: NavRailItem[] = [
  { value: 'inbox', label: 'Inbox', icon: 'inbox', badge: 3 },
  { value: 'starred', label: 'Starred', icon: 'star' },
  { value: 'sent', label: 'Sent', icon: 'send' },
  { value: 'settings', label: 'Settings', icon: 'settings', section: 'bottom' },
]
const railShapes: Record<string, ShapeName> = { inbox: 'Cookie6Sided', starred: 'Sunny', sent: 'Arrow', settings: 'Cookie12Sided' }
watch(railValue, (v) => emitDemo('rail-select', v))
function toggleRail() {
  railExpanded.value = !railExpanded.value
  emitDemo('rail-expand', railExpanded.value)
}
const railLabel = computed(() => railItems.find((i) => i.value === railValue.value)?.label ?? '')

// ── Expressive menu ──
const sort = ref('date')
// The menu's options in the page's language, lowercase as they read mid-sentence
const optionLabels: Record<string, string> = { date: tr('Date'), name: tr('Name'), size: tr('Size'), photos: tr('Photos'), videos: tr('Videos'), screenshots: tr('Screenshots') }
const optionLabel = (v: string) => (optionLabels[v] ?? v).toLowerCase()
const show = ref<string[]>(['photos', 'videos'])
watch([sort, show], ([s, sh]) => emitDemo('menu-select', { sort: s, show: sh }), { deep: true })

// ── Carousel ──
interface Slide { title: string; caption: string; shape: ShapeName; tone: string }
const slides: Slide[] = [
  { title: 'Springs', caption: 'Motion with weight', shape: 'SoftBurst', tone: 'bg-primary text-on-primary' },
  { title: 'Shapes', caption: '35 that morph', shape: 'Cookie9Sided', tone: 'bg-tertiary-container text-on-tertiary-container' },
  { title: 'Color', caption: 'From any seed', shape: 'Flower', tone: 'bg-secondary text-on-secondary' },
  { title: 'Type', caption: 'Emphasized scale', shape: 'Gem', tone: 'bg-primary-container text-on-primary-container' },
  { title: 'Groups', caption: 'Buttons that share', shape: 'Clover8Leaf', tone: 'bg-tertiary text-on-tertiary' },
  { title: 'Toolbars', caption: 'Float or dock', shape: 'Pill', tone: 'bg-secondary-container text-on-secondary-container' },
  { title: 'Menus', caption: 'Grouped, shaped', shape: 'Puffy', tone: 'bg-surface-container-highest text-on-surface' },
]
const slide = ref(0)
watch(slide, (i) => emitDemo('carousel-move', slides[i]?.title))
// The medium group is wider than a 360px phone's tile: small there
const { widthClass } = useWindowSizeClass()
const compactWindow = computed(() => widthClass.value === 'compact')
</script>

<template>
  <div class="@container">
  <div class="grid grid-cols-1 gap-3 @3xl:grid-cols-6 @3xl:gap-4">
    <!-- Button group -->
    <HomeTile v-reveal name="MButtonGroup" :to="`${base}/buttons/mbuttongroup`" title="Press one. Its neighbors make room." tone="high" class="@3xl:col-span-4">
      <div class="flex flex-col items-start gap-5">
        <MButtonGroup v-model="view" :options="viewOptions" :size="compactWindow ? 'sm' : 'md'" selection-required />
        <MButtonGroup v-model="format" :options="formatOptions" variant="connected" multi-select button-variant="tonal" />
      </div>
    </HomeTile>

    <!-- Loading indicator -->
    <HomeTile v-reveal name="MLoadingIndicator" :to="`${base}/feedback/mloadingindicator`" title="Shapes that never sit still." tone="primary" class="@3xl:col-span-2 @3xl:row-span-2">
      <div ref="loadingTile" class="flex flex-col items-center gap-6">
        <div class="flex h-[120px] items-center justify-center">
          <MLoadingIndicator v-if="loadingVisible" contained color="tertiary" :size="120" label="Loading demo" />
          <span v-else class="block h-[120px] w-[120px] rounded-full bg-tertiary-container" aria-hidden="true" />
        </div>
        <div class="flex w-full items-center gap-4 rounded-[24px] bg-surface-container-lowest p-4 text-on-surface">
          <MLoadingIndicator :progress="progress / 100" :size="56" :label="`Progress ${progress}%`" />
          <div class="min-w-0 flex-1">
            <p class="text-label-large">Determinate</p>
            <p class="text-headline-small font-medium tabular-nums">{{ progress }}%</p>
          </div>
        </div>
        <MSlider v-model="progress" class="w-full" size="sm" label="Progress" @change="onProgressDone" />
        <p class="text-body-medium text-on-primary-container/80">
          Indeterminate, it loops through seven shapes. Drag the slider: the circle grows into a soft burst.
        </p>
      </div>
    </HomeTile>

    <!-- Morph toggles -->
    <HomeTile v-reveal name="MIconButton · MToggleButton" :to="`${base}/buttons/miconbutton`" title="Squish, then settle." tone="tertiary" class="@3xl:col-span-2">
      <div class="flex flex-col gap-5">
        <div class="flex flex-wrap items-center gap-2">
          <MIconButton v-model:checked="playing" morph icon="play_arrow" checked-icon="pause" variant="filled" size="md" label="Play" />
          <MIconButton v-model:checked="liked" morph icon="favorite" variant="tonal" size="md" label="Like" />
          <MIconButton v-model:checked="saved" morph icon="bookmark" variant="outlined" size="md" label="Save" />
        </div>
        <div class="flex flex-wrap items-center gap-4">
          <MToggleButton v-model:checked="following" :icon="following ? 'check' : 'person_add'" variant="filled">
            {{ following ? 'Following' : 'Follow' }}
          </MToggleButton>
          <MSwitch v-model="wifi" checked-icon="wifi" unchecked-icon="wifi_off" label="Wi-Fi" />
        </div>
      </div>
    </HomeTile>

    <!-- Split button -->
    <HomeTile v-reveal name="MSplitButton" :to="`${base}/buttons/msplitbutton`" title="One action, more behind it." tone="surface" class="@3xl:col-span-2">
      <div class="flex flex-col items-start gap-4">
        <MSplitButton label="Save" icon="save" variant="filled" size="md" :items="splitItems" @click="runAction(tr('Saved'))" />
        <p class="flex items-center gap-2 text-body-medium text-on-surface-variant" aria-live="polite">
          <MIcon name="history" :size="18" /> {{ lastAction }}
        </p>
      </div>
    </HomeTile>

    <!-- Tonal fields -->
    <HomeTile v-reveal name="MTextField tonal" :to="`${base}/inputs/mtextfield`" title="Fields, softened." tone="secondary" class="@3xl:col-span-3">
      <div class="flex flex-col gap-3 rounded-[24px] bg-surface p-4 text-on-surface">
        <MTextField v-model="name" tonal label="Your name" leading-icon="person" leading-icon-filled />
        <MTextField v-model="site" tonal variant="outlined" label="Website" prefix="https://" suffix=".dev" leading-icon="language" />
      </div>
    </HomeTile>

    <!-- Slider tiers -->
    <HomeTile v-reveal name="MSlider" :to="`${base}/inputs/mslider`" title="Thick enough to grab." tone="high" class="@3xl:col-span-3">
      <div class="flex flex-col gap-4">
        <MSlider v-model="volume" size="lg" icon="volume_up" label="Volume" @change="onSliderDone('volume', $event)" />
        <MSlider v-model="brightness" size="md" icon="brightness_5" color="secondary" label="Brightness" @change="onSliderDone('brightness', $event)" />
        <MSlider v-model="warmth" size="sm" color="tertiary" :step="10" stops label="Warmth" @change="onSliderDone('warmth', $event)" />
      </div>
    </HomeTile>

    <!-- Floating toolbar -->
    <HomeTile v-reveal name="MToolbar floating" :to="`${base}/navigation/mtoolbar`" title="Tools that float, and fold away." tone="highest" class="@3xl:col-span-4">
      <div class="relative flex h-60 items-end justify-center overflow-hidden rounded-[24px] bg-surface-container-lowest p-4">
        <MShape v-for="s in canvasShapes" :key="s.shape" :shape="s.shape" class="absolute opacity-80" :class="s.cls" aria-hidden="true" />
        <p class="absolute end-4 top-4 text-label-large text-on-surface-variant" aria-live="polite">{{ toolLabel }}</p>
        <MToolbar v-model:expanded="toolbarExpanded" variant="floating" color="primary" fab-position="end" class="relative">
          <MIconButton
            v-for="t in tools"
            :key="t.id"
            :icon="t.icon"
            :label="t.label"
            :checked="tool === t.id"
            morph
            @update:checked="pickTool(t.id)"
          />
          <template #fab>
            <MFab
              :icon="toolbarExpanded ? 'unfold_less' : 'edit'"
              :aria-label="toolbarExpanded ? 'Fold the toolbar' : 'Open the toolbar'"
              color="tertiary"
              @click="toolbarExpanded = !toolbarExpanded"
            />
          </template>
        </MToolbar>
      </div>
    </HomeTile>

    <!-- FAB menu -->
    <HomeTile v-reveal name="MFabMenu" :to="`${base}/buttons/mfabmenu`" title="A FAB that unfolds." tone="tertiary" class="@3xl:col-span-2">
      <div class="flex min-h-48 flex-1 items-end justify-end">
        <MFabMenu v-model="fabOpen" icon="add" :items="fabItems" color="primary" aria-label="Create" />
      </div>
    </HomeTile>

    <!-- Navigation rail -->
    <HomeTile v-reveal name="MNavigationRail" :to="`${base}/navigation/mnavigationrail`" title="A rail that widens." tone="low" class="@3xl:col-span-3">
      <div class="flex h-[22rem] overflow-hidden rounded-[24px] bg-surface">
        <MNavigationRail v-model="railValue" :items="railItems" :expanded="railExpanded" :divider="false" :safe-area="false">
          <template #menu>
            <MIconButton :icon="railExpanded ? 'menu_open' : 'menu'" :label="railExpanded ? 'Collapse' : 'Expand'" @click="toggleRail" />
          </template>
        </MNavigationRail>
        <div class="flex min-w-0 flex-1 flex-col items-center justify-center gap-3 bg-surface-container p-4 text-center">
          <MShape :shape="railShapes[railValue as string] ?? 'Circle'" class="h-20 w-20 text-primary" aria-hidden="true" />
          <p class="truncate text-title-large">{{ railLabel }}</p>
        </div>
      </div>
    </HomeTile>

    <!-- Expressive menu -->
    <HomeTile v-reveal name="MMenu expressive" :to="`${base}/navigation/mmenu`" title="Menus with groups and shape." tone="surface" class="@3xl:col-span-3">
      <div class="flex flex-col items-start gap-4">
        <div class="flex flex-wrap gap-3">
          <MMenu variant="expressive">
            <template #trigger>
              <MButton variant="tonal" size="md" morph icon="tune">View</MButton>
            </template>
            <MMenuGroup v-model="sort" title="Sort by">
              <MMenuItem value="name" icon="sort_by_alpha">Name</MMenuItem>
              <MMenuItem value="date" icon="schedule" supporting-text="Newest first">Date</MMenuItem>
              <MMenuItem value="size" icon="straighten">Size</MMenuItem>
            </MMenuGroup>
            <MMenuGroup v-model="show" title="Show" multiple>
              <MMenuItem value="photos" icon="image">Photos</MMenuItem>
              <MMenuItem value="videos" icon="movie">Videos</MMenuItem>
              <MMenuItem value="screenshots" icon="screenshot_monitor">Screenshots</MMenuItem>
            </MMenuGroup>
          </MMenu>
          <MMenu variant="expressive" color="vibrant">
            <template #trigger>
              <MButton variant="outlined" size="md" morph icon="palette">Vibrant</MButton>
            </template>
            <MMenuGroup v-model="sort" title="Sort by">
              <MMenuItem value="name">Name</MMenuItem>
              <MMenuItem value="date">Date</MMenuItem>
              <MMenuItem value="size">Size</MMenuItem>
            </MMenuGroup>
          </MMenu>
        </div>
        <MDivider />
        <p class="text-body-medium text-on-surface-variant">
          Sorted by <strong class="text-on-surface">{{ optionLabel(sort) }}</strong>, showing
          <strong class="text-on-surface">{{ show.length ? show.map(optionLabel).join(', ') : tr('nothing') }}</strong>.
        </p>
      </div>
    </HomeTile>

    <!-- Carousel -->
    <HomeTile v-reveal name="MCarousel" :to="`${base}/data-display/mcarousel`" title="Swipe it. Items breathe as they pass." tone="low" class="@3xl:col-span-6">
      <MCarousel v-model="slide" :items="slides" variant="uncontained" :item-size="240" height="220px" label="What's expressive in 2.0">
        <template #item="{ item }">
          <div class="relative flex h-full w-full flex-col justify-end p-5" :class="item.tone">
            <MShape :shape="item.shape" class="absolute end-4 top-4 h-20 w-20 opacity-90" aria-hidden="true" />
            <div style="opacity: var(--m3-carousel-reveal, 1)">
              <p class="text-headline-small font-medium">{{ item.title }}</p>
              <p class="text-body-medium opacity-80">{{ item.caption }}</p>
            </div>
          </div>
        </template>
      </MCarousel>
    </HomeTile>

    <MDialog v-model="shareOpen" title="Share this draft">
      <p class="text-body-medium text-on-surface-variant">
        A plain M3 dialog, opened from the split button's menu. Scrim, Escape, focus trap and scroll lock come with it.
      </p>
      <template #actions>
        <MButton variant="text" @click="shareOpen = false">Cancel</MButton>
        <MButton @click="shareOpen = false; runAction('Shared with the team')">Share</MButton>
      </template>
    </MDialog>
  </div>
  </div>
</template>
