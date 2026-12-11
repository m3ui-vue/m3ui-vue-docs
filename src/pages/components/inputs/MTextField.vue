<script setup lang="ts">
import { ref } from 'vue'
import { MCheckbox, MIconButton, MSegmentedButton, MTextField, MTextFieldGroup } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import LongContentFields from '@/components/demos/LongContentFields.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'

const textFilled = ref('')
const textOutlined = ref('')
const textPassword = ref('')
const pwReveal = ref('')
const pwLastTyped = ref('')
const pwOutlined = ref('')
const pwShown = ref(false)
const textMultiline = ref('')
const textGrow = ref('')
const textGrowOutlined = ref('')
const textError = ref('bad value')
const textClearable = ref('Hello world')
const textDebounce = ref('')
const debounceLog = ref('')
function onDebounced(v: string) {
  debounceLog.value = `@debounced at ${new Date().toLocaleTimeString()}: "${v}"`
}
const textRequired = ref('')
const textTrailing = ref('Hello')
const textCode = ref('')
const tonalFilled = ref('')
const lpEmail = ref('')
const lpSite = ref('')
const lpMin = ref(false)
const laName = ref('')
const laAlign = ref<'start' | 'center' | 'end'>('center')
const firstName = ref('')
const lastName = ref('')
const firstErr = ref(false)
const affixSite = ref('')
const affixPrice = ref('')
const affixMin = ref(false)
const tonalOutlined = ref('')
const tonalIcons = ref('Ada')
const tonalError = ref('way too long a name')

