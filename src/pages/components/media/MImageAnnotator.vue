<script setup lang="ts">
import { computed, ref } from 'vue'
import { MButton, MButtonGroup, MIconButton, MImageAnnotator, MTextField, annotationsToCoco, annotationsToYolo } from '@m3ui-vue/m3ui-vue'
import type { ImageAnnotation, ImageAnnotationLabel } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

// Label a dataset
const lake = 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200&h=900&fit=crop&q=80'
const classes: ImageAnnotationLabel[] = [
  { id: 'boat', name: 'Boat', color: 'tertiary' },
  { id: 'mountain', name: 'Mountain', color: 'primary' },
  { id: 'shore', name: 'Shore', color: 'success' },
]
const lakeMarks = ref<ImageAnnotation[]>([
  { id: 'b1', type: 'box', label: 'boat', x: 0.245, y: 0.67, width: 0.175, height: 0.125 },
  { id: 'b2', type: 'box', label: 'boat', x: 0.715, y: 0.55, width: 0.04, height: 0.035 },
  { id: 'm1', type: 'polygon', label: 'mountain', points: [[0.51, 0.42], [0.53, 0.36], [0.6, 0.21], [0.68, 0.19], [0.79, 0.2], [0.8, 0.39], [0.6, 0.48]] },
])

// Notes on a photo
const room = 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1200&h=900&fit=crop&q=80'
const roomMarks = ref<ImageAnnotation[]>([
  { id: 'r1', type: 'box', x: 0.35, y: 0.5, width: 0.3, height: 0.38, note: 'Try it in green?' },
  { id: 'r2', type: 'point', x: 0.27, y: 0.85, note: 'Move the lamp closer to the chair' },
])
const roomMark = ref<string | null>('r1')

// A viewer
const cat = 'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=1200&h=900&fit=crop&q=80'
const findings: ImageAnnotation[] = [
  { id: 'eyes', type: 'box', x: 0.24, y: 0.28, width: 0.2, height: 0.09, note: 'Amber eyes, pupils narrow in bright light' },
  { id: 'nose', type: 'point', x: 0.345, y: 0.435, note: 'A nose print is unique to each cat' },
  { id: 'paw', type: 'polygon', points: [[0.2, 0.79], [0.27, 0.76], [0.31, 0.8], [0.31, 0.87], [0.22, 0.89]], note: 'Front paw, tucked in' },
]
const finding = ref<string | null>(null)
const viewer = ref<InstanceType<typeof MImageAnnotator>>()
function show(id: string) {
  finding.value = id
  viewer.value?.zoomTo(id)
}

// Export to YOLO and COCO
const boatClasses: ImageAnnotationLabel[] = [{ id: 'boat', name: 'Boat', color: 'error' }]
const boats = ref<ImageAnnotation[]>([
  { id: 'x1', type: 'box', label: 'boat', x: 0.255, y: 0.69, width: 0.17, height: 0.075, rotation: -13 },
  { id: 'x2', type: 'box', label: 'boat', x: 0.435, y: 0.55, width: 0.05, height: 0.03 },
])
const format = ref<'detect' | 'segment' | 'coco'>('detect')
const lakeSize = { width: 1200, height: 900 }
const exported = computed(() => (format.value === 'coco'
  ? JSON.stringify(annotationsToCoco([{ fileName: 'lake.jpg', ...lakeSize, annotations: boats.value }], boatClasses).annotations, null, 2)
  : annotationsToYolo(boats.value, { labels: boatClasses, size: lakeSize, format: format.value })))

// Your own picture and toolbar
const picture = ref<File | string>('https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1200&h=900&fit=crop&q=80')
const scribbles = ref<ImageAnnotation[]>([])
const markup = ref<InstanceType<typeof MImageAnnotator>>()
const input = ref<HTMLInputElement>()
function open(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  picture.value = file
  scribbles.value = []
}

