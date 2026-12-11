<script setup lang="ts">
import { ref } from 'vue'
import { MTagInput } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const tonalSel = ref<string[]>(['vue'])
const tags = ref<string[]>(['Vue', 'TypeScript'])
const tagsDebounce = ref<string[]>(['Vue'])
const tagsDebounceLog = ref('')
function onTagsDebounced(v: string[]) { tagsDebounceLog.value = `@debounced: [${v.join(', ')}]` }
const tagsMax = ref<string[]>(['Vue'])
const tagsRequired = ref<string[]>([])

const tagInputProps: PropDef[] = [
  { name: 'modelValue', type: 'string[]', description: 'Array of tags (v-model)' },
  { name: 'label', type: 'string', description: 'Floating label text' },
  { name: 'placeholder', type: 'string', description: 'Input placeholder' },
  { name: 'variant', type: "'filled' | 'outlined'", default: "'filled'", description: 'Field style' },
  { name: 'tonal', type: 'boolean', default: 'false', description: "The expressive look (Compose's roundedShape + tonalColors(), the Expressive text field samples): 12dp corners; filled on surface-container with no indicator line, outlined with an outline-variant border and its label inside the box" },
  { name: 'labelPosition', type: "'inside' | 'cutout' | 'above'", default: "filled/tonal: 'inside', outlined: 'cutout'", description: "Where the label sits (Compose's TextFieldLabelPosition): inside the box, cut into the outlined border, or above the box, always small, 4dp over it" },
  { name: 'labelAlwaysMinimized', type: 'boolean', default: 'false', description: "Keeps the label small even when the field is empty and unfocused (Compose's isAlwaysMinimized), so the placeholder shows next to it" },
  { name: 'labelAlignment', type: "'start' | 'center' | 'end'", default: "'start'", description: "Horizontal alignment of the label while it's small: floated (inside the box or on the outlined border, where it's centered between the 16dp paddings), always minimized, or above the box (Compose's TextFieldLabelPosition minimizedAlignment / Above(alignment))" },
  { name: 'labelExpandedAlignment', type: "'start' | 'center' | 'end'", default: "'start'", description: "Horizontal alignment of the label while it rests large in the empty, unfocused box (Compose's expandedAlignment)" },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the field' },
  { name: 'error', type: 'boolean | string', description: 'Error state. A string is also the message' },
  { name: 'errorLabel', type: 'string', description: 'Error message shown when error is true' },
  { name: 'rules', type: 'ValidationRule | ValidationRule[]', description: "Validation rules: functions (value, ctx) => true | 'message' (may be async) or a Standard Schema (zod, valibot). See MForm" },
  { name: 'validateOn', type: "'blur' | 'input' | 'submit'", default: "'blur'", description: 'When the rules are checked and shown: on leaving the field (live after that), while typing, or only on submit' },
  { name: 'validateDebounce', type: 'number', description: "Wait this long (ms) after the value stops changing before re-checking: one request for an async rule, not one per key. Defaults to its MForm's" },
  { name: 'name', type: 'string', description: 'The key of this field in its MForm' },
  { name: 'hint', type: 'string', description: 'Helper text below field' },
  { name: 'required', type: 'boolean', default: 'false', description: 'Marks as required — adds a red asterisk; inside an MForm or with rules, also validates it' },
  { name: 'leadingIcon', type: 'string', description: 'Material Symbol icon name (or any content in the #leading slot)' },
  { name: 'leadingIconFilled', type: 'boolean', default: 'false', description: "Fills the leading icon (Material Symbols' FILL axis, as MIcon's filled); Compose's samples use Icons.Filled" },
  { name: 'fieldBg', type: 'string', description: 'Overrides the auto-detected background color used to cut the floating label out of the outlined border' },
  { name: 'maxTags', type: 'number', description: 'Max number of tags allowed' },
  { name: 'duplicates', type: 'boolean', default: 'false', description: 'Allow duplicate tags' },
  { name: 'clearable', type: 'boolean', default: 'false', description: 'Show a clear-all button' },
  { name: 'debounce', type: 'number', default: '0', description: 'Delay (ms) before firing the @debounced event' },
]