const textFieldExposed: PropDef[] = [
  { name: 'focus(options?) / blur()', type: 'function', description: 'Focus the field, or take focus away' },
  { name: 'validate() / resetValidation()', type: 'function', description: 'Check its rules and show the result (resolves to whether they pass) / hide its error' },
  { name: 'select() / setSelectionRange(start, end)', type: 'function', description: 'Select all its text, or part of it (a file name without its extension)' },
  { name: 'inputEl', type: 'HTMLInputElement | HTMLTextAreaElement', description: 'The element itself. MNumberField, MMaskField and MTagInput expose the same (MNumberField without setSelectionRange)' },
]
const textFieldProps: PropDef[] = [
  { name: 'modelValue', type: 'string | number', description: 'Bound value (v-model)' },
  { name: 'label', type: 'string', description: 'Field label' },
  { name: 'placeholder', type: 'string', description: 'Shown while the field is focused and empty (the label sits above it then, as in M3)' },
  { name: 'type', type: 'string', default: "'text'", description: 'HTML input type' },
  { name: 'variant', type: "'filled' | 'outlined'", default: "'filled'", description: 'Visual style' },
  { name: 'tonal', type: 'boolean', default: 'false', description: "The expressive look (Compose's roundedShape + tonalColors(), as in its Expressive text field samples): 12dp corners all round; filled on surface-container with no indicator line (error-container in error); outlined with an outline-variant border (2dp focused) and its label inside the box. The label stays on-surface-variant when focused" },
  { name: 'labelPosition', type: "'inside' | 'cutout' | 'above'", default: "filled/tonal: 'inside', outlined: 'cutout'", description: "Where the label sits (Compose's TextFieldLabelPosition): inside the box, cut into the outlined border, or above the box, always small, 4dp over it" },
  { name: 'labelAlwaysMinimized', type: 'boolean', default: 'false', description: "Keeps the label small even when the field is empty and unfocused (Compose's isAlwaysMinimized), so the placeholder shows next to it" },
  { name: 'labelAlignment', type: "'start' | 'center' | 'end'", default: "'start'", description: "Horizontal alignment of the label while it's small: floated (inside the box or on the outlined border, where it's centered between the 16dp paddings), always minimized, or above the box (Compose's TextFieldLabelPosition minimizedAlignment / Above(alignment))" },
  { name: 'labelExpandedAlignment', type: "'start' | 'center' | 'end'", default: "'start'", description: "Horizontal alignment of the label while it rests large in the empty, unfocused box (Compose's expandedAlignment)" },
  { name: 'prefix', type: 'string', default: '—', description: "Text before the value, e.g. www. or $ (Compose's prefix). Shown while the field is focused or has a value (always with the label above or always minimized), fading in. Single-line fields only" },
  { name: 'suffix', type: 'string', default: '—', description: "Text after the value, e.g. .com or kg (Compose's suffix); shown like prefix. Single-line fields only" },
  { name: 'error', type: 'boolean | string', description: 'Puts the field in error state (red border and label). A string is also the message' },
  { name: 'errorLabel', type: 'string', description: 'Error message shown below the field (only visible when error is true)' },
  { name: 'hint', type: 'string', description: 'Hint text shown below the field' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the field' },
  { name: 'required', type: 'boolean', default: 'false', description: 'Marks as required — adds a red asterisk after the label; inside an MForm or with rules, also validates it' },
  { name: 'rules', type: 'ValidationRule | ValidationRule[]', description: "Validation rules: functions (value, ctx) => true | 'message' (may be async) or a Standard Schema (zod, valibot). See MForm" },
  { name: 'validateOn', type: "'blur' | 'input' | 'submit'", default: "'blur'", description: 'When the rules are checked and shown: on leaving the field (live after that), while typing, or only on submit' },
  { name: 'validateDebounce', type: 'number', description: "Wait this long (ms) after the value stops changing before re-checking: one request for an async rule, not one per key. Defaults to its MForm's" },
  { name: 'name', type: 'string', description: 'Native name; also the key of this field in its MForm' },
  { name: 'multiline', type: 'boolean', default: 'false', description: 'Renders a textarea instead of an input' },
  { name: 'rows', type: 'number', default: '3', description: 'Textarea rows (when multiline); with autoGrow, the fewest it shrinks to' },
  { name: 'autoGrow', type: 'boolean', default: 'false', description: 'Multiline only: grows with the text from rows up to maxRows, instead of a fixed height with a drag handle' },
  { name: 'maxRows', type: 'number', description: 'With autoGrow, the most rows it grows to before scrolling. Unset grows without limit' },
  { name: 'autocomplete', type: 'string', description: 'Passed through to the native autocomplete attribute' },
  { name: 'leadingIcon', type: 'string', description: 'Material Symbol shown before the input (or any content in the #leading slot)' },
  { name: 'leadingIconFilled', type: 'boolean', default: 'false', description: "Fills the leading icon (Material Symbols' FILL axis, as MIcon's filled); Compose's samples use Icons.Filled" },
  { name: 'clearable', type: 'boolean', default: 'false', description: 'Show a clear button when the field has a value' },
  { name: 'fieldBg', type: 'string', description: 'Overrides the auto-detected background color used to cut the floating label out of the outlined border' },
  { name: 'debounce', type: 'number', default: '0', description: 'Delay (ms) before firing the @debounced event. v-model always updates immediately' },
  { name: 'density', type: "'default' | 'comfortable' | 'compact'", default: "'default'", description: "Height of a single-line field: 56px (M3's only size), 48px or 40px, for dense forms, toolbars and tables. Multiline fields ignore it" },
  { name: 'revealable', type: 'boolean', default: 'false', description: "With type=\"password\": a trailing eye button that shows and hides the password, with a Show password / Hide password tooltip (Compose's SecureTextField sample). Takes the clear button's place" },
  { name: 'passwordVisible', type: 'boolean', default: '—', description: 'With type="password": the password shown as plain text (v-model:password-visible; TextObfuscationMode.Visible). Unset, the toggle keeps its own state' },
  { name: 'obfuscation', type: "'hidden' | 'reveal-last-typed'", default: "'hidden'", description: "With type=\"password\", how hidden text looks (Compose's TextObfuscationMode): the browser's own password input, or each typed character shown for 1.5s before it turns into a dot. reveal-last-typed is an approximation: the field becomes a text input showing bullets, so a browser's password manager may not offer to save or fill it. Single-line only" },
]

const textFieldEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'string', description: 'Emitted on every keystroke — powers v-model' },
  { name: 'debounced', payload: 'string', description: 'Emitted debounce ms after the user stops typing (only when debounce > 0)' },
  { name: 'blur / focus', payload: 'FocusEvent', description: "The field lost / gained focus (wire vee-validate's handleBlur or Vuelidate's $touch to blur)" },
  { name: 'update:passwordVisible', payload: 'boolean', description: 'The reveal toggle showed or hid the password (v-model:password-visible)' },
]

