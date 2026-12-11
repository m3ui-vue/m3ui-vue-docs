<script setup lang="ts">
import { ref } from 'vue'
import { MFab, MCard, MSwitch } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const fabExpanded = ref(true)

const fabProps: PropDef[] = [
  { name: 'icon', type: 'string', description: 'Material Symbol icon name' },
  { name: 'label', type: 'string', description: 'Extended FAB label text' },
  { name: 'expanded', type: 'boolean', default: 'true', description: 'Extended FAB only: false collapses it to a plain FAB (the label fades out and the width shrinks to a square), e.g. while the content scrolls' },
  { name: 'color', type: "'primary' | 'secondary' | 'tertiary' | 'surface'", default: "'primary' ('secondary' in MBottomAppBar)", description: 'Color scheme' },
  { name: 'size', type: "'small' | 'regular' | 'medium' | 'large'", default: "'regular'", description: "FAB size. With a label, small/medium/large are M3 Expressive's extended FABs (56/80/96px with 24/28/36px icons and bigger labels); regular is the baseline extended FAB. The large FAB's icon is 36px" },
  { name: 'iconPos', type: "'leading' | 'trailing'", default: "'leading'", description: "Extended FAB only: the icon before the label (Compose's only layout) or after it (the paddings mirror; it collapses toward the icon on that side)" },
  { name: 'visible', type: 'boolean', default: 'true', description: "Shows or hides the FAB: it scales to 20% toward visibleAlignment on FastSpatial and fades on FastEffects, then leaves the layout. Compose's Modifier.animateFloatingActionButton, e.g. to hide it while a list scrolls" },
  { name: 'visibleAlignment', type: "'center' | 'top' | 'bottom' | 'start' | 'end' | 'top-start' | 'top-end' | 'bottom-start' | 'bottom-end'", default: "'bottom-end'", description: 'The point the FAB scales toward when hidden and from when shown (start/end follow the text direction)' },
  { name: 'lowered', type: 'boolean', default: 'false', description: "Lowered elevation for less emphasis: level 1, level 2 on hover (FloatingActionButtonDefaults.loweredElevation)" },
  { name: 'toggle', type: 'boolean', default: 'false', description: "Toggle FAB (M3's ToggleFloatingActionButton): while checked it morphs into a 56dp circle in the role's strong color (primary instead of primary container) with a 20dp checkedIcon, inside a box of its unchecked size. MFabMenu's button. With a speed dial or #content it replaces the 45° icon turn" },
  { name: 'v-model:checked', type: 'boolean', description: "The toggle FAB's state, or the speed dial's / panel's open state" },
  { name: 'checkedIcon', type: 'string', default: "'close'", description: "The toggle FAB's icon while checked; it swaps in halfway through the morph" },
  { name: 'ariaLabel', type: 'string', description: "Accessible name; an icon-only FAB needs one (an extended FAB's label already is)" },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables interaction' },
  { name: 'items', type: 'SpeedDialItem[]', description: 'Speed-dial child items (see the type below)' },
  { name: 'direction', type: "'up' | 'down' | 'left' | 'right' | 'radial'", default: "'up'", description: 'Speed-dial expand direction' },
  { name: 'to', type: 'string | RouteLocationRaw', description: 'Vue Router destination — renders as RouterLink instead of button' },
  { name: 'persistent', type: 'boolean', default: 'false', description: 'Keep speed-dial open after clicking an item or clicking outside' },
  { name: 'align', type: "'start' | 'end'", default: "'start'", description: "#content panel (up/down): which edge a panel wider than the FAB anchors to, following the text direction (end is the FAB's left edge in RTL)" },
  { name: 'scrim', type: 'boolean', default: 'false', description: 'Dims the screen behind the #content panel while open' },
  { name: 'contentTransition', type: "'scale' | 'fade' | 'none'", default: "'scale'", description: 'How the #content panel animates open and closed' },
  { name: 'keepContent', type: 'boolean', default: 'false', description: 'Keeps the #content panel mounted after it first opens (hidden and inert while closed), so the slot can play its own close animation from the open slot prop' },
  { name: 'closeOnScroll', type: 'boolean', default: 'true', description: 'Closes the speed dial / panel when anything scrolls. False keeps it open and following the FAB, closing only once the FAB is scrolled out of sight' },
  { name: 'rippleColor', type: 'string', description: "Any CSS color for the press ripple; defaults to the FAB's content color. Same ripple as the v-ripple directive" },
  { name: 'motionScheme', type: "'expressive' | 'standard' | 'app'", description: "Motion scheme of the FAB's springs ('app' is createM3UI's motionScheme). Unset, the toggle FAB's morph uses Expressive (ToggleFloatingActionButton is an Expressive component, and overshoots there) and everything else follows the app" },
]

