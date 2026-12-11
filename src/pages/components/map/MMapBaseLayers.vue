<script setup lang="ts">
import 'maplibre-gl/dist/maplibre-gl.css'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import MapLayersDemo from '@/components/demos/MapLayersDemo.vue'
import MapGenericBaseDemo from '@/components/demos/MapGenericBaseDemo.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const props: PropDef[] = [
  { name: 'imageBase', type: 'string', default: "''", description: 'Prefix for the thumbnails\' paths (e.g. /images/); full URLs stay as they are.' },
  { name: 'none', type: 'boolean', default: 'true', description: 'Offer "no base layer".' },
  { name: 'vertical', type: 'boolean', default: 'false', description: 'Lay them out in a column.' },
  { name: 'map', type: 'MapSource', description: 'The map, when the switcher is outside it (a side panel): the MMap\'s template ref. Not needed inside the MMap.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MMapBaseLayers</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A switcher for the style's base layers (the ones its conventions mark as base maps, with a thumbnail each), one at
        a time or none, from <RouterLink to="/components/map/mmap" class="text-primary underline">MMap</RouterLink>'s
        adapter: <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">genericAdapter</code> with
        <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">metadata: { base: true, image }</code> on any
        style, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">orvianAdapter()</code> with
        <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">isbaselayer</code>, or your own. Where
        to get base maps from: <RouterLink to="/components/map/mmap#base-maps" class="text-primary underline">Base maps</RouterLink>. Its state is shared with <RouterLink to="/components/map/mmaplayers" class="text-primary underline">MMapLayers</RouterLink>
        and <RouterLink to="/composables/usemaplayers" class="text-primary underline">useMapLayers()</RouterLink>.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Base maps in a corner"
      description="The sample style's base maps as thumbnails in a card, in a bare MMapControl: pick one, or none."
      :code="`<MMap :map-style=&quot;style&quot; :adapter=&quot;adapter&quot; :center=&quot;[-64.19, -31.42]&quot; :zoom=&quot;12&quot; fullscreen class=&quot;h-[32rem] w-full rounded-xl&quot;>
  <MMapControl position=&quot;bottom-left&quot; :group=&quot;false&quot;>
    <MCard variant=&quot;elevated&quot; class=&quot;p-2&quot;>
      <MMapBaseLayers />
    </MCard>
  </MMapControl>
</MMap>`"
      :script="`import 'maplibre-gl/dist/maplibre-gl.css'
import { MCard } from '@m3ui-vue/m3ui-vue'
import { MMap, MMapBaseLayers, MMapControl, orvianAdapter } from '@m3ui-vue/m3ui-vue/map'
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

const adapter = orvianAdapter()`"
    >
      <MapLayersDemo base />
    </ComponentDemo>

    <ComponentDemo
      title="Any style, with genericAdapter"
      description="A plain style with three raster base maps (OpenStreetMap, OpenTopoMap and Esri's satellite imagery): each layer's metadata says base: true, plus a title and a thumbnail image. Base layers stay out of MMapLayers' list; children (a list of layer ids) puts a vector base map's many layers under one entry."
      :code="`<MMap :map-style=&quot;style&quot; :adapter=&quot;genericAdapter&quot; :center=&quot;[-64.19, -31.42]&quot; :zoom=&quot;12&quot; fullscreen class=&quot;h-[32rem] w-full rounded-xl&quot;>
  <MMapControl position=&quot;bottom-left&quot; :group=&quot;false&quot;>
    <MCard variant=&quot;elevated&quot; class=&quot;p-2&quot;>
      <MMapBaseLayers />
    </MCard>
  </MMapControl>
</MMap>`"
      :script="`// Base maps from a plain style with genericAdapter: neutral \`base\` / \`image\` keys in each layer's metadata, no Orvian
import { MCard } from '@m3ui-vue/m3ui-vue'
import { MMap, MMapBaseLayers, MMapControl, genericAdapter } from '@m3ui-vue/m3ui-vue/map'
import type { StyleSpecification } from 'maplibre-gl'

// A tile of Córdoba from each base map, as its thumbnail
const OSM = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const TOPO = 'https://tile.opentopomap.org/{z}/{x}/{y}.png'
const SAT = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
const tile = (url: string) => url.replace('{z}', '11').replace('{x}', '658').replace('{y}', '1212')

const style = {
  version: 8,
  sources: {
    osm: { type: 'raster', tiles: [OSM], tileSize: 256, attribution: '© OpenStreetMap contributors', maxzoom: 19 },
    topo: { type: 'raster', tiles: [TOPO], tileSize: 256, attribution: '© OpenStreetMap contributors, SRTM · © OpenTopoMap (CC-BY-SA)', maxzoom: 17 },
    sat: { type: 'raster', tiles: [SAT], tileSize: 256, attribution: 'Imagery © Esri, Maxar, Earthstar Geographics', maxzoom: 19 },
  },
  layers: [
    { id: 'osm', type: 'raster', source: 'osm', metadata: { base: true, title: 'Streets', image: tile(OSM) } },
    { id: 'topo', type: 'raster', source: 'topo', layout: { visibility: 'none' }, metadata: { base: true, title: 'Topographic', image: tile(TOPO) } },
    { id: 'sat', type: 'raster', source: 'sat', layout: { visibility: 'none' }, metadata: { base: true, title: 'Satellite', image: tile(SAT) } },
  ],
} as StyleSpecification`"
    >
      <MapGenericBaseDemo />
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <ComponentPager current="MMapBaseLayers" />
  </div>
</template>