const textFieldSlots: SlotDef[] = [
  { name: 'leading', description: "Any content in the leading icon's place, instead of leading-icon (Compose's leadingIcon takes any composable): an avatar, an icon button, a currency picker. It sits in a box at least 48dp wide centered where the icon is; wider content is measured and the label and text move past it, as in Compose. Every field has it" },
  { name: 'trailing', description: "Custom trailing content (e.g. an icon button) — replaces the built-in clear button (and a password field's reveal toggle) when present" },
]
const densityValue = ref('Ada Lovelace')
const leadingTo = ref('')
const leadingQuery = ref('')
</script>

<template>
  <div>
    <h1 class="mb-2 text-headline-large font-medium">MTextField</h1>
    <p class="mb-8 text-body-large text-on-surface-variant">
      The standard single- or multi-line text input, filled or outlined, with floating label.
    </p>

    <ComponentDemo
      title="Variants"
      description="Filled and outlined styles."
      :code="`<template>
  <MTextField v-model=&quot;value&quot; label=&quot;Filled&quot; />
  <MTextField v-model=&quot;value&quot; label=&quot;Outlined&quot; variant=&quot;outlined&quot; />
</template>`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MTextField v-model="textFilled" label="Filled" />
        <MTextField v-model="textOutlined" label="Outlined" variant="outlined" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Leading content"
      description="The #leading slot puts anything in the leading icon's place: an avatar, an icon button that opens a menu. Up to 48dp wide it takes the icon's place; wider content is measured and the text and label move past it; every field (selects, autocompletes, number, mask, tags) has it."
      :code="`<MTextField v-model=&quot;to&quot; label=&quot;To&quot;>
  <template #leading>
    <img src=&quot;/ana.jpg&quot; alt=&quot;&quot; class=&quot;size-8 rounded-full&quot; />
  </template>
</MTextField>
<MTextField v-model=&quot;query&quot; label=&quot;Search&quot; variant=&quot;outlined&quot;>
  <template #leading>
    <MIconButton icon=&quot;menu&quot; label=&quot;Menu&quot; />
  </template>
</MTextField>`"
    >
      <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <MTextField v-model="leadingTo" label="To">
          <template #leading>
            <span class="flex size-8 items-center justify-center rounded-full bg-tertiary-container text-label-large text-on-tertiary-container">A</span>
          </template>
        </MTextField>
        <MTextField v-model="leadingQuery" label="Search" variant="outlined">
          <template #leading>
            <MIconButton icon="menu" label="Menu" />
          </template>
        </MTextField>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Tonal (Expressive)"
      description="tonal gives filled and outlined fields M3 Expressive's look (Compose's roundedShape and tonalColors(), the Expressive samples of Google's M3 catalog): rounded 12dp corners, a filled field on surface-container with no indicator line, an outlined one with a soft outline-variant border and its label inside the box. Focus doesn't turn them primary: only the caret, and the outlined border's width."
      :code="`<MTextField v-model=&quot;name&quot; label=&quot;Label&quot; tonal />