const tagInputEvents: EventDef[] = [
  { name: 'blur', payload: '—', description: "Focus left the field (its buttons and popup included): wire vee-validate's handleBlur or Vuelidate's $touch here" },
  { name: 'update:modelValue', payload: 'string[]', description: 'Emitted whenever a tag is added or removed — powers v-model' },
  { name: 'debounced', payload: 'string[]', description: 'Emitted debounce ms after the tag list stops changing (only when debounce > 0)' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MTagInput</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Type and press Enter or comma to add a free-form tag. Backspace on an empty input removes the last tag.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Tag Input"
      description="Type and press Enter or comma to add tags. Backspace removes the last tag."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MTagInput v-model=&quot;tags&quot; label=&quot;Skills&quot; leading-icon=&quot;sell&quot; placeholder=&quot;Add a skill...&quot; />
  <MTagInput v-model=&quot;tags&quot; label=&quot;Skills (outlined)&quot; leading-icon=&quot;sell&quot; variant=&quot;outlined&quot; :clearable=&quot;true&quot; placeholder=&quot;Add a skill...&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MTagInput } from '@m3ui-vue/m3ui-vue'

const tags = ref<string[]>(['Vue', 'TypeScript'])`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MTagInput v-model="tags" label="Skills" leading-icon="sell" placeholder="Add a skill..." />
        <MTagInput v-model="tags" label="Skills (outlined)" leading-icon="sell" variant="outlined" :clearable="true" placeholder="Add a skill..." />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Tonal (Expressive)"
      description="tonal gives the field M3 Expressive's look, as MTextField's (Compose's roundedShape and tonalColors()): 12dp corners, a filled field on surface-container with no indicator line, an outlined one with a soft outline-variant border and its label inside the box."
      :code="`<div class=&quot;grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2&quot;>
  <MTagInput v-model=&quot;tonalSel&quot; label=&quot;Label&quot; tonal />
  <MTagInput v-model=&quot;tonalSel&quot; label=&quot;Label&quot; variant=&quot;outlined&quot; tonal />
</div>`"
      :script="`import { ref } from 'vue'
import { MTagInput } from '@m3ui-vue/m3ui-vue'

const tonalSel = ref<string[]>(['vue'])`"
    >
      <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <MTagInput v-model="tonalSel" label="Label" tonal />
        <MTagInput v-model="tonalSel" label="Label" variant="outlined" tonal />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Max tags & Required"
      description="maxTags caps how many tags can be added; required adds an asterisk to the label."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MTagInput v-model=&quot;tagsMax&quot; label=&quot;Up to 3 tags&quot; :max-tags=&quot;3&quot; leading-icon=&quot;sell&quot; hint=&quot;Tag input stops accepting new tags at 3&quot; />
  <MTagInput v-model=&quot;tagsRequired&quot; label=&quot;Required&quot; :required=&quot;true&quot; variant=&quot;outlined&quot; leading-icon=&quot;sell&quot; />
</div>`"
      :script="`import { ref } from 'vue'
import { MTagInput } from '@m3ui-vue/m3ui-vue'

const tagsMax = ref<string[]>(['Vue'])
const tagsRequired = ref<string[]>([])`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MTagInput v-model="tagsMax" label="Up to 3 tags" :max-tags="3" leading-icon="sell" hint="Tag input stops accepting new tags at 3" />
        <MTagInput v-model="tagsRequired" label="Required" :required="true" variant="outlined" leading-icon="sell" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Debounce"
      description="Debounce tag changes. Tags appear instantly but @debounced fires after the user stops adding/removing."
      :code="`<div class=&quot;grid w-full gap-4 sm:grid-cols-2&quot;>
  <MTagInput v-model=&quot;tags&quot; label=&quot;Skills (500ms)&quot; leading-icon=&quot;sell&quot; placeholder=&quot;Add a skill...&quot; :debounce=&quot;500&quot; @debounced=&quot;onTagsDebounced&quot; />
  <div class=&quot;flex items-center&quot;>
    <p class=&quot;text-body-medium text-on-surface-variant&quot;>{{ tagsDebounceLog || 'Add/remove tags — @debounced fires after 500ms' }}</p>
  </div>
</div>`"
      :script="`import { ref } from 'vue'
import { MTagInput } from '@m3ui-vue/m3ui-vue'

const tags = ref<string[]>(['Vue'])
const tagsDebounceLog = ref('')
function onTagsDebounced(v: string[]) { tagsDebounceLog.value = \`@debounced: [\${v.join(', ')}]\` }`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MTagInput v-model="tagsDebounce" label="Skills (500ms)" leading-icon="sell" placeholder="Add a skill..." :debounce="500" @debounced="onTagsDebounced" />
        <div class="flex items-center">
          <p class="text-body-medium text-on-surface-variant">{{ tagsDebounceLog || 'Add/remove tags — @debounced fires after 500ms' }}</p>
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="tagInputProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="tagInputEvents" />

    <ComponentPager current="MTagInput" />
  </div>
</template>