const fabEvents = [
  { name: 'click', payload: 'MouseEvent', description: 'Emitted when the FAB itself is clicked (not a speed-dial item)' },
  { name: 'update:checked', payload: 'boolean', description: "The toggle FAB's state, or the speed dial's / panel's open state, changed" },
]

const fabVisible = ref(true)
const fabChecked = ref(false)

const fabTypes: TypeDef[] = [
  {
    name: 'SpeedDialItem',
    fields: [
      { name: 'icon', type: 'string', required: true, description: 'Material Symbol name' },
      { name: 'label', type: 'string', description: 'Tooltip label (shown for up/down directions)' },
      { name: 'to', type: 'string | Record<string, any>', description: 'Vue Router destination (renders as RouterLink)' },
      { name: 'onClick', type: '() => void', description: 'Click handler' },
    ],
  },
]

const dialItems = [
  { icon: 'image', label: 'Photo', onClick: () => {} },
  { icon: 'videocam', label: 'Video', onClick: () => {} },
  { icon: 'mic', label: 'Audio', onClick: () => {} },
]

const activeLayer = ref('osm')
const activeLayers = ref<string[]>(['osm'])
const mapLayers = [
  { id: 'osm', label: 'OpenStreetMap', img: 'https://tile.openstreetmap.org/2/2/1.png' },
  { id: 'satellite', label: 'Satellite', img: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/2/1/2' },
  { id: 'topo', label: 'Topographic', img: 'https://tile.opentopomap.org/2/2/1.png' },
]
function toggleLayer(id: string) {
  const i = activeLayers.value.indexOf(id)
  if (i >= 0) activeLayers.value = activeLayers.value.filter(l => l !== id)
  else activeLayers.value = [...activeLayers.value, id]
}
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MFab</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A Floating Action Button for the primary action of a screen. Supports extended (icon+label), a speed-dial
        of small items, or a fully custom expanding panel via the <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">#content</code> slot.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Sizes"
      description="Small, regular, medium, and large floating action buttons."
      :code="`<template>
  <MFab icon=&quot;add&quot; size=&quot;small&quot; />
  <MFab icon=&quot;add&quot; size=&quot;regular&quot; />
  <MFab icon=&quot;add&quot; size=&quot;medium&quot; />
  <MFab icon=&quot;add&quot; size=&quot;large&quot; />
</template>`"
    >
      <div class="flex flex-col items-start gap-4">
        <MFab icon="add" size="small" />
        <MFab icon="add" size="regular" />
        <MFab icon="add" size="medium" />
        <MFab icon="add" size="large" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Colors"
      description="Four color schemes for the FAB."
      :code="`<template>
  <MFab icon=&quot;edit&quot; color=&quot;primary&quot; />
  <MFab icon=&quot;edit&quot; color=&quot;secondary&quot; />
  <MFab icon=&quot;edit&quot; color=&quot;tertiary&quot; />
  <MFab icon=&quot;edit&quot; color=&quot;surface&quot; />
</template>`"
    >
      <MFab icon="edit" color="primary" />
      <MFab icon="edit" color="secondary" />
      <MFab icon="edit" color="tertiary" />
      <MFab icon="edit" color="surface" />
    </ComponentDemo>

    <ComponentDemo
      title="Extended FAB"
      description="FAB with a text label for more context."
      :code="`<template>
  <MFab icon=&quot;add&quot; label=&quot;New item&quot; />
  <MFab icon=&quot;edit&quot; label=&quot;Compose&quot; color=&quot;tertiary&quot; />
</template>`"
    >
      <MFab icon="add" label="New item" />
      <MFab icon="edit" label="Compose" color="tertiary" />
    </ComponentDemo>

    <ComponentDemo
      title="Extended FAB Sizes"
      description="The baseline extended FAB, then M3 Expressive's small, medium and large ones: 56, 80 and 96px tall, with 24, 28 and 36px icons and title-medium, title-large and headline-small labels. Toggle the switch to collapse them to plain FABs, as you would while the content scrolls: the width springs like Compose's (the expressive sizes on FastSpatial both ways; the baseline one collapses on the slower DefaultSpatial and fades its label back in on DefaultEffects), and with the Expressive motion scheme it overshoots a little."
      :code="`<div class=&quot;flex flex-col gap-4&quot;>
  <label class=&quot;flex items-center gap-3 text-body-medium&quot;>
    <MSwitch v-model=&quot;expanded&quot; />
    Expanded
  </label>
  <div class=&quot;flex flex-wrap items-end gap-4&quot;>
    <MFab icon=&quot;edit&quot; label=&quot;Compose&quot; :expanded=&quot;expanded&quot; />
    <MFab icon=&quot;edit&quot; label=&quot;Compose&quot; size=&quot;small&quot; :expanded=&quot;expanded&quot; />
    <MFab icon=&quot;edit&quot; label=&quot;Compose&quot; size=&quot;medium&quot; :expanded=&quot;expanded&quot; />
    <MFab icon=&quot;edit&quot; label=&quot;Compose&quot; size=&quot;large&quot; :expanded=&quot;expanded&quot; />
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MSwitch, MFab } from '@m3ui-vue/m3ui-vue'