<MTextField v-model=&quot;name&quot; label=&quot;Label&quot; variant=&quot;outlined&quot; tonal />
<MTextField v-model=&quot;name&quot; label=&quot;Label&quot; leading-icon=&quot;favorite&quot; leading-icon-filled clearable tonal />
<MTextField v-model=&quot;user&quot; label=&quot;Username&quot; error=&quot;Text input too long&quot; tonal />`"
    >
      <div class="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        <MTextField v-model="tonalFilled" label="Label" tonal />
        <MTextField v-model="tonalOutlined" label="Label" variant="outlined" tonal />
        <MTextField v-model="tonalIcons" label="Label" leading-icon="favorite" leading-icon-filled clearable tonal />
        <MTextField v-model="tonalIcons" label="Label" leading-icon="favorite" leading-icon-filled clearable variant="outlined" tonal />
        <MTextField v-model="tonalError" label="Username" error="Text input too long" tonal />
        <MTextField v-model="tonalError" label="Username" error="Text input too long" variant="outlined" tonal />
        <MTextField model-value="Disabled" label="Label" disabled tonal />
        <MTextField model-value="Disabled" label="Label" disabled variant="outlined" tonal />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Label Position"
      description="label-position and label-always-minimized are Compose's TextFieldLabelPosition (the Expressive samples' checkbox &quot;Show placeholder even when unfocused&quot;): the label inside the box, cut into the outlined border, or above the box; always minimized, the placeholder shows next to it while the field is empty."
      :code="`<MTextField v-model=&quot;email&quot; label=&quot;Email&quot; placeholder=&quot;example@gmail.com&quot; tonal label-always-minimized />
<MTextField v-model=&quot;email&quot; label=&quot;Email&quot; placeholder=&quot;example@gmail.com&quot; variant=&quot;outlined&quot; label-position=&quot;above&quot; />`"
    >
      <div class="flex w-full max-w-2xl flex-col gap-4">
        <MCheckbox v-model="lpMin" label="Show placeholder even when unfocused" />
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <MTextField v-model="lpEmail" label="Email" placeholder="example@gmail.com" tonal :label-always-minimized="lpMin" />
          <MTextField v-model="lpEmail" label="Email" placeholder="example@gmail.com" variant="outlined" tonal :label-always-minimized="lpMin" />
          <MTextField v-model="lpSite" label="Website" placeholder="google.com" :label-always-minimized="lpMin" />
          <MTextField v-model="lpSite" label="Website" placeholder="google.com" variant="outlined" :label-always-minimized="lpMin" />
          <MTextField v-model="lpEmail" label="Email" placeholder="example@gmail.com" label-position="above" />
          <MTextField v-model="lpEmail" label="Email" placeholder="example@gmail.com" variant="outlined" label-position="above" />
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Label Alignment"
      description="label-alignment and label-expanded-alignment are Compose's TextFieldLabelPosition minimizedAlignment and expandedAlignment (Above(alignment) for a label above the box): where the label sits while it's small, and while it rests large in the empty field. The label slides from one place to the other as it floats, as Compose's does (the tonal field and the outlined one with an icon below: empty them, then focus them). On the outlined border the small label is aligned between the 16dp paddings, a leading icon or not, its cutout following it."
      :code="`<MTextField v-model=&quot;name&quot; label=&quot;Name&quot; label-alignment=&quot;center&quot; label-expanded-alignment=&quot;center&quot; />
<MTextField v-model=&quot;name&quot; label=&quot;Name&quot; variant=&quot;outlined&quot; label-alignment=&quot;center&quot; />
<MTextField v-model=&quot;name&quot; label=&quot;Name&quot; label-position=&quot;above&quot; label-alignment=&quot;center&quot; />`"
    >
      <div class="flex w-full max-w-2xl flex-col gap-4">
        <MSegmentedButton
          v-model="laAlign"
          :options="[{ label: 'Start', value: 'start' }, { label: 'Center', value: 'center' }, { label: 'End', value: 'end' }]"
        />
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <MTextField v-model="laName" label="Name" :label-alignment="laAlign" :label-expanded-alignment="laAlign" />
          <MTextField v-model="laName" label="Name" variant="outlined" :label-alignment="laAlign" :label-expanded-alignment="laAlign" />
          <MTextField v-model="laName" label="Name" tonal :label-alignment="laAlign" />
          <MTextField v-model="laName" label="Name" variant="outlined" leading-icon="person" :label-alignment="laAlign" />
          <MTextField v-model="laName" label="Name" label-position="above" :label-alignment="laAlign" />
          <MTextField v-model="laName" label="Name" placeholder="Ada Lovelace" variant="outlined" label-always-minimized :label-alignment="laAlign" />
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Prefix & Suffix"
      description="prefix and suffix are Compose's: text around the value that shows while the field is focused or has a value, fading in on FastEffects (always shown with label-always-minimized, as in the Expressive samples). The placeholder fades in too."
      :code="`<MTextField v-model=&quot;site&quot; label=&quot;Label&quot; prefix=&quot;www.&quot; suffix=&quot;.com&quot; placeholder=&quot;google&quot; tonal />
