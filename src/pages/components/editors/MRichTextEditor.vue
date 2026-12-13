<script setup lang="ts">
import { ref } from 'vue'
import { MCard } from '@m3ui-vue/m3ui-vue'
import { MRichTextEditor } from '@m3ui-vue/m3ui-vue/rich-text-editor'
import ComponentDemo from '@/components/ComponentDemo.vue'
import EditorVariantPicker from '@/components/demos/EditorVariantPicker.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const richTextContent = ref('<p>This is <strong>bold</strong> and <em>italic</em> text.</p><p>Try editing this content!</p>')
const richTextDisabledContent = ref('<p>This editor is <strong>disabled</strong> — the toolbar and content are not editable.</p>')
const richTextFillContent = ref(
  '<p>Hi team,</p><p>Here are the notes from today\'s sync:</p><ul><li>The new onboarding ships on Monday</li><li>Design review moves to Thursday</li><li>Please update your tickets before Friday</li></ul><p>Keep typing below: the toolbar stays put and the text scrolls inside the editor, while the editor itself keeps the height of the card.</p><p>Thanks!</p>',
)
const richTextEsContent = ref('<p>Editor con la barra de herramientas <strong>en español</strong>.</p>')

const richTextProps: PropDef[] = [
  { name: 'modelValue', type: 'string', description: 'HTML content (v-model)' },
  { name: 'placeholder', type: 'string', description: 'Placeholder text shown on an empty document' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables editing' },
  { name: 'minHeight', type: 'string', default: "'200px'", description: 'Minimum height of the text area (not used with fill)' },
  { name: 'fill', type: 'boolean', default: 'false', description: 'Fills the height you give the editor (class="h-full", flex-1…): the toolbar stays put and the text scrolls inside, instead of the editor growing with its content' },
  { name: 'labels', type: 'RichTextEditorLabels', description: 'Object with all toolbar/dialog label overrides for i18n (see the type below) — defaults come from useLocale()' },
  { name: 'error', type: 'boolean | string', description: 'Error state. A string is also the message' },
  { name: 'errorLabel', type: 'string', description: 'Error message shown when error is true' },
  { name: 'required', type: 'boolean', default: 'false', description: 'Inside an MForm or with rules, the document needs some text or an image' },
  { name: 'rules', type: 'ValidationRule | ValidationRule[]', description: "Validation rules: functions (value, ctx) => true | 'message' (may be async) or a Standard Schema. See MForm" },
  { name: 'validateOn', type: "'blur' | 'input' | 'submit'", default: "'blur'", description: 'When the rules are checked and shown' },
  { name: 'validateDebounce', type: 'number', description: "Wait this long (ms) after the value stops changing before re-checking: one request for an async rule, not one per key. Defaults to its MForm's" },
  { name: 'name', type: 'string', description: 'The key of this field in its MForm' },
  { name: 'variant', type: "'standard' | 'expressive' | 'expressive-contained'", default: "'standard'", description: "The look: 'standard' is the outlined editor; 'expressive' a tonal tile with a floating toolbar of filled toggles that morph round to square when on, a heading pill, tonal quotes and code; 'expressive-contained' puts the document in a surface tile inside a tonal frame, the toolbar on the frame. Not an M3 spec look (M3 has no editor component): built from the M3 Expressive vocabulary the tables and the calendar use. createM3UI({ expressive: true }) makes it the default." },
]

// The Expressive demo
const xHtml = ref('<h2>Release notes</h2><p>The editors now come in an <strong>expressive</strong> look, with <code>variant</code>.</p><blockquote>Tonal surfaces, bigger corners, toggles that morph.</blockquote><ul><li>Code and JSON editors</li><li>Diff, log and JSON viewers</li></ul>')

const richTextEvents: EventDef[] = [
  { name: 'blur', payload: '—', description: 'Focus left it (wire a validation library\'s touch here)' },
  { name: 'update:modelValue', payload: 'string', description: 'Emitted with the editor HTML on every content change — powers v-model' },
]

const richTextTypes: TypeDef[] = [
  {
    name: 'RichTextEditorLabels',
    description: 'All fields optional — unset ones fall back to the active locale',
    fields: [
      { name: 'bold', type: 'string', description: "'Bold' toolbar button title" },
      { name: 'italic', type: 'string', description: "'Italic' toolbar button title" },
      { name: 'underline', type: 'string', description: "'Underline' toolbar button title" },
      { name: 'strikethrough', type: 'string', description: "'Strikethrough' toolbar button title" },
      { name: 'highlight', type: 'string', description: "'Highlight' toolbar button title" },
      { name: 'bulletList', type: 'string', description: "'Bullet list' toolbar button title" },
      { name: 'orderedList', type: 'string', description: "'Ordered list' toolbar button title" },
      { name: 'blockquote', type: 'string', description: "'Blockquote' toolbar button title" },
      { name: 'code', type: 'string', description: "'Code' toolbar button title" },
      { name: 'alignLeft', type: 'string', description: "'Align left' toolbar button title" },
      { name: 'alignCenter', type: 'string', description: "'Align center' toolbar button title" },
      { name: 'alignRight', type: 'string', description: "'Align right' toolbar button title" },
      { name: 'undo', type: 'string', description: "'Undo' toolbar button title" },
      { name: 'redo', type: 'string', description: "'Redo' toolbar button title" },
      { name: 'link', type: 'string', description: "'Link' toolbar button title" },
      { name: 'image', type: 'string', description: "'Image' toolbar button title" },
      { name: 'paragraph', type: 'string', description: "Heading-menu label for plain paragraph text" },
      { name: 'heading1', type: 'string', description: "Heading-menu label for H1" },
      { name: 'heading2', type: 'string', description: "Heading-menu label for H2" },
      { name: 'heading3', type: 'string', description: "Heading-menu label for H3" },
      { name: 'insertLink', type: 'string', description: "Link dialog title" },
      { name: 'insertImage', type: 'string', description: "Image dialog title" },
      { name: 'imageUrlLabel', type: 'string', description: "Image dialog field label" },
      { name: 'cancel', type: 'string', description: "Cancel button text in the link/image dialogs" },
      { name: 'insert', type: 'string', description: "Insert button text in the link/image dialogs" },
    ],
  },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MRichTextEditor</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A WYSIWYG editor built on tiptap, with a formatting toolbar covering text styles, lists, alignment,
        links, and images.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Rich Text Editor"
      description="WYSIWYG editor with formatting toolbar."
      :code="`<div class=&quot;w-full&quot;>
  <MRichTextEditor v-model=&quot;richTextContent&quot; placeholder=&quot;Start writing...&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MRichTextEditor } from '@m3ui-vue/m3ui-vue/rich-text-editor'

const richTextContent = ref('<p>This is <strong>bold</strong> and <em>italic</em> text.</p><p>Try editing this content!</p>')`"
    >
      <div class="w-full">
        <MRichTextEditor v-model="richTextContent" placeholder="Start writing..." />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Fill the height"
      description="With fill, the editor takes the height you give it (here flex-1 inside a fixed-height card, like a mail composer) and scrolls its text inside, keeping the toolbar in view. Without it the editor grows with its content from minHeight."
      :code="`<MCard variant=&quot;outlined&quot; class=&quot;flex h-96 w-full flex-col overflow-hidden p-0&quot;>
  <div class=&quot;border-b border-outline-variant px-4 py-3 text-body-large text-on-surface-variant&quot;>To: team@example.com</div>
  <div class=&quot;border-b border-outline-variant px-4 py-3 text-body-large text-on-surface&quot;>Subject: Sync notes</div>
  <div class=&quot;flex min-h-0 flex-1 flex-col p-2&quot;>
    <MRichTextEditor v-model=&quot;richTextFillContent&quot; fill class=&quot;flex-1&quot; />
  </div>
</MCard>`"
      :script="`import { ref } from 'vue'
import { MCard } from '@m3ui-vue/m3ui-vue'
import { MRichTextEditor } from '@m3ui-vue/m3ui-vue/rich-text-editor'

const richTextFillContent = ref(
  '<p>Hi team,</p><p>Here are the notes from today\\'s sync:</p><ul><li>The new onboarding ships on Monday</li><li>Design review moves to Thursday</li><li>Please update your tickets before Friday</li></ul><p>Keep typing below: the toolbar stays put and the text scrolls inside the editor, while the editor itself keeps the height of the card.</p><p>Thanks!</p>',
)`"
    >
      <MCard variant="outlined" class="flex h-96 w-full flex-col overflow-hidden p-0">
        <div class="border-b border-outline-variant px-4 py-3 text-body-large text-on-surface-variant">To: team@example.com</div>
        <div class="border-b border-outline-variant px-4 py-3 text-body-large text-on-surface">Subject: Sync notes</div>
        <div class="flex min-h-0 flex-1 flex-col p-2">
          <MRichTextEditor v-model="richTextFillContent" fill class="flex-1" />
        </div>
      </MCard>
    </ComponentDemo>

    <ComponentDemo
      title="Disabled"
      description="With disabled, the toolbar disappears and the content becomes non-editable, shown at reduced opacity."
      :code="`<div class=&quot;w-full&quot;>
  <MRichTextEditor v-model=&quot;richTextDisabledContent&quot; :disabled=&quot;true&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MRichTextEditor } from '@m3ui-vue/m3ui-vue/rich-text-editor'