const expanded = ref(true)`"
    >
      <div class="flex flex-col gap-4">
        <label class="flex items-center gap-3 text-body-medium">
          <MSwitch v-model="fabExpanded" />
          Expanded
        </label>
        <div class="flex flex-wrap items-end gap-4">
          <MFab icon="edit" label="Compose" :expanded="fabExpanded" />
          <MFab icon="edit" label="Compose" size="small" :expanded="fabExpanded" />
          <MFab icon="edit" label="Compose" size="medium" :expanded="fabExpanded" />
          <MFab icon="edit" label="Compose" size="large" :expanded="fabExpanded" />
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Icon position and lowered elevation"
      description="iconPos=&quot;trailing&quot; puts the icon after the label (not in Compose's icon + text FAB; the paddings mirror and it collapses toward the icon). lowered uses M3's lowered elevation (level 1, 2 on hover) for a FAB that should stand out less."
      :code="`<MFab icon=&quot;arrow_forward&quot; label=&quot;Next&quot; icon-pos=&quot;trailing&quot; />
<MFab icon=&quot;arrow_forward&quot; label=&quot;Next&quot; size=&quot;medium&quot; icon-pos=&quot;trailing&quot; :expanded=&quot;fabExpanded&quot; />
<MFab icon=&quot;edit&quot; label=&quot;Compose&quot; lowered />
<MFab icon=&quot;add&quot; lowered />`"
      :script="`import { ref } from 'vue'
import { MFab } from '@m3ui-vue/m3ui-vue'

const fabExpanded = ref(true)`"
    >
      <MFab icon="arrow_forward" label="Next" icon-pos="trailing" />
      <MFab icon="arrow_forward" label="Next" size="medium" icon-pos="trailing" :expanded="fabExpanded" />
      <MFab icon="edit" label="Compose" lowered />
      <MFab icon="add" lowered />
    </ComponentDemo>

    <ComponentDemo
      title="Show and hide"
      description="visible animates the FAB in and out like Compose's animateFloatingActionButton: it scales to 20% toward visibleAlignment and fades, then takes no space. Bind it to your scroll position to hide the FAB while a list scrolls."
      :code="`<div class=&quot;flex w-full flex-col gap-4&quot;>
  <label class=&quot;flex items-center gap-3 text-body-medium&quot;>
    <MSwitch v-model=&quot;visible&quot; />
    Visible
  </label>
  <div class=&quot;flex h-28 items-end justify-end gap-4 rounded-xl bg-surface-container-low p-4&quot;>
    <MFab icon=&quot;add&quot; :visible=&quot;visible&quot; visible-alignment=&quot;bottom-end&quot; />
    <MFab icon=&quot;edit&quot; label=&quot;Compose&quot; :visible=&quot;visible&quot; visible-alignment=&quot;center&quot; />
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MSwitch, MFab } from '@m3ui-vue/m3ui-vue'