const props: PropDef[] = [
  { name: 'src', type: 'string | Blob | null', default: 'null', description: 'The image: a URL, a File or a Blob' },
  { name: 'alt', type: 'string', default: '\'\'', description: 'Text for people who can\'t see the image' },
  { name: 'modelValue', type: 'ImageAnnotation[]', description: 'The annotations (v-model): { id, type, label?, note?, locked?, hidden?, data? } with x, y, width, height and rotation for a \'box\', x and y for a \'point\', points for a \'polygon\' or \'freehand\'. Written after each finished change, not while dragging' },
  { name: 'selected', type: 'string | null', default: 'null', description: 'The id of the selected one (v-model:selected)' },
  { name: 'tool', type: '\'select\' | \'pan\' | \'box\' | \'polygon\' | \'point\' | \'freehand\'', default: '\'select\'', description: 'The tool in use (v-model:tool)' },
  { name: 'labels', type: 'ImageAnnotationLabel[]', default: '[]', description: 'The labels (classes) to choose from: { id, name?, color? }. color is an M3 role or any CSS color' },
  { name: 'activeLabel', type: 'string | null', default: 'the first', description: 'The label new annotations get (v-model:activeLabel)' },
  { name: 'tools', type: '(\'box\' | \'polygon\' | \'point\' | \'freehand\')[]', default: 'all four', description: 'The drawing tools offered' },
  { name: 'rotatable', type: 'boolean', default: 'false', description: 'Boxes can be turned' },
  { name: 'keepTool', type: 'boolean', default: 'false', description: 'Stay in the drawing tool after each annotation, to draw many in a row. Otherwise it goes back to select' },
  { name: 'minSize', type: 'number', default: '4', description: 'The smallest side of a box, in px of the image' },
  { name: 'maxZoom', type: 'number', default: '12', description: 'How far it zooms in, as a multiple of the size that fits' },
  { name: 'wheel', type: '\'pan\' | \'zoom\' | \'page\'', default: '\'pan\'', description: 'What a plain wheel does: pan while there is something to pan to, zoom, or scroll the page. Ctrl/⌘ + wheel always zooms' },
  { name: 'showTags', type: '\'always\' | \'active\' | \'never\'', default: '\'always\'', description: 'Tags with the label name: on all, on the hovered and selected ones, or none' },
  { name: 'toolbar', type: 'boolean', default: 'true', description: 'The toolbar: tools, labels, undo, delete and zoom (only zoom when readonly)' },
  { name: 'list', type: 'boolean', default: 'false', description: 'A list of the annotations, beside the image or under it where it is narrow' },
  { name: 'imageWidth', type: 'number', description: 'The image\'s width in px, when known: the space is right before it loads' },
  { name: 'imageHeight', type: 'number', description: 'The image\'s height in px, when known' },
  { name: 'label', type: 'string', description: 'Accessible name of the annotator' },
  { name: 'readonly', type: 'boolean', default: 'false', description: 'Annotations can be selected but not drawn or changed' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Only shows them' },
]
const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'ImageAnnotation[]', description: 'The annotations, after each finished change' },
  { name: 'update:selected', payload: 'string | null', description: 'Another one was selected, or none' },
  { name: 'update:tool', payload: 'ImageAnnotationTool', description: 'The tool changed' },
  { name: 'update:activeLabel', payload: 'string', description: 'The label new annotations get changed' },
  { name: 'create', payload: 'ImageAnnotation', description: 'One was drawn' },
  { name: 'change', payload: 'ImageAnnotation', description: 'One was moved, reshaped, relabeled or otherwise changed' },
  { name: 'delete', payload: 'ImageAnnotation', description: 'One was deleted' },
  { name: 'load', payload: '{ width, height }', description: 'The image loaded; its own size in px' },
  { name: 'error', description: 'The image didn\'t load; the component already says so' },
]
const slots: SlotDef[] = [
  { name: 'popover', scope: '{ annotation, update, remove, close }', description: 'About the selected annotation, next to it. update takes the fields to change' },
  { name: 'toolbar', scope: '{ tool, setTool, tools, labels, activeLabel, setLabel, selected, remove, undo, redo, canUndo, canRedo, zoomIn, zoomOut, resetZoom }', description: 'Replaces the toolbar\'s content' },
  { name: 'toolbar-end', description: 'Added at the end of the built-in toolbar' },
  { name: 'list', scope: '{ annotations, selected, select, update, remove, labelOf }', description: 'Replaces the list\'s content' },
  { name: 'list-item', scope: '{ annotation, index, label, selected }', description: 'The text of a row in the list' },
  { name: 'tag', scope: '{ annotation, label }', description: 'The tag by an annotation' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MImageAnnotator</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Marks things on an image: boxes, polygons, points and freehand lines, each with a label and its color. For
        labeling datasets, reviewing photos and designs, or marking damage. The v-model is a plain array in 0 to 1
        coordinates, whatever size the image shows at. Zoom, pan, undo, a readonly viewer, and a keyboard path for
        drawing and editing.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Label a dataset"
      description="Pick a tool, then draw: drag a box, or click the corners of a polygon and then the first one again. Keys: B, P, K and F for the tools, 1 to 3 for the labels, Ctrl + Z to undo."
      :code="`<MImageAnnotator v-model=&quot;lakeMarks&quot; :src=&quot;lake&quot; alt=&quot;A lake between mountains with rowing boats&quot; :image-width=&quot;1200&quot; :image-height=&quot;900&quot; :labels=&quot;classes&quot; list />`"
      :script="`import { ref } from 'vue'
import { MImageAnnotator } from '@m3ui-vue/m3ui-vue'
import type { ImageAnnotation, ImageAnnotationLabel } from '@m3ui-vue/m3ui-vue'

const lake = 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200&amp;h=900&amp;fit=crop&amp;q=80'
const classes: ImageAnnotationLabel[] = [
  { id: 'boat', name: 'Boat', color: 'tertiary' },
  { id: 'mountain', name: 'Mountain', color: 'primary' },
  { id: 'shore', name: 'Shore', color: 'success' },
]
const lakeMarks = ref<ImageAnnotation[]>([
  { id: 'b1', type: 'box', label: 'boat', x: 0.245, y: 0.67, width: 0.175, height: 0.125 },
  { id: 'b2', type: 'box', label: 'boat', x: 0.715, y: 0.55, width: 0.04, height: 0.035 },
  { id: 'm1', type: 'polygon', label: 'mountain', points: [[0.51, 0.42], [0.53, 0.36], [0.6, 0.21], [0.68, 0.19], [0.79, 0.2], [0.8, 0.39], [0.6, 0.48]] },
])`"
    >
      <MImageAnnotator v-model="lakeMarks" :src="lake" alt="A lake between mountains with rowing boats" :image-width="1200" :image-height="900" :labels="classes" list />
    </ComponentDemo>

    <ComponentDemo
      title="Notes on a photo"
      description="The popover slot goes next to the selected annotation: here a comment to edit. Click a mark, or add one with the point tool."
      :code="`<MImageAnnotator
  v-model=&quot;roomMarks&quot;
  v-model:selected=&quot;roomMark&quot;
  :src=&quot;room&quot;
  alt=&quot;A living room with a yellow armchair, a lamp and a framed print&quot;
  :image-width=&quot;1200&quot;
  :image-height=&quot;900&quot;
  :tools=&quot;['point', 'box']&quot;
>
  <template #popover=&quot;{ annotation, update, remove }&quot;>
    <div class=&quot;flex w-56 items-end gap-1&quot;>
      <MTextField
        class=&quot;flex-1&quot;
        label=&quot;Comment&quot;
        :model-value=&quot;annotation.note ?? ''&quot;
        @update:model-value=&quot;(note: string) => update({ note })&quot;
      />
      <MIconButton icon=&quot;delete&quot; label=&quot;Delete&quot; @click=&quot;remove&quot; />
    </div>
  </template>
</MImageAnnotator>`"
      :script="`import { ref } from 'vue'
import { MIconButton, MImageAnnotator, MTextField } from '@m3ui-vue/m3ui-vue'
import type { ImageAnnotation } from '@m3ui-vue/m3ui-vue'

const room = 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1200&amp;h=900&amp;fit=crop&amp;q=80'
const roomMarks = ref<ImageAnnotation[]>([
  { id: 'r1', type: 'box', x: 0.35, y: 0.5, width: 0.3, height: 0.38, note: 'Try it in green?' },
  { id: 'r2', type: 'point', x: 0.27, y: 0.85, note: 'Move the lamp closer to the chair' },
])
const roomMark = ref<string | null>('r1')`"
    >
      <MImageAnnotator
        v-model="roomMarks"
        v-model:selected="roomMark"
        :src="room"
        alt="A living room with a yellow armchair, a lamp and a framed print"
        :image-width="1200"
        :image-height="900"
        :tools="['point', 'box']"
      >
        <template #popover="{ annotation, update, remove }">
          <div class="flex w-56 items-end gap-1">
            <MTextField
              class="flex-1"
              label="Comment"
              :model-value="annotation.note ?? ''"
              @update:model-value="(note: string) => update({ note })"
            />
            <MIconButton icon="delete" label="Delete" @click="remove" />
          </div>
        </template>
      </MImageAnnotator>
    </ComponentDemo>

    <ComponentDemo
      title="A viewer"
      description="With readonly the marks can be selected, not changed. Here a list of your own drives the selection, and each one zooms in on its mark."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <MImageAnnotator ref=&quot;viewer&quot; v-model:selected=&quot;finding&quot; :model-value=&quot;findings&quot; :src=&quot;cat&quot; alt=&quot;A tabby cat lying on a sofa&quot; :image-width=&quot;1200&quot; :image-height=&quot;900&quot; readonly>
    <template #popover=&quot;{ annotation }&quot;>
      <p class=&quot;max-w-48 text-body-medium&quot;>{{ annotation.note }}</p>
    </template>
  </MImageAnnotator>
  <div class=&quot;flex flex-wrap gap-2&quot;>
    <MButton v-for=&quot;f in findings&quot; :key=&quot;f.id&quot; variant=&quot;tonal&quot; @click=&quot;show(f.id)&quot;>{{ f.id }}</MButton>
    <MButton variant=&quot;text&quot; @click=&quot;viewer?.resetZoom()&quot;>Whole picture</MButton>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MButton, MImageAnnotator } from '@m3ui-vue/m3ui-vue'
import type { ImageAnnotation } from '@m3ui-vue/m3ui-vue'

const cat = 'https://images.unsplash.com/photo-1518791841217-8f162f1e1131?w=1200&amp;h=900&amp;fit=crop&amp;q=80'
const findings: ImageAnnotation[] = [
  { id: 'eyes', type: 'box', x: 0.24, y: 0.28, width: 0.2, height: 0.09, note: 'Amber eyes, pupils narrow in bright light' },
  { id: 'nose', type: 'point', x: 0.345, y: 0.435, note: 'A nose print is unique to each cat' },
  { id: 'paw', type: 'polygon', points: [[0.2, 0.79], [0.27, 0.76], [0.31, 0.8], [0.31, 0.87], [0.22, 0.89]], note: 'Front paw, tucked in' },
]
const finding = ref<string | null>(null)
const viewer = ref<InstanceType<typeof MImageAnnotator>>()
function show(id: string) {
  finding.value = id
  viewer.value?.zoomTo(id)
}`"
    >
      <div class="flex w-full flex-col gap-3">
        <MImageAnnotator ref="viewer" v-model:selected="finding" :model-value="findings" :src="cat" alt="A tabby cat lying on a sofa" :image-width="1200" :image-height="900" readonly>
          <template #popover="{ annotation }">
            <p class="max-w-48 text-body-medium">{{ annotation.note }}</p>
          </template>
        </MImageAnnotator>
        <div class="flex flex-wrap gap-2">
          <MButton v-for="f in findings" :key="f.id" variant="tonal" @click="show(f.id)">{{ f.id }}</MButton>
          <MButton variant="text" @click="viewer?.resetZoom()">Whole picture</MButton>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Export to YOLO and COCO"
      description="Coordinates go from 0 to 1 over the image. Helpers convert them to pixels, YOLO label files and COCO JSON, and back. Boxes can turn here: in YOLO segmentation they keep their four corners."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <MImageAnnotator
    v-model=&quot;boats&quot;
    src=&quot;https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200&amp;h=900&amp;fit=crop&amp;q=80&quot;
    alt=&quot;A lake between mountains with rowing boats&quot;
    :image-width=&quot;1200&quot;
    :image-height=&quot;900&quot;
    :labels=&quot;boatClasses&quot;
    :tools=&quot;['box']&quot;
    rotatable
    keep-tool
    show-tags=&quot;active&quot;
  />
  <MButtonGroup
    v-model=&quot;format&quot;
    variant=&quot;connected&quot;
    size=&quot;xs&quot;
    selection-required
    aria-label=&quot;Format&quot;
    :options=&quot;[{ value: 'detect', label: 'YOLO boxes' }, { value: 'segment', label: 'YOLO outlines' }, { value: 'coco', label: 'COCO' }]&quot;
  />
  <pre class=&quot;max-h-56 overflow-auto rounded-lg bg-surface-container-high p-3 font-mono text-body-small&quot;>{{ exported }}</pre>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MButtonGroup, MImageAnnotator, annotationsToCoco, annotationsToYolo } from '@m3ui-vue/m3ui-vue'
import type { ImageAnnotation, ImageAnnotationLabel } from '@m3ui-vue/m3ui-vue'

const boatClasses: ImageAnnotationLabel[] = [{ id: 'boat', name: 'Boat', color: 'error' }]
const boats = ref<ImageAnnotation[]>([
  { id: 'x1', type: 'box', label: 'boat', x: 0.255, y: 0.69, width: 0.17, height: 0.075, rotation: -13 },
  { id: 'x2', type: 'box', label: 'boat', x: 0.435, y: 0.55, width: 0.05, height: 0.03 },
])
const format = ref<'detect' | 'segment' | 'coco'>('detect')
const lakeSize = { width: 1200, height: 900 }
const exported = computed(() => (format.value === 'coco'
  ? JSON.stringify(annotationsToCoco([{ fileName: 'lake.jpg', ...lakeSize, annotations: boats.value }], boatClasses).annotations, null, 2)
  : annotationsToYolo(boats.value, { labels: boatClasses, size: lakeSize, format: format.value })))`"
    >
      <div class="flex w-full flex-col gap-3">
        <MImageAnnotator
          v-model="boats"
          src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200&h=900&fit=crop&q=80"
          alt="A lake between mountains with rowing boats"
          :image-width="1200"
          :image-height="900"
          :labels="boatClasses"
          :tools="['box']"
          rotatable
          keep-tool
          show-tags="active"
        />
        <MButtonGroup
          v-model="format"
          variant="connected"
          size="xs"
          selection-required
          aria-label="Format"
          :options="[{ value: 'detect', label: 'YOLO boxes' }, { value: 'segment', label: 'YOLO outlines' }, { value: 'coco', label: 'COCO' }]"
        />
        <pre class="max-h-56 overflow-auto rounded-lg bg-surface-container-high p-3 font-mono text-body-small">{{ exported }}</pre>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Your own picture and toolbar"
      description="src takes a File. The toolbar slot gets everything the built-in one uses, so it can be as small as you like: here a pen, undo and clear for marking up a screenshot."
      :code="`<div class=&quot;w-full&quot;>
  <input ref=&quot;input&quot; type=&quot;file&quot; accept=&quot;image/*&quot; class=&quot;hidden&quot; @change=&quot;open&quot; />
  <MImageAnnotator
    ref=&quot;markup&quot;
    v-model=&quot;scribbles&quot;
    :src=&quot;picture&quot;
    alt=&quot;The picture being marked up&quot;
    :labels=&quot;[{ id: 'pen', color: 'error' }]&quot;
    :tools=&quot;['freehand']&quot;
    tool=&quot;freehand&quot;
    keep-tool
    show-tags=&quot;never&quot;
  >
    <template #toolbar=&quot;{ undo, canUndo }&quot;>
      <MButton variant=&quot;tonal&quot; icon=&quot;upload&quot; @click=&quot;input?.click()&quot;>Open</MButton>
      <MButton variant=&quot;text&quot; icon=&quot;undo&quot; :disabled=&quot;!canUndo&quot; @click=&quot;undo&quot;>Undo</MButton>
      <MButton variant=&quot;text&quot; :disabled=&quot;!scribbles.length&quot; @click=&quot;markup?.clear()&quot;>Clear</MButton>
    </template>
  </MImageAnnotator>
</div>`"
      :script="`import { ref } from 'vue'
import { MButton, MImageAnnotator } from '@m3ui-vue/m3ui-vue'
import type { ImageAnnotation } from '@m3ui-vue/m3ui-vue'

const picture = ref<File | string>('https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=1200&amp;h=900&amp;fit=crop&amp;q=80')
const scribbles = ref<ImageAnnotation[]>([])
const markup = ref<InstanceType<typeof MImageAnnotator>>()
const input = ref<HTMLInputElement>()
function open(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  picture.value = file
  scribbles.value = []
}`"
    >
      <div class="w-full">
        <input ref="input" type="file" accept="image/*" class="hidden" @change="open" />
        <MImageAnnotator
          ref="markup"
          v-model="scribbles"
          :src="picture"
          alt="The picture being marked up"
          :labels="[{ id: 'pen', color: 'error' }]"
          :tools="['freehand']"
          tool="freehand"
          keep-tool
          show-tags="never"
        >
          <template #toolbar="{ undo, canUndo }">
            <MButton variant="tonal" icon="upload" @click="input?.click()">Open</MButton>
            <MButton variant="text" icon="undo" :disabled="!canUndo" @click="undo">Undo</MButton>
            <MButton variant="text" :disabled="!scribbles.length" @click="markup?.clear()">Clear</MButton>
          </template>
        </MImageAnnotator>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Keyboard</h3>
    <ul class="flex list-disc flex-col gap-1.5 ps-5 text-body-medium text-on-surface-variant">
      <li>V, H, B, P, K and F pick select, pan, box, polygon, point and freehand; 1 to 9 pick a label (and give it to the selected annotation).</li>
      <li>With a drawing tool, arrows move a crosshair (Shift: further) and Enter marks: both corners of a box, each corner of a polygon (again in the same place to close it), the point, the start and the end of a line.</li>
      <li>Tab goes through the annotations. Enter selects one, and again goes into its popover. Arrows move it, Ctrl (⌘) + arrows resize a box, [ and ] rotate it, Delete deletes it.</li>
      <li>Handles are focusable: arrows move a corner or resize from a side; on a polygon, Enter on the dot between two corners adds one and Delete removes a corner.</li>
      <li>Ctrl (⌘) + Z undoes, with Shift redoes. + and - zoom, 0 shows it all. Escape cancels, then goes back to select, then deselects.</li>
    </ul>
    <p class="mt-4 text-body-medium text-on-surface-variant">
      A template ref exposes <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">add()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">update()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">remove()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">clear()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">undo()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">redo()</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">zoomIn()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">zoomOut()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">resetZoom()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">zoomTo(id)</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">reveal(id)</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">cancel()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">focus()</code> and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">getImageSize()</code>.
    </p>
    <h3 class="mb-3 mt-6 text-title-large font-medium">Helpers</h3>
    <p class="text-body-medium text-on-surface-variant">
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">annotationToPixels(a, size)</code> and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">annotationFromPixels(a, size)</code> convert one annotation;
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">annotationBounds(a, size)</code> and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">annotationArea(a, size)</code> measure it in px.
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">annotationsToYolo()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">annotationsFromYolo()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">annotationsToCoco()</code> and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">annotationsFromCoco()</code>
      read and write boxes and polygons; points and freehand lines have no place in those formats and are left out.
    </p>
    <ComponentPager current="MImageAnnotator" />
  </div>
</template>