<MTextField v-model=&quot;price&quot; label=&quot;Price&quot; prefix=&quot;$&quot; suffix=&quot;USD&quot; variant=&quot;outlined&quot; />`"
    >
      <div class="flex w-full max-w-2xl flex-col gap-4">
        <MCheckbox v-model="affixMin" label="Show placeholder even when unfocused" />
        <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <MTextField v-model="affixSite" label="Label" prefix="www." suffix=".com" placeholder="google" tonal :label-always-minimized="affixMin" />
          <MTextField v-model="affixSite" label="Label" prefix="www." suffix=".com" placeholder="google" variant="outlined" tonal :label-always-minimized="affixMin" />
          <MTextField v-model="affixPrice" label="Price" prefix="$" suffix="USD" :label-always-minimized="affixMin" />
          <MTextField v-model="affixPrice" label="Price" prefix="$" suffix="USD" leading-icon="sell" clearable variant="outlined" :label-always-minimized="affixMin" />
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Connected Fields"
      description="MTextFieldGroup stacks fields into one block, as Compose's ExpressiveConnectedTextFieldsSample draws them: 2dp apart, 12dp outer corners, 4dp where two fields meet. A field showing a message below it (an error) breaks the block there. Not an M3 component of its own (in Compose each field's shape is set by hand); meant for tonal fields."
      :code="`<MTextFieldGroup>
  <MTextField v-model=&quot;first&quot; label=&quot;First name&quot; tonal />
  <MTextField v-model=&quot;last&quot; label=&quot;Last name&quot; tonal />
</MTextFieldGroup>`"
    >
      <div class="flex w-full max-w-sm flex-col gap-4">
        <MTextFieldGroup>
          <MTextField v-model="firstName" :label="firstErr ? 'First name*' : 'First name'" :error="firstErr ? 'Text is invalid' : undefined" tonal />
          <MTextField v-model="lastName" label="Last name" tonal />
        </MTextFieldGroup>
        <MCheckbox v-model="firstErr" label="Show first name error" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Density"
      description="M3 has a single 56px text field; comfortable (48px) and compact (40px) are for dense forms, toolbars and table filters."
      :code="`<template>
  <MTextField v-model=&quot;value&quot; label=&quot;Default&quot; />
  <MTextField v-model=&quot;value&quot; label=&quot;Comfortable&quot; density=&quot;comfortable&quot; />
  <MTextField v-model=&quot;value&quot; label=&quot;Compact&quot; density=&quot;compact&quot; leading-icon=&quot;search&quot; clearable />
</template>`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-3">
        <MTextField v-model="densityValue" label="Default" />
        <MTextField v-model="densityValue" label="Comfortable" density="comfortable" />
        <MTextField v-model="densityValue" label="Compact" density="compact" leading-icon="search" clearable />
        <MTextField v-model="densityValue" label="Default" variant="outlined" />
        <MTextField v-model="densityValue" label="Comfortable" variant="outlined" density="comfortable" />
        <MTextField v-model="densityValue" label="Compact" variant="outlined" density="compact" leading-icon="search" clearable />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Icons & Types"
      description="Leading icons and different input types."
      :code="`<template>
  <MTextField v-model=&quot;val&quot; label=&quot;Email&quot; type=&quot;email&quot; leading-icon=&quot;mail&quot; />
  <MTextField v-model=&quot;val&quot; label=&quot;Password&quot; type=&quot;password&quot; leading-icon=&quot;lock&quot; />
