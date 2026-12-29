<script setup lang="ts">
import { ref } from 'vue'
import { MInlineEdit, MCard, MDivider, MSelect, MChip, MDurationField, MSwitch, required, maxLength, formatDuration } from '@m3ui-vue/m3ui-vue'
import type { InlineEditSlot } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const title = ref('Autumn menu launch')
const about = ref('Eight new dishes, photographed and priced.\nTasting with the team on Thursday.')

const username = ref('mara.quill')
const saves = ref<string[]>([])
async function saveUsername(name: string) {
  saves.value.unshift(`PUT /api/me { "username": "${name}" }`)
  await new Promise((r) => setTimeout(r, 1200))
  if (name.toLowerCase() === 'admin') throw new Error('That name is taken')
}

const listName = ref('Weekend groceries')

const status = ref('review')
const statuses = [
  { value: 'todo', label: 'To do' },
  { value: 'review', label: 'In review' },
  { value: 'done', label: 'Done' },
]
const estimate = ref(90)

const contact = ref('hello@m3ui.dev')

const note = ref('Water the ferns')
const editingNote = ref(false)

const componentProps: PropDef[] = [
  { name: "modelValue", type: "T | null", description: "The value (v-model). Text, unless you give your own editor slot" },
  { name: "editing", type: "boolean", description: "Whether it is being edited (v-model:editing). Setting it to false cancels" },
  { name: "label", type: "string", description: "What the text is (\"Project name\"): names the text box and the edit button for screen readers" },
  { name: "multiline", type: "boolean", default: "false", description: "Several lines: Enter adds one, Ctrl or Cmd + Enter saves" },
  { name: "placeholder", type: "string", default: "locale's 'Add text'", description: "Shown when there is no text, at rest and while editing" },
  { name: "save", type: "(value: T, previous) => void | boolean | string | Promise<...>", description: "Saves the value before it is accepted. Return a promise to keep the editor open and busy meanwhile. Resolving to a message (or false), or throwing, keeps it open with that message" },
  { name: "rules", type: "ValidationRule | ValidationRule[]", description: "Validation rules checked on saving (may be async), or a Standard Schema. The first failure is shown and nothing is saved. See MForm" },
  { name: "error", type: "string | null", description: "An error from outside, shown under the text" },
  { name: "blurAction", type: "'save' | 'cancel' | 'keep'", default: "'save' ('keep' with an editor slot)", description: "What leaving the editor does" },
  { name: "trigger", type: "'click' | 'dblclick' | 'button'", default: "'click'", description: "What starts editing: a click on the text, a double click, or only the edit button" },
  { name: "editIcon", type: "'hover' | 'always' | 'none'", default: "'hover'", description: "The pencil after the text. On touch screens hover is always" },
  { name: "actions", type: "boolean", default: "false", description: "Show save and cancel buttons under the text while editing" },
  { name: "selectOnEdit", type: "'all' | 'end'", default: "'all' ('end' with multiline)", description: "What is selected when editing starts: all the text, or nothing with the caret at the end" },
  { name: "trim", type: "boolean", default: "true", description: "Remove spaces around the text on saving" },
  { name: "maxlength", type: "number", description: "Longest text the text box takes, in characters" },
  { name: "inputmode", type: "'text' | 'email' | 'url' | 'tel' | 'search' | 'numeric' | 'decimal' | 'none'", description: "The keyboard a phone shows for the text box" },
  { name: "disabled", type: "boolean", default: "false", description: "It cannot be edited, and looks it" },
  { name: "readonly", type: "boolean", default: "false", description: "It cannot be edited; it is just the text" },
]
const componentEvents: EventDef[] = [
  { name: "update:modelValue", payload: "T", description: "The new value, once saved (after save resolved)" },
  { name: "update:editing", payload: "boolean", description: "Editing started or ended" },
  { name: "save", payload: "(value: T, previous: T | null)", description: "Saved, with the new value and the one before. Not emitted when nothing changed" },
  { name: "cancel", description: "Left without saving" },
  { name: "error", payload: "string", description: "A save was refused by the rules or failed, with its message" },
]
const componentSlots: SlotDef[] = [
  { name: "default", scope: "{ value, edit, empty }", description: "The text at rest, drawn your way. Links and buttons in it keep working and do not start editing" },
  { name: "editor", scope: "{ value, update, save, cancel, pending, error }", description: "Your own editor instead of the text box. update(value) changes the draft, save() saves it, save(value) saves that value. Popups it opens count as part of it" },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MInlineEdit</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Text that turns into an editor right where it is: a page title, a cell, a note. The editor takes the font, color and
        wrapping of the text around it, so nothing on the page moves. It saves on Enter or on leaving, cancels on Escape, checks
        your rules, and waits for an async save with the text kept if it fails. Not an M3 component: a plus built from M3 tokens.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A title and its description"
      description="Click the title: it stays a headline, wraps like one, and grows with what you type. The description takes several lines, so there Enter adds a line and Ctrl or Cmd + Enter saves."
      :code="`<div class=&quot;w-full max-w-xl px-2&quot;>
  <h2 class=&quot;text-headline-medium&quot;>
    <MInlineEdit v-model=&quot;title&quot; label=&quot;Project name&quot; />
  </h2>
  <div class=&quot;mt-2 text-body-large text-on-surface-variant&quot;>
    <MInlineEdit v-model=&quot;about&quot; label=&quot;Description&quot; multiline class=&quot;w-full&quot; placeholder=&quot;Add a description&quot; />
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MInlineEdit } from '@m3ui-vue/m3ui-vue'

