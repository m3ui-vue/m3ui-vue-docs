<script setup lang="ts">
import { ref } from 'vue'
import { MHexEditor, MCard, MSegmentedButton, MSwitch, MButton } from '@m3ui-vue/m3ui-vue'
import type { HexSelection } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import { makePng } from '@/components/demos/devtoolsSamples'

// Demo 1: a PNG file
const png = ref(makePng())
const selection = ref<HexSelection | null>({ start: 16, end: 23 })
const group = ref<1 | 2 | 4 | 8>(1)
const readonly = ref(false)
const edits = ref(0)
function reset() {
  png.value = makePng()
  edits.value = 0
}
function download() {
  const url = URL.createObjectURL(new Blob([png.value], { type: 'image/png' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'sunset.png'
  a.click()
  URL.revokeObjectURL(url)
}

// Demo 2: a megabyte, sized to its column
function makeBig() {
  const b = new Uint8Array(1 << 20)
  let s = 1
  for (let i = 0; i < b.length; i++) {
    s = (s * 1103515245 + 12345) >>> 0
    b[i] = i % 4096 < 64 ? 0 : s >>> 24
  }
  return b
}
const big = ref(makeBig())

const props: PropDef[] = [
  { name: 'modelValue (v-model)', type: 'Uint8Array', description: 'The data; each edit emits a new array' },
  { name: 'bytesPerRow', type: "number | 'auto'", default: '16', description: "Bytes per row; 'auto' picks 16, 8 or 4 from the component's width" },
  { name: 'group', type: '1 | 2 | 4 | 8', default: '1', description: 'Bytes per group: a group\'s bytes sit together, groups are spaced apart' },
  { name: 'readonly', type: 'boolean', default: 'false', description: 'No editing' },
  { name: 'uppercase', type: 'boolean', default: 'true', description: 'Hex digits in capitals' },
  { name: 'offsetFormat', type: "'hex' | 'decimal'", default: "'hex'", description: 'How offsets are written in the gutter' },
  { name: 'selection (v-model)', type: 'HexSelection | null', default: 'null', description: '{ start, end }, both included' },
  { name: 'inspector (v-model)', type: 'boolean', default: 'false', description: 'The data inspector panel (beside the bytes when wide, under them when narrow)' },
  { name: 'endian (v-model)', type: "'little' | 'big'", default: "'little'", description: 'Byte order of the inspector' },
  { name: 'toolbar', type: 'boolean', default: 'true', description: 'Status, go to offset and the inspector toggle' },
  { name: 'rowHeight', type: 'number', default: '24', description: 'Height of a row in px' },
  { name: 'overscan', type: 'number', default: '8', description: 'Rows rendered beyond each edge of the view' },
  { name: 'label', type: 'string', default: "locale 'Hex editor'", description: 'Accessible name of the grid' },
]
const slots: SlotDef[] = [{ name: 'toolbar', description: 'Extra controls at the end of the toolbar' }]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'Uint8Array', description: 'A byte was edited' },
  { name: 'update:selection', payload: 'HexSelection', description: 'The selection changed' },
  { name: 'update:inspector', payload: 'boolean', description: 'The inspector was shown or hidden' },
  { name: 'update:endian', payload: "'little' | 'big'", description: 'The inspector\'s byte order changed' },
  { name: 'edit', payload: '{ offset, value, previous }', description: 'A byte was overwritten' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MHexEditor</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Binary data as an offset gutter, the bytes in hex and the same bytes as ASCII, with one selection shown in both.
        Type hex digits to overwrite a byte nibble by nibble (or characters in the ASCII pane); edited bytes are marked.
        A data inspector reads the bytes at the cursor as integers of every size, floats, binary and UTF-8, little or big
        endian (the same reading is the exported <code>inspectBytes()</code>). Rows are virtualized, so megabytes scroll
        smoothly. Not an M3 component.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Inspecting a PNG"
      description="The file's signature, then its chunks: bytes 16–23 (selected) are the image's width and height, 512 × 512, big endian as PNG stores them. Switch the inspector to big endian to read them. Click or drag to select, Shift+arrows to extend, Tab to type in the ASCII pane, Ctrl+G to go to an offset (try 0x40), Ctrl+C to copy."
      flush
      :code="`<MHexEditor
  v-model=&quot;png&quot;
  v-model:selection=&quot;selection&quot;
  :group=&quot;group&quot;
  :readonly=&quot;readonly&quot;
  inspector
  class=&quot;h-[460px]&quot;
  @edit=&quot;edits++&quot;
>
  <template #toolbar>
    <MButton variant=&quot;text&quot; icon=&quot;download&quot; @click=&quot;download&quot;>Save</MButton>
  </template>
</MHexEditor>`"
      :script="`import { ref } from 'vue'
import { MHexEditor, MButton } from '@m3ui-vue/m3ui-vue'

const png = ref(new Uint8Array(await (await fetch('/sunset.png')).arrayBuffer()))
const selection = ref({ start: 16, end: 23 })
const edits = ref(0)

function download() {
  const url = URL.createObjectURL(new Blob([png.value], { type: 'image/png' }))
  Object.assign(document.createElement('a'), { href: url, download: 'sunset.png' }).click()
  URL.revokeObjectURL(url)
}`"
    >
      <div class="flex w-full flex-col">
        <div class="flex flex-wrap items-center gap-4 border-b border-outline-variant px-4 py-3">
          <MSegmentedButton
            v-model="group"
            density="compact"
            :options="[{ value: 1, label: 'Bytes' }, { value: 2, label: 'Words' }, { value: 4, label: 'Dwords' }, { value: 8, label: 'Qwords' }]"
          />
          <label class="flex items-center gap-2 text-body-medium"><MSwitch v-model="readonly" /> Read only</label>
          <span class="ms-auto text-body-medium text-on-surface-variant">{{ edits }} {{ edits === 1 ? 'edit' : 'edits' }}</span>
          <MButton variant="text" icon="restart_alt" :disabled="!edits" @click="reset">Reset</MButton>
        </div>
        <MHexEditor v-model="png" v-model:selection="selection" :group="group" :readonly="readonly" inspector class="h-[460px]" @edit="edits++">
          <template #toolbar>
            <MButton variant="text" icon="download" @click="download">Save</MButton>
          </template>
        </MHexEditor>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="A megabyte in a narrow column"
      description="bytes-per-row=&quot;auto&quot; fits 16, 8 or 4 bytes per row to the component's width (this card is narrow, so 8); offsets in decimal, lowercase digits. Only the rows in view are rendered: press Ctrl+End to jump to the last byte."
      :code="`<MHexEditor v-model=&quot;big&quot; bytes-per-row=&quot;auto&quot; offset-format=&quot;decimal&quot; :uppercase=&quot;false&quot; class=&quot;h-96&quot; />`"
      :script="`const big = ref(new Uint8Array(1 << 20))`"
    >
      <MCard variant="outlined" class="w-full max-w-sm overflow-hidden">
        <MHexEditor v-model="big" bytes-per-row="auto" offset-format="decimal" :uppercase="false" class="h-96" />
      </MCard>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Exposed and helpers</h3>
    <p class="mb-2 text-body-medium text-on-surface-variant"><code>goto(offset)</code> moves the cursor there (false when out of range); <code>scrollToOffset(offset)</code> only scrolls.</p>
    <p class="mb-6 text-body-medium text-on-surface-variant">
      <code>inspectBytes(bytes, offset, littleEndian?)</code> returns <code>{ binary, int8, uint8, int16, uint16, int32, uint32, int64, uint64, float32, float64, utf8 }</code>
      (null where too few bytes remain); <code>parseHexOffset(text)</code> reads <code>0x1F</code>, <code>1Fh</code>, <code>$1F</code> or decimal.
    </p>

    <ComponentPager current="MHexEditor" />
  </div>
</template>
