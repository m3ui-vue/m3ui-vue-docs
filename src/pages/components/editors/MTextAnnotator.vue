<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { MButton, MCard, MList, MListItem, MSegmentedButton, MTextAnnotator, MTextField, reanchorAnnotations } from '@m3ui-vue/m3ui-vue'
import type { AnnotationLabel, SegmentedOption, TextAnnotation } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

/** An annotation on the first place some words appear */
const on = (text: string, words: string, label: string, more: Partial<TextAnnotation> = {}): TextAnnotation => {
  const start = text.indexOf(words)
  return { id: `${label}-${start}`, start, end: start + words.length, label, ...more }
}

// First demo: named entities
const entityLabels: AnnotationLabel[] = [
  { id: 'PER', label: 'Person' },
  { id: 'ORG', label: 'Organization' },
  { id: 'LOC', label: 'Place' },
  { id: 'DATE', label: 'Date', color: 'success' },
]
const news = 'Ana López joined Northwind in March 2024 to lead its new office in Lisbon. 🎉 Before that she spent six years at Contoso, first in Madrid and later in Buenos Aires.'
const entities = ref([on(news, 'Ana López', 'PER'), on(news, 'Northwind', 'ORG'), on(news, 'Lisbon', 'LOC')])
const variant = ref<'highlight' | 'underline' | 'tag'>('tag')
const variants: SegmentedOption<'highlight' | 'underline' | 'tag'>[] = [
  { value: 'tag', label: 'Tag' },
  { value: 'highlight', label: 'Highlight' },
  { value: 'underline', label: 'Underline' },
]

// Second demo: reviewing a model's proposals
const clauseLabels: AnnotationLabel[] = [
  { id: 'payment', label: 'Payment', color: 'primary' },
  { id: 'term', label: 'Term', color: 'tertiary' },
  { id: 'liability', label: 'Liability', color: 'error' },
]
const contract = 'The Client shall pay each invoice within 30 days of receipt. This agreement lasts twelve months and renews automatically unless either party gives notice.\n\nNeither party is liable for indirect damages. Total liability is limited to the fees paid in the previous year.'
const clauses = ref([on(contract, 'This agreement lasts twelve months', 'term')])
const proposals = ref([
  on(contract, 'shall pay each invoice within 30 days', 'payment', { score: 0.96 }),
  on(contract, 'renews automatically', 'term', { score: 0.81 }),
  on(contract, 'limited to the fees paid', 'liability', { score: 0.64 }),
])
const review = ref<InstanceType<typeof MTextAnnotator>>()

// Third demo: coding an interview, with a list beside it
const themes: AnnotationLabel[] = [
  { id: 'need', label: 'Need', color: 'primary' },
  { id: 'pain', label: 'Pain point', color: 'error' },
  { id: 'quote', label: 'Quote', color: 'tertiary', shortcut: 'q' },
]
const interview = 'I check stock on my phone every morning, before we open. The problem is that the list takes forever to load, so I end up calling the warehouse. Honestly, if it just told me what ran out overnight, I would never open the rest.'
const notes = ref([
  on(interview, 'the list takes forever to load, so I end up calling the warehouse', 'pain', { note: 'Third person this week to mention calling' }),
  on(interview, 'calling the warehouse', 'need'),
  on(interview, 'if it just told me what ran out overnight, I would never open the rest', 'quote'),
])
const chosen = ref<string | null>(null)
const themeName = (id: string) => themes.find((l) => l.id === id)?.label
const byPlace = computed(() => [...notes.value].sort((a, b) => a.start - b.start))

// Fourth demo: read-only, several languages
const greetings = 'The museum opens at nine 👩🏽‍🎨 and closes at six.\nيفتح المتحف في الساعة التاسعة ويغلق في السادسة.\nEl museo abre a las nueve y cierra a las seis.'
const hours: AnnotationLabel[] = [{ id: 'opens', label: 'Opens', color: 'success' }, { id: 'closes', label: 'Closes', color: 'error' }]
const times = [
  on(greetings, 'nine', 'opens', { note: 'Ten on Sundays' }), on(greetings, 'six', 'closes'),
  on(greetings, 'التاسعة', 'opens'), on(greetings, 'السادسة', 'closes'),
  on(greetings, 'nueve', 'opens'), on(greetings, 'seis', 'closes'),
]