const title = ref('Autumn menu launch')
const about = ref('Eight new dishes, photographed and priced.\\nTasting with the team on Thursday.')`"
    >
      <div class="w-full max-w-xl px-2">
        <h2 class="text-headline-medium">
          <MInlineEdit v-model="title" label="Project name" />
        </h2>
        <div class="mt-2 text-body-large text-on-surface-variant">
          <MInlineEdit v-model="about" label="Description" multiline class="w-full" placeholder="Add a description" />
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Saving to a server"
      description="save returns a promise: the editor stays open and busy until it settles. Try the name Admin, which this fake server refuses: the text is kept, with the reason under it."
      :code="`<MCard variant=&quot;outlined&quot; class=&quot;w-full max-w-md overflow-visible! p-4&quot;>
  <div class=&quot;text-label-medium text-on-surface-variant&quot;>Username</div>
  <div class=&quot;pb-10 text-title-large&quot;>
    <MInlineEdit v-model=&quot;username&quot; label=&quot;Username&quot; :save=&quot;saveUsername&quot; edit-icon=&quot;always&quot; />
  </div>
  <div class=&quot;min-h-16 rounded-md bg-surface-container p-3 font-mono text-body-small text-on-surface-variant&quot;>
    <div v-if=&quot;!saves.length&quot;>Requests show here</div>
    <div v-for=&quot;(s, i) in saves.slice(0, 3)&quot; :key=&quot;i&quot;>{{ s }}</div>
  </div>
</MCard>`"
      :script="`import { ref } from 'vue'
import { MInlineEdit, MCard } from '@m3ui-vue/m3ui-vue'