const visible = ref(true)`"
    >
      <div class="flex w-full flex-col gap-4">
        <label class="flex items-center gap-3 text-body-medium">
          <MSwitch v-model="fabVisible" />
          Visible
        </label>
        <div class="flex h-28 items-end justify-end gap-4 rounded-xl bg-surface-container-low p-4">
          <MFab icon="add" :visible="fabVisible" visible-alignment="bottom-end" />
          <MFab icon="edit" label="Compose" :visible="fabVisible" visible-alignment="center" />
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Toggle FAB"
      description="toggle turns the FAB into M3's ToggleFloatingActionButton, the button of MFabMenu: checked, it morphs into a 56dp circle in the strong color with a 20dp checkedIcon, which swaps in halfway. A larger FAB shrinks toward its top end, inside a box that keeps its place."
      :code="`<MFab v-model:checked=&quot;checked&quot; toggle icon=&quot;add&quot; aria-label=&quot;Toggle&quot; />
<MFab v-model:checked=&quot;checked&quot; toggle icon=&quot;add&quot; size=&quot;medium&quot; aria-label=&quot;Toggle&quot; />
<MFab v-model:checked=&quot;checked&quot; toggle icon=&quot;add&quot; size=&quot;large&quot; aria-label=&quot;Toggle&quot; />
<MFab v-model:checked=&quot;checked&quot; toggle icon=&quot;edit&quot; label=&quot;Compose&quot; color=&quot;tertiary&quot; />`"
      :script="`import { ref } from 'vue'
import { MFab } from '@m3ui-vue/m3ui-vue'

const checked = ref(false)`"
    >
      <MFab v-model:checked="fabChecked" toggle icon="add" aria-label="Toggle" />
      <MFab v-model:checked="fabChecked" toggle icon="add" size="medium" aria-label="Toggle" />
      <MFab v-model:checked="fabChecked" toggle icon="add" size="large" aria-label="Toggle" />
      <MFab v-model:checked="fabChecked" toggle icon="edit" label="Compose" color="tertiary" />
    </ComponentDemo>

    <ComponentDemo
      title="Speed Dial"
      description="Pass an items array to turn the FAB into a speed dial. Each item needs an icon and optionally a label and onClick handler."
      :code="`<div class=&quot;grid w-full grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5&quot;>
  <MCard v-for=&quot;dir in (['up', 'down', 'left', 'right', 'radial'] as const)&quot; :key=&quot;dir&quot; class=&quot;flex flex-col items-center overflow-visible p-0&quot;>
    <p class=&quot;w-full border-b border-outline-variant px-4 py-2 text-center text-label-large font-medium text-on-surface-variant&quot;>
      {{ dir }}
    </p>
    <div class=&quot;flex h-40 items-center justify-center&quot;>
      <MFab icon=&quot;add&quot; :items=&quot;items&quot; :direction=&quot;dir&quot; size=&quot;small&quot; />
    </div>
  </MCard>
</div>`"
      :script="`import { MCard, MFab } from '@m3ui-vue/m3ui-vue'

const items = [
  { icon: 'image', label: 'Photo', onClick: () => {} },
  { icon: 'videocam', label: 'Video', onClick: () => {} },
  { icon: 'mic', label: 'Audio', onClick: () => {} },
]`"
    >
      <div class="grid w-full grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <MCard v-for="dir in (['up', 'down', 'left', 'right', 'radial'] as const)" :key="dir" class="flex flex-col items-center overflow-visible p-0">
          <p class="w-full border-b border-outline-variant px-4 py-2 text-center text-label-large font-medium text-on-surface-variant">
            {{ dir }}
          </p>
          <div class="flex h-40 items-center justify-center">
            <MFab icon="add" :items="dialItems" :direction="dir" size="small" />
          </div>
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Persistent Speed Dial"
      description="With persistent, the speed dial stays open after clicking an item or clicking outside. The user must click the FAB again to close it."
      :code="`<div class=&quot;flex h-52 w-full items-center justify-center&quot;>
  <MFab icon=&quot;add&quot; :items=&quot;items&quot; :persistent=&quot;true&quot; size=&quot;small&quot; />
</div>`"
      :script="`import { MFab } from '@m3ui-vue/m3ui-vue'