// Fifth demo: the text changes
const draft = ref('Send the report to Carla before Friday. Ask Bruno for the numbers.')
const taskLabels: AnnotationLabel[] = [{ id: 'who', label: 'Who', color: 'secondary' }, { id: 'when', label: 'When', color: 'tertiary' }]
const marks = ref([on(draft.value, 'Carla', 'who'), on(draft.value, 'before Friday', 'when'), on(draft.value, 'Bruno', 'who')])
watch(draft, (now, before) => { marks.value = reanchorAnnotations(before, now, marks.value).annotations }, { flush: 'sync' })

const annProps: PropDef[] = [
  { name: 'text', type: 'string', description: 'The text. After changing it, move the annotations with reanchorAnnotations(oldText, newText, annotations).' },
  { name: 'labels', type: 'AnnotationLabel[]', description: 'The labels to choose from: { id, label?, color?, shortcut?, description? }. Colors go through the theme\'s roles and shortcuts are 1 to 9 unless set.' },
  { name: 'modelValue', type: 'TextAnnotation[]', default: '[]', description: 'The annotations (v-model): { id, start, end, label, note? }. text.slice(start, end) is what each one covers.' },
  { name: 'suggestions', type: 'TextAnnotation[]', default: '[]', description: 'Annotations proposed by a model, drawn dashed, to accept or reject (v-model:suggestions). score, 0 to 1, is shown.' },
  { name: 'selected', type: 'string | null', default: 'null', description: 'The id of the chosen annotation or suggestion (v-model:selected).' },
  { name: 'activeLabel', type: 'string | null', default: 'null', description: 'The label kept pressed: selecting text with a mouse or pen annotates it right away (v-model:activeLabel).' },
  { name: 'variant', type: "'highlight' | 'underline' | 'tag'", default: "'highlight'", description: 'A color behind the words, a line under them, or a color and the label\'s name after them. Overlapping ones also get a line each.' },
  { name: 'snap', type: "'word' | 'character'", default: "'word'", description: 'Selections grow to whole words, or stay as made. Emoji are never split.' },
  { name: 'overlap', type: 'boolean', default: 'true', description: 'Allows annotations that overlap.' },
  { name: 'showLabels', type: 'boolean', default: 'true', description: 'Shows the labels over the text: a legend, and pressing one keeps it on.' },
  { name: 'popover', type: 'boolean', default: 'true', description: 'Opens the panels at a selection and at the chosen annotation. Turn it off to use your own, with v-model:selected.' },
  { name: 'notes', type: 'boolean', default: 'true', description: 'The panel has a field for a note.' },
  { name: 'label', type: 'string', description: 'Accessible name of the text.' },
  { name: 'readonly', type: 'boolean', default: 'false', description: 'Annotations can be opened and read, not changed.' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the component.' },
]
const annEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'TextAnnotation[]', description: 'The annotations changed.' },
  { name: 'update:suggestions', payload: 'TextAnnotation[]', description: 'The suggestions left, after one was accepted, rejected or resized.' },
  { name: 'update:selected', payload: 'string | null', description: 'Another annotation was chosen, or none.' },
  { name: 'update:activeLabel', payload: 'string | null', description: 'A label was pressed or released.' },
  { name: 'create', payload: 'TextAnnotation', description: 'An annotation was added by the user.' },
  { name: 'change', payload: 'TextAnnotation', description: 'An annotation\'s range, label or note changed.' },
  { name: 'remove', payload: 'TextAnnotation', description: 'An annotation was deleted.' },
  { name: 'accept', payload: 'TextAnnotation', description: 'A suggestion was accepted.' },
  { name: 'reject', payload: 'TextAnnotation', description: 'A suggestion was rejected.' },
]
const annSlots: SlotDef[] = [
  { name: 'popover', scope: '{ annotation, label, text, suggested, update, remove, accept, reject, close }', description: 'The panel of the chosen annotation. update takes what changes: { label }, { note }.' },
  { name: 'picker', scope: '{ start, end, text, annotate, close }', description: 'The panel over a selection, instead of the labels. annotate(labelId) adds the annotation.' },
]
const helpers: PropDef[] = [
  { name: 'reanchorAnnotations(oldText, newText, annotations)', type: '{ annotations, lost }', description: 'Moves annotations to where their words are after the text changed. Those whose words are gone are in lost.' },
  { name: 'snapTextRange(text, start, end, snap?, lang?)', type: '{ start, end } | null', description: 'A rough range without the spaces around it, grown to whole words.' },
  { name: 'annotationsToCodePoints(text, annotations)', type: 'TextAnnotation[]', description: 'Offsets as Python counts them, where an emoji is one character.' },
  { name: 'annotationsFromCodePoints(text, annotations)', type: 'TextAnnotation[]', description: 'And back: offsets that come from Python, as JavaScript counts.' },
]
const keys = [
  ['Arrows, Home, End', 'Move the caret. With Ctrl, by words'],
  ['Shift + arrows', 'Select text'],
  ['1 to 9, or a label\'s own key', 'Annotate the selection, change the chosen annotation\'s label, or press the label'],
  ['Alt + Down / Up', 'Next and previous annotation'],
  ['Enter', 'Choose the annotation at the caret, then go into its panel'],
  ['Shift + Left / Right', 'With an annotation chosen: move its end. With Alt too, its start'],
  ['Delete', 'Delete the chosen annotation, or reject the suggestion'],
  ['Escape', 'Close the panel, or cancel a drag'],
]