const username = ref('mara.quill')
const saves = ref<string[]>([])
async function saveUsername(name: string) {
  saves.value.unshift(\`PUT /api/me { &quot;username&quot;: &quot;\${name}&quot; }\`)
  await new Promise((r) => setTimeout(r, 1200))
  if (name.toLowerCase() === 'admin') throw new Error('That name is taken')
}`"
    >
      <MCard variant="outlined" class="w-full max-w-md overflow-visible! p-4">
        <div class="text-label-medium text-on-surface-variant">Username</div>
        <div class="pb-10 text-title-large">
          <MInlineEdit v-model="username" label="Username" :save="saveUsername" edit-icon="always" />
        </div>
        <div class="min-h-16 rounded-md bg-surface-container p-3 font-mono text-body-small text-on-surface-variant">
          <div v-if="!saves.length">Requests show here</div>
          <div v-for="(s, i) in saves.slice(0, 3)" :key="i">{{ s }}</div>
        </div>
      </MCard>
    </ComponentDemo>

    <ComponentDemo
      title="Rules and buttons"
      description="The library's validation rules run before saving. actions adds save and cancel buttons under the text, handy on a phone. Leave it empty, or go over 20 characters."
      :code="`<div class=&quot;w-full max-w-md px-2 pb-16 text-title-large&quot;>
  <MInlineEdit
    v-model=&quot;listName&quot;
    label=&quot;List name&quot;
    :rules=&quot;[required('A list needs a name'), maxLength(20)]&quot;
    actions
  />
</div>`"
      :script="`import { ref } from 'vue'
import { MInlineEdit, required, maxLength } from '@m3ui-vue/m3ui-vue'

const listName = ref('Weekend groceries')`"
    >
      <div class="w-full max-w-md px-2 pb-16 text-title-large">
        <MInlineEdit
          v-model="listName"
          label="List name"
          :rules="[required('A list needs a name'), maxLength(20)]"
          actions
        />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Your own editor"
      description="The editor slot takes any control: here a select that saves as soon as something is picked, and a duration field that saves on Enter. The default slot draws the value at rest."
      :code="`<div class=&quot;flex min-h-40 w-full max-w-md flex-col gap-4&quot;>
  <div class=&quot;flex min-h-14 items-center gap-4&quot;>
    <span class=&quot;w-20 shrink-0 text-label-large text-on-surface-variant&quot;>Status</span>
    <MInlineEdit v-model=&quot;status&quot; label=&quot;Status&quot; class=&quot;min-w-0 flex-1&quot; blur-action=&quot;cancel&quot;>
      <template #default=&quot;{ value }&quot;>
        <MChip :tone=&quot;value === 'done' ? 'success' : 'primary'&quot;>{{ statuses.find((s) => s.value === value)?.label }}</MChip>
      </template>
      <template #editor=&quot;{ value, save }&quot;>
        <MSelect :model-value=&quot;value&quot; :options=&quot;statuses&quot; label=&quot;Status&quot; @update:model-value=&quot;(v) => save(String(v))&quot; />
      </template>
    </MInlineEdit>
  </div>
  <MDivider />
  <div class=&quot;flex min-h-14 items-center gap-4&quot;>
    <span class=&quot;w-20 shrink-0 text-label-large text-on-surface-variant&quot;>Estimate</span>
    <MInlineEdit v-model=&quot;estimate&quot; label=&quot;Estimate&quot; class=&quot;min-w-0 flex-1&quot; blur-action=&quot;save&quot;>
      <template #default=&quot;{ value }&quot;>{{ formatDuration(value ?? 0) }}</template>
      <template #editor=&quot;{ value, update }&quot;>
        <MDurationField :model-value=&quot;value&quot; label=&quot;Estimate&quot; :step=&quot;15&quot; @update:model-value=&quot;(v) => update(Number(v))&quot; />
      </template>
    </MInlineEdit>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MInlineEdit, MDivider, MSelect, MChip, MDurationField, formatDuration } from '@m3ui-vue/m3ui-vue'

const status = ref('review')
const statuses = [
  { value: 'todo', label: 'To do' },
  { value: 'review', label: 'In review' },
  { value: 'done', label: 'Done' },
]
const estimate = ref(90)`"
    >
      <div class="flex min-h-40 w-full max-w-md flex-col gap-4">
        <div class="flex min-h-14 items-center gap-4">
          <span class="w-20 shrink-0 text-label-large text-on-surface-variant">Status</span>
          <MInlineEdit v-model="status" label="Status" class="min-w-0 flex-1" blur-action="cancel">
            <template #default="{ value }">
              <MChip :tone="value === 'done' ? 'success' : 'primary'">{{ statuses.find((s) => s.value === value)?.label }}</MChip>
            </template>
            <template #editor="{ value, save }">
              <MSelect :model-value="value" :options="statuses" label="Status" @update:model-value="(v) => save(String(v))" />
            </template>
          </MInlineEdit>
        </div>
        <MDivider />
        <div class="flex min-h-14 items-center gap-4">
          <span class="w-20 shrink-0 text-label-large text-on-surface-variant">Estimate</span>
          <MInlineEdit v-model="estimate" label="Estimate" class="min-w-0 flex-1" blur-action="save">
            <template #default="{ value }">{{ formatDuration(value ?? 0) }}</template>
            <template #editor="{ value, update }">
              <MDurationField :model-value="value" label="Estimate" :step="15" @update:model-value="(v) => update(Number(v))" />
            </template>
          </MInlineEdit>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Only from the edit button"
      description="With trigger=&quot;button&quot; a click on the text does nothing, so links in it work and it can be selected freely. Leaving this one cancels instead of saving."
      :code="`<div class=&quot;w-full max-w-md px-2 text-body-large&quot;>
  Write to
  <MInlineEdit v-model=&quot;contact&quot; label=&quot;Contact email&quot; trigger=&quot;button&quot; blur-action=&quot;cancel&quot; inputmode=&quot;email&quot; class=&quot;font-medium&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MInlineEdit } from '@m3ui-vue/m3ui-vue'