const items = [
  { icon: 'image', label: 'Photo', onClick: () => {} },
  { icon: 'videocam', label: 'Video', onClick: () => {} },
  { icon: 'mic', label: 'Audio', onClick: () => {} },
]`"
    >
      <div class="flex h-52 w-full items-center justify-center">
        <MFab icon="add" :items="dialItems" :persistent="true" size="small" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Custom Content"
      description="Use the content slot to show any custom content when the FAB expands. The slot receives close(), open and space (the room in px toward the window edge). Tab or Down from the FAB moves into the panel and Shift+Tab comes back; Escape closes it. Supports all directions."
      :code="`<div class=&quot;grid w-full grid-cols-2 gap-6 sm:grid-cols-4&quot;>
  <MCard v-for=&quot;dir in (['up', 'down', 'left', 'right'] as const)&quot; :key=&quot;dir&quot; class=&quot;flex flex-col items-center overflow-visible p-0&quot;>
    <p class=&quot;w-full border-b border-outline-variant px-4 py-2 text-center text-label-large font-medium text-on-surface-variant&quot;>
      {{ dir }}
    </p>
    <div class=&quot;flex h-52 items-center justify-center&quot;>
      <MFab icon=&quot;add&quot; :direction=&quot;dir&quot; size=&quot;small&quot;>
        <template #content=&quot;{ close }&quot;>
          <div class=&quot;flex w-44 flex-col overflow-hidden rounded-2xl bg-surface-container-high py-2 shadow-elevation-3&quot;>
            <button
              v-for=&quot;item in ['New file', 'New folder', 'Upload']&quot;
              :key=&quot;item&quot;
              type=&quot;button&quot;
              class=&quot;cursor-pointer px-4 py-2.5 text-start text-body-medium text-on-surface transition-colors hover:bg-on-surface/8&quot;
              @click=&quot;close()&quot;
            >
              {{ item }}
            </button>
          </div>
        </template>
      </MFab>
    </div>
  </MCard>
</div>`"
    >
      <div class="grid w-full grid-cols-2 gap-6 sm:grid-cols-4">
        <MCard v-for="dir in (['up', 'down', 'left', 'right'] as const)" :key="dir" class="flex flex-col items-center overflow-visible p-0">
          <p class="w-full border-b border-outline-variant px-4 py-2 text-center text-label-large font-medium text-on-surface-variant">
            {{ dir }}
          </p>
          <div class="flex h-52 items-center justify-center">
            <MFab icon="add" :direction="dir" size="small">
              <template #content="{ close }">
                <div class="flex w-44 flex-col overflow-hidden rounded-2xl bg-surface-container-high py-2 shadow-elevation-3">
                  <button
                    v-for="item in ['New file', 'New folder', 'Upload']"
                    :key="item"
                    type="button"
                    class="cursor-pointer px-4 py-2.5 text-start text-body-medium text-on-surface transition-colors hover:bg-on-surface/8"
                    @click="close()"
                  >
                    {{ item }}
                  </button>
                </div>
              </template>
            </MFab>
          </div>
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Map Layer Switcher"
      description="A FAB that expands to show circular map layer toggles. The active layer gets a colored border. Content is fully custom — no wrapper styles imposed."
      :code="`<div class=&quot;flex w-full flex-col gap-6&quot;>
  <div>
    <div class=&quot;flex h-16 items-center ps-8&quot;>
      <MFab icon=&quot;layers&quot; direction=&quot;right&quot; color=&quot;surface&quot; size=&quot;small&quot;>
        <template #content>
          <div class=&quot;ms-3 flex items-center gap-3&quot;>
            <button
              v-for=&quot;layer in mapLayers&quot;
              :key=&quot;layer.id&quot;
              type=&quot;button&quot;
              class=&quot;h-10 w-10 cursor-pointer overflow-hidden rounded-full ring-2 transition-all duration-200&quot;
              :class=&quot;activeLayer === layer.id ? 'ring-primary scale-110' : 'ring-outline-variant hover:ring-on-surface'&quot;
              :title=&quot;layer.label&quot;
              @click=&quot;activeLayer = layer.id&quot;
            >
              <img :src=&quot;layer.img&quot; :alt=&quot;layer.label&quot; class=&quot;h-full w-full object-cover&quot; />
            </button>
          </div>
        </template>
      </MFab>
    </div>
    <p class=&quot;mt-2 ps-8 text-body-small text-on-surface-variant&quot;>
      Base layer: <strong class=&quot;text-on-surface&quot;>{{ mapLayers.find(l => l.id === activeLayer)?.label }}</strong>
    </p>
  </div>

  <div>
    <div class=&quot;flex h-16 items-center ps-8&quot;>
      <MFab icon=&quot;stacks&quot; direction=&quot;right&quot; color=&quot;surface&quot; size=&quot;small&quot; :persistent=&quot;true&quot;>
        <template #content>
          <div class=&quot;ms-3 flex items-center gap-3&quot;>
            <button
              v-for=&quot;layer in mapLayers&quot;
              :key=&quot;layer.id&quot;
              type=&quot;button&quot;
              class=&quot;h-10 w-10 cursor-pointer overflow-hidden rounded-full ring-2 transition-all duration-200&quot;
              :class=&quot;activeLayers.includes(layer.id) ? 'ring-primary scale-110' : 'ring-outline-variant hover:ring-on-surface opacity-60'&quot;
              :title=&quot;layer.label&quot;
              @click=&quot;toggleLayer(layer.id)&quot;
            >
              <img :src=&quot;layer.img&quot; :alt=&quot;layer.label&quot; class=&quot;h-full w-full object-cover&quot; />
            </button>
          </div>
        </template>
      </MFab>
    </div>
    <p class=&quot;mt-2 ps-8 text-body-small text-on-surface-variant&quot;>
      Overlays: <strong class=&quot;text-on-surface&quot;>{{ activeLayers.map(id => mapLayers.find(l => l.id === id)?.label).join(', ') || 'None' }}</strong>
    </p>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MFab } from '@m3ui-vue/m3ui-vue'