</template>`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MTextField v-model="textFilled" label="Email" type="email" leading-icon="mail" hint="We'll never share your email" />
        <MTextField v-model="textPassword" label="Password" type="password" leading-icon="lock" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Password"
      description="Compose's SecureTextField: revealable adds the eye toggle from its sample (Show password / Hide password, with a tooltip), bound with v-model:password-visible if you need its state. obfuscation=&quot;reveal-last-typed&quot; shows each character typed for 1.5s, as Android does (TextObfuscationMode.RevealLastTyped); on the web it's an approximation (a text input showing bullets), so password managers may not fill it."
      :code="`<template>
  <MTextField v-model=&quot;password&quot; label=&quot;Password&quot; type=&quot;password&quot; revealable />
  <MTextField v-model=&quot;pin&quot; label=&quot;Reveal last typed&quot; type=&quot;password&quot; obfuscation=&quot;reveal-last-typed&quot; revealable />
  <MTextField v-model=&quot;password&quot; v-model:password-visible=&quot;shown&quot; label=&quot;Outlined&quot; type=&quot;password&quot; variant=&quot;outlined&quot; revealable />
</template>`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-3">
        <MTextField v-model="pwReveal" label="Password" type="password" autocomplete="new-password" revealable />
        <MTextField v-model="pwLastTyped" label="Reveal last typed" type="password" obfuscation="reveal-last-typed" revealable />
        <MTextField v-model="pwOutlined" v-model:password-visible="pwShown" label="Outlined" type="password" variant="outlined" autocomplete="new-password" revealable :hint="pwShown ? 'Shown' : 'Hidden'" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="States"
      description="Error, disabled, required, and multiline."
      :code="`<template>
  <MTextField v-model=&quot;val&quot; label=&quot;Username&quot; :error=&quot;true&quot; error-label=&quot;Already taken&quot; />
  <MTextField v-model=&quot;val&quot; label=&quot;Disabled&quot; :disabled=&quot;true&quot; />
  <MTextField v-model=&quot;val&quot; label=&quot;Full name&quot; :required=&quot;true&quot; />
  <MTextField v-model=&quot;val&quot; label=&quot;Bio&quot; :multiline=&quot;true&quot; :rows=&quot;3&quot; />
</template>`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MTextField v-model="textError" label="Username" :error="true" error-label="Already taken" />
        <MTextField model-value="Can't edit this" label="Disabled" :disabled="true" />
        <MTextField v-model="textRequired" label="Full name" :required="true" />
      </div>
      <div class="mt-4 grid w-full gap-4 sm:grid-cols-2">
        <MTextField v-model="textMultiline" label="Bio" :multiline="true" :rows="3" leading-icon="edit_note" />
        <MTextField v-model="textMultiline" label="Bio" :multiline="true" :rows="3" leading-icon="edit_note" variant="outlined" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Auto-growing"
      description="With autoGrow a multiline field starts at rows and grows with the text up to maxRows, then scrolls, with no drag handle. For your own bare textarea (a chat composer), the useAutoGrow composable does the same."
      :code="`<MTextField v-model=&quot;text&quot; label=&quot;Message&quot; multiline auto-grow :rows=&quot;1&quot; :max-rows=&quot;6&quot; />
<MTextField v-model=&quot;text&quot; label=&quot;Description&quot; multiline auto-grow :rows=&quot;2&quot; variant=&quot;outlined&quot; />`"
    >
      <div class="flex w-full max-w-md flex-col gap-4">
        <MTextField v-model="textGrow" label="Message" multiline auto-grow :rows="1" :max-rows="6" hint="1 to 6 rows, then it scrolls" />
        <MTextField v-model="textGrowOutlined" label="Description" multiline auto-grow :rows="2" variant="outlined" hint="From 2 rows, no limit" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Clearable"
      description="Add a clear button that appears when the field has a value."
      :code="`<MTextField v-model=&quot;text&quot; label=&quot;Search&quot; leading-icon=&quot;search&quot; :clearable=&quot;true&quot; />`"
      :script="`import { MTextField } from '@m3ui-vue/m3ui-vue'