const contact = ref('hello@m3ui.dev')`"
    >
      <div class="w-full max-w-md px-2 text-body-large">
        Write to
        <MInlineEdit v-model="contact" label="Contact email" trigger="button" blur-action="cancel" inputmode="email" class="font-medium" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Editing from outside"
      description="v-model:editing starts and ends it from anywhere in your app. blur-action=&quot;keep&quot; leaves it open until Enter or Escape."
      :code="`<div class=&quot;flex w-full max-w-md flex-col gap-4 px-2&quot;>
  <MSwitch v-model=&quot;editingNote&quot; label=&quot;Editing&quot; />
  <div class=&quot;text-title-medium&quot;>
    <MInlineEdit v-model=&quot;note&quot; v-model:editing=&quot;editingNote&quot; label=&quot;Note&quot; blur-action=&quot;keep&quot; edit-icon=&quot;none&quot; />
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MInlineEdit, MSwitch } from '@m3ui-vue/m3ui-vue'

const note = ref('Water the ferns')
const editingNote = ref(false)`"
    >
      <div class="flex w-full max-w-md flex-col gap-4 px-2">
        <MSwitch v-model="editingNote" label="Editing" />
        <div class="text-title-medium">
          <MInlineEdit v-model="note" v-model:editing="editingNote" label="Note" blur-action="keep" edit-icon="none" />
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="componentProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="componentEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="componentSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Keyboard</h3>
    <ul class="list-disc space-y-1 ps-6 text-body-medium text-on-surface-variant">
      <li><code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Enter</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">F2</code> or <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Space</code> on the text: start editing</li>
      <li><code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Enter</code>: save (<code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Ctrl</code> or <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Cmd</code> + <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Enter</code> with <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">multiline</code>)</li>
      <li><code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">Escape</code>: cancel. A dialog around it stays open</li>
    </ul>
    <p class="mt-4 text-body-medium text-on-surface-variant">
      Enter followed by the blur it causes is one save, and a save never happens in the middle of an IME composition (Japanese,
      Chinese, Korean). The message and the buttons float under the text without taking room, so a parent with
      <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">overflow: hidden</code> needs some space below for them.
    </p>
    <p class="mt-4 text-body-medium text-on-surface-variant">
      A template ref exposes <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">edit()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">save()</code>, <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">cancel()</code> and <code class="rounded bg-surface-container-high px-1.5 py-0.5 text-primary">focus()</code>.
    </p>

    <ComponentPager current="MInlineEdit" />
  </div>
</template>