const onCode = `/** An annotation on the first place some words appear */
const on = (text: string, words: string, label: string, more: Partial<TextAnnotation> = {}): TextAnnotation => {
  const start = text.indexOf(words)
  return { id: \`\${label}-\${start}\`, start, end: start + words.length, label, ...more }
}`
const entityCode = `<div class="flex w-full flex-col gap-4">
  <MSegmentedButton v-model="variant" :options="variants" class="self-start" />
  <MTextAnnotator v-model="entities" :text="news" :labels="entityLabels" :variant="variant" />
  <pre class="max-h-48 overflow-auto rounded-md bg-surface-container-high p-3 font-mono text-body-small">{{ entities.map((e) => \`\${e.start}-\${e.end} \${e.label} \${news.slice(e.start, e.end)}\`).join('\\n') }}</pre>
</div>`
const entityScript = `import { ref } from 'vue'
import { MSegmentedButton, MTextAnnotator } from '@m3ui-vue/m3ui-vue'
import type { AnnotationLabel, SegmentedOption, TextAnnotation } from '@m3ui-vue/m3ui-vue'

${onCode}

const entityLabels: AnnotationLabel[] = [
  { id: 'PER', label: 'Person' },
  { id: 'ORG', label: 'Organization' },
  { id: 'LOC', label: 'Place' },
  { id: 'DATE', label: 'Date', color: 'success' },
]
const news = '${news}'
const entities = ref([on(news, 'Ana López', 'PER'), on(news, 'Northwind', 'ORG'), on(news, 'Lisbon', 'LOC')])
const variant = ref<'highlight' | 'underline' | 'tag'>('tag')
const variants: SegmentedOption<'highlight' | 'underline' | 'tag'>[] = [
  { value: 'tag', label: 'Tag' },
  { value: 'highlight', label: 'Highlight' },
  { value: 'underline', label: 'Underline' },
]`
const reviewCode = `<MCard variant="outlined" class="flex w-full flex-col gap-4 p-4">
  <MTextAnnotator
    ref="review"
    v-model="clauses"
    v-model:suggestions="proposals"
    :text="contract"
    :labels="clauseLabels"
  />
  <div class="flex flex-wrap items-center gap-2">
    <MButton icon="done_all" :disabled="!proposals.length" @click="review?.acceptAll()">Accept all</MButton>
    <MButton variant="text" :disabled="!proposals.length" @click="review?.rejectAll()">Reject all</MButton>
    <span class="text-body-medium text-on-surface-variant">{{ proposals.length }} to review</span>
  </div>
</MCard>`
const reviewScript = `import { ref } from 'vue'
import { MButton, MCard, MTextAnnotator } from '@m3ui-vue/m3ui-vue'
import type { AnnotationLabel } from '@m3ui-vue/m3ui-vue'

// \`on\`, from the first demo, finds the words in the text
const clauseLabels: AnnotationLabel[] = [
  { id: 'payment', label: 'Payment', color: 'primary' },
  { id: 'term', label: 'Term', color: 'tertiary' },
  { id: 'liability', label: 'Liability', color: 'error' },
]
const clauses = ref([on(contract, 'This agreement lasts twelve months', 'term')])
const proposals = ref([
  on(contract, 'shall pay each invoice within 30 days', 'payment', { score: 0.96 }),
  on(contract, 'renews automatically', 'term', { score: 0.81 }),
  on(contract, 'limited to the fees paid', 'liability', { score: 0.64 }),
])
const review = ref<InstanceType<typeof MTextAnnotator>>()`
const interviewCode = `<div class="grid w-full gap-4 md:grid-cols-[3fr_2fr]">
  <MTextAnnotator v-model="notes" v-model:selected="chosen" :text="interview" :labels="themes" variant="underline" />
  <MCard variant="filled">
    <MList>
      <MListItem
        v-for="n in byPlace"
        :key="n.id"
        clickable
        :active="n.id === chosen"
        :overline="themeName(n.label)"
        :title="interview.slice(n.start, n.end)"
        :subtitle="n.note"
        @click="chosen = n.id"
      />
    </MList>
  </MCard>
</div>`
const interviewScript = `import { computed, ref } from 'vue'
import { MCard, MList, MListItem, MTextAnnotator } from '@m3ui-vue/m3ui-vue'
import type { AnnotationLabel } from '@m3ui-vue/m3ui-vue'

const themes: AnnotationLabel[] = [
  { id: 'need', label: 'Need', color: 'primary' },
  { id: 'pain', label: 'Pain point', color: 'error' },
  { id: 'quote', label: 'Quote', color: 'tertiary', shortcut: 'q' },
]
const notes = ref([
  on(interview, 'the list takes forever to load, so I end up calling the warehouse', 'pain', { note: 'Third person this week to mention calling' }),
  on(interview, 'calling the warehouse', 'need'),
  on(interview, 'if it just told me what ran out overnight, I would never open the rest', 'quote'),
])
const chosen = ref<string | null>(null)
const themeName = (id: string) => themes.find((l) => l.id === id)?.label
const byPlace = computed(() => [...notes.value].sort((a, b) => a.start - b.start))`
const readCode = `<MTextAnnotator :model-value="times" :text="greetings" :labels="hours" readonly class="w-full text-title-medium" />`
const readScript = `import { MTextAnnotator } from '@m3ui-vue/m3ui-vue'
import type { AnnotationLabel } from '@m3ui-vue/m3ui-vue'

const hours: AnnotationLabel[] = [{ id: 'opens', label: 'Opens', color: 'success' }, { id: 'closes', label: 'Closes', color: 'error' }]
const times = [
  on(greetings, 'nine', 'opens', { note: 'Ten on Sundays' }), on(greetings, 'six', 'closes'),
  on(greetings, 'التاسعة', 'opens'), on(greetings, 'السادسة', 'closes'),
  on(greetings, 'nueve', 'opens'), on(greetings, 'seis', 'closes'),
]`
const editCode = `<div class="flex w-full max-w-xl flex-col gap-4">
  <MTextField v-model="draft" label="Text" multiline auto-grow :rows="2" />
  <MTextAnnotator v-model="marks" :text="draft" :labels="taskLabels" variant="tag" :notes="false" />
</div>`
const editScript = `import { ref, watch } from 'vue'
import { MTextAnnotator, MTextField, reanchorAnnotations } from '@m3ui-vue/m3ui-vue'
import type { AnnotationLabel } from '@m3ui-vue/m3ui-vue'

const draft = ref('Send the report to Carla before Friday. Ask Bruno for the numbers.')
const taskLabels: AnnotationLabel[] = [{ id: 'who', label: 'Who', color: 'secondary' }, { id: 'when', label: 'When', color: 'tertiary' }]
const marks = ref([on(draft.value, 'Carla', 'who'), on(draft.value, 'before Friday', 'when'), on(draft.value, 'Bruno', 'who')])
watch(draft, (now, before) => {
  marks.value = reanchorAnnotations(before, now, marks.value).annotations
}, { flush: 'sync' })`
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MTextAnnotator</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Highlights and labels ranges of a text: named entities for a model, clauses of a contract, quotes of an
        interview. Select with the mouse, a finger or the keyboard and pick a label; annotations can overlap, be resized,
        commented and deleted, and a model's suggestions accepted or rejected. The v-model is plain data with offsets
        into your text: emoji count as JavaScript counts them, and the labels drawn between the words don't count at all.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Named entities"
      description="Select some words and pick a label, or press its number. Pressing a label first keeps it on, so that each selection is annotated right away. Click an annotation to change its label or drag its ends."
      :code="entityCode"
      :script="entityScript"
    >
      <div class="flex w-full flex-col gap-4">
        <MSegmentedButton v-model="variant" :options="variants" class="self-start" />
        <MTextAnnotator v-model="entities" :text="news" :labels="entityLabels" :variant="variant" />
        <pre class="max-h-48 overflow-auto rounded-md bg-surface-container-high p-3 font-mono text-body-small">{{ entities.map((e) => `${e.start}-${e.end} ${e.label} ${news.slice(e.start, e.end)}`).join('\n') }}</pre>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Reviewing suggestions"
      description="What a model proposes is dashed until someone accepts it. Click one to see how sure the model is, or go through them with Alt and the arrow keys: Enter goes into the panel, Enter again accepts."
      :code="reviewCode"
      :script="reviewScript"
    >
      <MCard variant="outlined" class="flex w-full flex-col gap-4 p-4">
        <MTextAnnotator
          ref="review"
          v-model="clauses"
          v-model:suggestions="proposals"
          :text="contract"
          :labels="clauseLabels"
        />
        <div class="flex flex-wrap items-center gap-2">
          <MButton icon="done_all" :disabled="!proposals.length" @click="review?.acceptAll()">Accept all</MButton>
          <MButton variant="text" :disabled="!proposals.length" @click="review?.rejectAll()">Reject all</MButton>
          <span class="text-body-medium text-on-surface-variant">{{ proposals.length }} to review</span>
        </div>
      </MCard>
    </ComponentDemo>

    <ComponentDemo
      title="Overlapping themes, with a list beside"
      description="Coding an interview: one theme inside another gets its own line. The list and the text share v-model:selected, so choosing in one shows it in the other. Click the same words again to reach the annotation around them."
      :code="interviewCode"
      :script="interviewScript"
    >
      <div class="grid w-full gap-4 md:grid-cols-[3fr_2fr]">
        <MTextAnnotator v-model="notes" v-model:selected="chosen" :text="interview" :labels="themes" variant="underline" />
        <MCard variant="filled">
          <MList>
            <MListItem
              v-for="n in byPlace"
              :key="n.id"
              clickable
              :active="n.id === chosen"
              :overline="themeName(n.label)"
              :title="interview.slice(n.start, n.end)"
              :subtitle="n.note"
              @click="chosen = n.id"
            />
          </MList>
        </MCard>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Read-only, in several languages"
      description="The labels become a legend and annotations only open. Each paragraph reads in its own direction, and the text takes the size of your class."
      :code="readCode"
      :script="readScript"
    >
      <MTextAnnotator :model-value="times" :text="greetings" :labels="hours" readonly class="w-full text-title-medium" />
    </ComponentDemo>

    <ComponentDemo
      title="A text that changes"
      description="Edit the text: reanchorAnnotations keeps each annotation on its words, and drops the ones whose words are gone."
      :code="editCode"
      :script="editScript"
    >
      <div class="flex w-full max-w-xl flex-col gap-4">
        <MTextField v-model="draft" label="Text" multiline auto-grow :rows="2" />
        <MTextAnnotator v-model="marks" :text="draft" :labels="taskLabels" variant="tag" :notes="false" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Keyboard</h3>
    <dl class="flex flex-col divide-y divide-outline-variant rounded-xl border border-outline-variant">
      <div v-for="[key, action] in keys" :key="key" class="flex flex-wrap gap-x-6 gap-y-1 px-4 py-3">
        <dt class="min-w-0 flex-[1_1_16rem] text-body-medium font-medium">{{ key }}</dt>
        <dd class="min-w-0 flex-[2_1_16rem] text-body-medium text-on-surface-variant">{{ action }}</dd>
      </div>
    </dl>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="annProps" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="annEvents" />
    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="annSlots" />
    <p class="mt-4 text-body-medium text-on-surface-variant">
      A template ref exposes
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">annotate(label, range?)</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">remove(id)</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">accept(id)</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">reject(id)</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">acceptAll()</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">rejectAll()</code>,
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">scrollTo(id)</code> and
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">focus()</code>.
    </p>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Helpers</h3>
    <PropsTable :props="helpers" />

    <ComponentPager current="MTextAnnotator" />
  </div>
</template>