const activeLayer = ref('osm')
const activeLayers = ref<string[]>(['osm'])
const mapLayers = [
  { id: 'osm', label: 'OpenStreetMap', img: 'https://tile.openstreetmap.org/2/2/1.png' },
  { id: 'satellite', label: 'Satellite', img: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/2/1/2' },
  { id: 'topo', label: 'Topographic', img: 'https://tile.opentopomap.org/2/2/1.png' },
]
function toggleLayer(id: string) {
  const i = activeLayers.value.indexOf(id)
  if (i >= 0) activeLayers.value = activeLayers.value.filter(l => l !== id)
  else activeLayers.value = [...activeLayers.value, id]
}`"
    >
      <div class="flex w-full flex-col gap-6">
        <div>
          <div class="flex h-16 items-center ps-8">
            <MFab icon="layers" direction="right" color="surface" size="small">
              <template #content>
                <div class="ms-3 flex items-center gap-3">
                  <button
                    v-for="layer in mapLayers"
                    :key="layer.id"
                    type="button"
                    class="h-10 w-10 cursor-pointer overflow-hidden rounded-full ring-2 transition-all duration-200"
                    :class="activeLayer === layer.id ? 'ring-primary scale-110' : 'ring-outline-variant hover:ring-on-surface'"
                    :title="layer.label"
                    @click="activeLayer = layer.id"
                  >
                    <img :src="layer.img" :alt="layer.label" class="h-full w-full object-cover" />
                  </button>
                </div>
              </template>
            </MFab>
          </div>
          <p class="mt-2 ps-8 text-body-small text-on-surface-variant">
            Base layer: <strong class="text-on-surface">{{ mapLayers.find(l => l.id === activeLayer)?.label }}</strong>
          </p>
        </div>

        <div>
          <div class="flex h-16 items-center ps-8">
            <MFab icon="stacks" direction="right" color="surface" size="small" :persistent="true">
              <template #content>
                <div class="ms-3 flex items-center gap-3">
                  <button
                    v-for="layer in mapLayers"
                    :key="layer.id"
                    type="button"
                    class="h-10 w-10 cursor-pointer overflow-hidden rounded-full ring-2 transition-all duration-200"
                    :class="activeLayers.includes(layer.id) ? 'ring-primary scale-110' : 'ring-outline-variant hover:ring-on-surface opacity-60'"
                    :title="layer.label"
                    @click="toggleLayer(layer.id)"
                  >
                    <img :src="layer.img" :alt="layer.label" class="h-full w-full object-cover" />
                  </button>
                </div>
              </template>
            </MFab>
          </div>
          <p class="mt-2 ps-8 text-body-small text-on-surface-variant">
            Overlays: <strong class="text-on-surface">{{ activeLayers.map(id => mapLayers.find(l => l.id === id)?.label).join(', ') || 'None' }}</strong>
          </p>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="fabProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="fabEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="fabTypes" />

    <ComponentPager current="MFab" />
  </div>
</template>
