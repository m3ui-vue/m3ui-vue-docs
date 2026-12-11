<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import MapLayersDemo from '@/components/demos/MapLayersDemo.vue'
import MapLayersBeside from '@/components/demos/MapLayersBeside.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const props: PropDef[] = [
  { name: 'search', type: 'boolean', default: 'true', description: 'Show the search field.' },
  { name: 'collapsed', type: 'boolean', default: 'false', description: 'Groups start collapsed.' },
  { name: 'map', type: 'MapSource', description: 'The map, when the list is outside it (a side panel): the MMap\'s template ref. Not needed inside the MMap.' },
]
const slots: SlotDef[] = [
  { name: 'actions', description: 'Extra buttons in an expanded layer. Scope: layer, visible.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MMapLayers</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A layer list built from the style's conventions, read by <RouterLink to="/components/map/mmap" class="text-primary underline">MMap</RouterLink>'s
        adapter: collapsible groups with partial visibility and a count, each layer's visibility, opacity, description,
        legend and download, and a search. Put it wherever you like: in an expanding
        <RouterLink to="/components/map/mmapcontrol" class="text-primary underline">MMapControl</RouterLink> as here, a
        side sheet, a drawer, or a panel beside the map through <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">map</code>. <RouterLink to="/composables/usemaplayers" class="text-primary underline">useMapLayers()</RouterLink>
        gives the same state for a list of your own.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A layer list in a control"
      description="A sample style with the Orvian conventions: the layers button expands into the list. Show, hide and fade layers and groups, open one for its legend and opacity. Try it in fullscreen."
      :code="`<MMap :map-style=&quot;style&quot; :adapter=&quot;adapter&quot; :center=&quot;[-64.19, -31.42]&quot; :zoom=&quot;12&quot; fullscreen class=&quot;h-[32rem] w-full rounded-xl&quot;>
  <!-- The layer list: a button that expands into it, in the map's corner (so it's there in fullscreen too) -->
  <MMapControl v-model:expanded=&quot;layersOpen&quot; position=&quot;top-left&quot;>
    <template #default=&quot;{ toggle }&quot;>
      <button type=&quot;button&quot; class=&quot;grid place-items-center&quot; title=&quot;Layers&quot; @click=&quot;toggle&quot;>
        <MIcon name=&quot;layers&quot; :size=&quot;20&quot; />
      </button>
    </template>
    <template #panel=&quot;{ close }&quot;>
      <div class=&quot;flex max-h-96 w-72 max-w-[calc(100vw-5rem)] flex-col&quot;>
        <div class=&quot;flex items-center gap-2 py-1 pe-1 ps-4&quot;>
          <span class=&quot;flex-1 text-title-small&quot;>Layers</span>
          <MIconButton icon=&quot;close&quot; label=&quot;Close&quot; size=&quot;xs&quot; @click=&quot;close&quot; />
        </div>
        <div class=&quot;overflow-y-auto px-3 pb-3&quot;>
          <MMapLayers />
        </div>
      </div>
    </template>
  </MMapControl>
</MMap>`"
      :script="`import 'maplibre-gl/dist/maplibre-gl.css'
import { ref } from 'vue'
import { MIcon, MIconButton } from '@m3ui-vue/m3ui-vue'
import { MMap, MMapControl, MMapLayers, orvianAdapter } from '@m3ui-vue/m3ui-vue/map'
// The demo's style: made-up districts, bike lanes and places around Córdoba. In its metadata: alias, group,
// identify, fields, hover, isbaselayer… For instance:
//   metadata: { groups: [{ name: 'urban', alias: 'Urban' }, { name: 'mobility', alias: 'Mobility' }] },
//   layers: [
//     { id: 'osm', type: 'raster', source: 'osm', metadata: { isbaselayer: true, alias: 'OpenStreetMap', image: '…' } },
//     { id: 'districts', type: 'fill', source: 'districts', metadata: {
//       alias: 'Districts', group: 'urban', identify: true,
//       fields: { population: { alias: 'Population', mask: '#,###' } },
//       hover: { enable: true, fields: [{ name: { alias: 'District' } }] },
//     } },
//     …
import { style } from './mapStyle'

const adapter = orvianAdapter()
const layersOpen = ref(true)`"
    >
      <MapLayersDemo layers />
    </ComponentDemo>

    <ComponentDemo
      title="Beside the map"
      description="Outside the MMap, give the list (and MMapBaseLayers) the map through its template ref. Until the map mounts they show nothing."
      :code="`<div class=&quot;flex h-[32rem] w-full flex-col overflow-hidden rounded-xl border border-outline-variant sm:flex-row&quot;>
  <aside class=&quot;flex max-h-56 shrink-0 flex-col gap-4 overflow-y-auto bg-surface-container-low p-3 sm:max-h-none sm:w-72&quot;>
    <MMapBaseLayers :map=&quot;map&quot; />
    <MMapLayers :map=&quot;map&quot; :search=&quot;false&quot; />
  </aside>
  <MMap ref=&quot;map&quot; :map-style=&quot;style&quot; :adapter=&quot;adapter&quot; :center=&quot;[-64.19, -31.42]&quot; :zoom=&quot;12&quot; class=&quot;min-h-0 flex-1&quot; />
</div>`"
      :script="`// The layer list and base layers in a side panel next to the map, reaching it through the MMap's template ref
import { ref } from 'vue'
import { MMap, MMapBaseLayers, MMapLayers, orvianAdapter } from '@m3ui-vue/m3ui-vue/map'
// A style whose metadata follows the Orvian conventions (see above)
import { style } from './mapStyle'

const map = ref()
const adapter = orvianAdapter()`"
    >
      <MapLayersBeside />
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MMapLayers" />
  </div>
</template>