const richTextDisabledContent = ref('<p>This editor is <strong>disabled</strong> — the toolbar and content are not editable.</p>')`"
    >
      <div class="w-full">
        <MRichTextEditor v-model="richTextDisabledContent" :disabled="true" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Custom Labels (i18n)"
      description="Override any toolbar/dialog label via the labels prop, independent of the app-wide locale."
      :code="`<div class=&quot;w-full&quot;>
  <MRichTextEditor
    v-model=&quot;richTextEsContent&quot;
    :labels=&quot;{ bold: 'Negrita', italic: 'Cursiva', underline: 'Subrayado', link: 'Enlace', image: 'Imagen' }&quot;
  />
</div>`"
      :script="`import { ref } from 'vue'
import { MRichTextEditor } from '@m3ui-vue/m3ui-vue/rich-text-editor'

const richTextEsContent = ref('<p>Editor con la barra de herramientas <strong>en español</strong>.</p>')`"
    >
      <div class="w-full">
        <MRichTextEditor
          v-model="richTextEsContent"
          :labels="{ bold: 'Negrita', italic: 'Cursiva', underline: 'Subrayado', link: 'Enlace', image: 'Imagen' }"
        />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Expressive"
      description="variant=&quot;expressive&quot;: a floating toolbar of filled toggles that morph from round to square when on (M3 Expressive's toolbar), a heading pill, tonal quotes and inline code. Select some text and try the toggles. Not an M3 spec look (M3 has no editor component): built from the M3 Expressive vocabulary the tables and the calendar use. createM3UI({ expressive: true }) makes it the default."
      :code="`<MRichTextEditor v-model=&quot;html&quot; variant=&quot;expressive&quot; />`"
    >
      <EditorVariantPicker v-slot="{ variant }">
        <MRichTextEditor v-model="xHtml" :variant="variant" />
      </EditorVariantPicker>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="richTextProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="richTextEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="richTextTypes" />

    <MCard class="mt-4 overflow-hidden border-s-4 border-s-tertiary p-5">
      <p class="mb-2 text-title-small font-medium">Peer Dependencies</p>
      <pre class="rounded-lg bg-surface-container p-3 text-body-small"><code>@tiptap/vue-3  @tiptap/starter-kit  @tiptap/extension-underline
@tiptap/extension-text-align  @tiptap/extension-link
@tiptap/extension-image  @tiptap/extension-highlight
@tiptap/extension-placeholder  @tiptap/extension-text-style
@tiptap/extension-color</code></pre>
    </MCard>

    <ComponentPager current="MRichTextEditor" />
  </div>
</template>