const text = ref('Hello world')`"
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MTextField v-model="textClearable" label="Search" leading-icon="search" :clearable="true" />
        <MTextField v-model="textClearable" label="Outlined" leading-icon="search" :clearable="true" variant="outlined" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Trailing Slot"
      description="The trailing slot replaces the built-in clear button with any custom content — e.g. a character counter or an action icon."
      :code="`<MTextField v-model=&quot;text&quot; label=&quot;Tweet&quot; :multiline=&quot;true&quot;>
  <template #trailing>
    <span class=&quot;text-label-small text-on-surface-variant&quot;>{{ text.length }}/280</span>
  </template>
</MTextField>`"
    >
      <div class="w-full sm:w-80">
        <MTextField v-model="textTrailing" label="Tweet" variant="outlined">
          <template #trailing>
            <span class="pe-1 text-label-small text-on-surface-variant">{{ textTrailing.length }}/280</span>
          </template>
        </MTextField>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Debounce"
      description="v-model updates immediately, but the @debounced event only fires after the user stops typing. Useful for search inputs that trigger API calls."
      :code='`<MTextField
  v-model=&quot;search&quot;
  label=&quot;Search API&quot;
  leading-icon=&quot;search&quot;
  :debounce=&quot;500&quot;
  @debounced=&quot;fetchResults&quot;
/>`'
      :script='`import { MTextField } from &apos;@m3ui-vue/m3ui-vue&apos;

const search = ref(&apos;&apos;)

function fetchResults(value: string) {
  // Only fires after 500ms of inactivity
  api.search(value)
}`'
    >
      <div class="grid w-full gap-4 sm:grid-cols-2">
        <MTextField
          v-model="textDebounce"
          label="Search (500ms debounce)"
          leading-icon="search"
          :debounce="500"
          @debounced="onDebounced"
        />
        <div class="flex items-center">
          <p class="text-body-medium text-on-surface-variant">
            {{ debounceLog || 'Type something — @debounced fires after 500ms of inactivity' }}
          </p>
        </div>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Native attributes"
      description="Attributes that aren't props (inputmode, enterkeyhint, maxlength, pattern, readonly, aria-*, an id, native listeners like @keydown) go on the input itself; class, style and data-* stay on the field's box. Same in every text-like field, the selects (on their trigger) and the checkbox, radio and switch. On a phone this one opens the numeric keypad with a Next key."
      :code='`<MTextField
  v-model=&quot;code&quot;
  label=&quot;Verification code&quot;
  placeholder=&quot;6 digits&quot;
  inputmode=&quot;numeric&quot;
  enterkeyhint=&quot;next&quot;
  maxlength=&quot;6&quot;
  autocomplete=&quot;one-time-code&quot;
  class=&quot;max-w-xs&quot;
/>`'
    >
      <MTextField
        v-model="textCode"
        label="Verification code"
        placeholder="6 digits"
        inputmode="numeric"
        enterkeyhint="next"
        maxlength="6"
        autocomplete="one-time-code"
        class="w-full max-w-xs"
      />
    </ComponentDemo>

    <ComponentDemo
      title="Long content in a narrow field"
      description="Every field at once, 200px or 360px wide, with a long value, label and placeholder. Values in a fixed-height field stay on one line and end in an ellipsis (hover shows the whole value); native inputs scroll; chips and multiline grow downward. Nothing runs over the label, the border or the icons, in either variant, disabled or in error."
      :code='`<div style=&quot;width: 200px&quot;>
  <MSelect v-model=&quot;status&quot; label=&quot;Estado de cumplimiento&quot; :options=&quot;options&quot; clearable />
  <MTextField v-model=&quot;text&quot; label=&quot;Descripción&quot; leading-icon=&quot;description&quot; clearable />
  <MMultiSelect v-model=&quot;statuses&quot; label=&quot;Estados&quot; :options=&quot;options&quot; clearable />
  <MDateRangePicker v-model=&quot;range&quot; label=&quot;Período&quot; />
  <!-- …and every other field -->
</div>`'
    >
      <LongContentFields />
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="textFieldProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="textFieldEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="textFieldSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Exposed</h3>
    <PropsTable :props="textFieldExposed" />

    <ComponentPager current="MTextField" />
  </div>
</template>
