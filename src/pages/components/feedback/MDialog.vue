<script setup lang="ts">
import { ref } from 'vue'
import { MDialog, MButton, MIconButton, MDatePickerModal, MIcon, MTextField, MSelect, MSwitch, useToast } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const toast = useToast()

const dialogOpen = ref(false)
const focusDialog = ref(false)
const focusName = ref('')
const focusEmail = ref('')
const iconDialogOpen = ref(false)
const fullscreenDialog = ref(false)
const fullscreenFormDialog = ref(false)
const shortDialog = ref(false)
const bareDialog = ref(false)
const coloredDialog = ref(false)
const eventEditor = ref(false)
const eventTitle = ref('Team offsite')
const eventAllDay = ref(true)
const bookingOpen = ref(false)
const bookingDate = ref<string | null>(null)
const bookingPicker = ref(false)
const bookingConfirm = ref(false)
const bookingDateLabel = () =>
  bookingDate.value
    ? new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'long' }).format(new Date(bookingDate.value + 'T00:00:00'))
    : 'Pick a date'
const tallDialog = ref(false)
const tallDividers = ref<'auto' | 'always' | 'never'>('auto')
const roleColorsDialog = ref(false)

// One dialog, opened with different sizes: Tailwind classes or CSS values.
const sizes = [
  { label: "max-w-sm", maxWidth: 'max-w-sm', maxHeight: 'max-h-[90vh]' },
  { label: "'720px'", maxWidth: '720px', maxHeight: 'max-h-[90vh]' },
  { label: "'min(90vw, 40rem)' + '50vh'", maxWidth: 'min(90vw, 40rem)', maxHeight: '50vh' },
  { label: "max-w-lg + '300px'", maxWidth: 'max-w-lg', maxHeight: '300px' },
]
const sized = ref<(typeof sizes)[number] | null>(null)
const sizedOpen = ref(false)
function openSized(s: (typeof sizes)[number]) {
  sized.value = s
  sizedOpen.value = true
}

const formName = ref('')
const formEmail = ref('')
const formRole = ref('developer')
const formNotifications = ref(true)

const dialogProps: PropDef[] = [
  { name: 'modelValue', type: 'boolean', description: 'Open/closed state (v-model)' },
  { name: 'title', type: 'string', description: 'Dialog title (overridable via the #title slot)' },
  { name: 'maxWidth', type: 'string', default: "'max-w-[560px]'", description: "A Tailwind max-width class (max-w-sm) or a CSS value (420px, min(90vw, 40rem)). Default is M3's AlertDialogDefaults.DialogMaxWidth = 560dp; min-width is fixed at 280px (DialogMinWidth)" },
  { name: 'maxHeight', type: 'string', default: "'max-h-[90vh]'", description: "A Tailwind max-height class (max-h-[60vh]) or a CSS value (480px, calc(100dvh - 4rem)). M3's AlertDialogDefaults has no max-height token at all (only DialogMaxWidth) — this is a library-chosen viewport-relative cap, not a spec value. When content overflows it, the body scrolls and the dividers (see dividers) show by themselves." },
  { name: 'dividers', type: "'auto' | 'always' | 'never'", default: "'auto'", description: "M3's optional dividers around scrolling content. auto: one under the headline once the content has scrolled away from the top, one above the actions while there's more below (as Material Web's md-dialog; Compose's AlertDialog draws none). A full-screen dialog's header takes the on-scroll container color (surface-container) instead. always: both dividers shown (full-screen: a divider under the header, the spec's \"with divider\" variant). never: none, and a flat full-screen header" },
  { name: 'containerColor', type: 'string', description: "Container color, as AlertDialog's containerColor (default surface-container-high; surface for full-screen): an M3 role (surface-container-highest) or any CSS color" },
  { name: 'iconContentColor', type: 'string', description: "Color of the #icon slot, as AlertDialog's iconContentColor (default secondary): a role or any CSS color" },
  { name: 'titleContentColor', type: 'string', description: "Title color, as AlertDialog's titleContentColor (default on-surface): a role or any CSS color. Also colors a full-screen dialog's close icon" },
  { name: 'textContentColor', type: 'string', description: "Body text color, as AlertDialog's textContentColor (default on-surface-variant): a role or any CSS color" },
  { name: 'persistent', type: 'boolean', default: 'false', description: 'Prevent closing by clicking the scrim, pressing Escape, or the X button' },
  { name: 'dismissOnScrim', type: 'boolean', default: 'true', description: "Clicking the scrim closes the dialog (Compose's DialogProperties.dismissOnClickOutside). Turn it off alone to keep a half-filled form from closing on a stray click, while Escape and the X still close it" },
  { name: 'dismissOnEscape', type: 'boolean', default: 'true', description: "Escape (or the back gesture) closes the dialog (DialogProperties.dismissOnBackPress). Off, the dialog still takes the key and stays" },
  { name: 'fullscreen', type: 'boolean', default: 'false', description: 'Full-screen variant — slides up from the bottom, covers the entire viewport' },
  { name: 'closeLabel', type: 'string', description: 'Aria label for the close (X) button — falls back to the locale string when omitted' },
  { name: 'closable', type: 'boolean', default: 'true', description: 'Show the header close (X) button — a library addition, not part of the M3 AlertDialog spec, so it can be turned off' },
  { name: 'bare', type: 'boolean', default: 'false', description: 'Just the box (surface, shape, elevation), scrim, Escape, scroll lock and animation, with the default slot filling it: no title row, padding, close button or actions. title then only names it for assistive technology. With fullscreen, the slot fills the screen and draws its own top bar. The date and time picker dialogs are built on it' },
]

const dialogEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'boolean', description: 'Emitted when the dialog should open/close — powers v-model' },
]

const dialogSlots: SlotDef[] = [
  { name: '#default', description: 'Dialog body content — scrolls independently when taller than maxHeight. With bare, the whole dialog' },
  { name: '#icon', description: "M3 AlertDialog's optional icon (Secondary color, 24dp expected). Its presence also centers the title, per spec." },
  { name: '#title', description: 'Overrides the title prop with custom markup' },
  { name: '#actions', description: 'Row of action buttons — wraps to a new line instead of overflowing when labels are long' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MDialog</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The generic M3 modal shell — Escape, scroll lock, focus and Teleport are handled internally. Supports a
        centered card, a full-screen variant, and an optional icon that centers the title per spec.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Basic Dialog"
      description="Modal dialog with title, content, and actions."
      :code="`<MButton @click=&quot;open = true&quot;>Open Dialog</MButton>
<MDialog v-model=&quot;open&quot; title=&quot;Example Dialog&quot;>
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>
    This is a basic dialog. Click outside or press the buttons below to close it.
  </p>
  <template #actions>
    <MButton variant=&quot;text&quot; @click=&quot;open = false&quot;>Cancel</MButton>
    <MButton @click=&quot;open = false&quot;>OK</MButton>
  </template>
</MDialog>`"
      :script="`import { ref } from 'vue'
import { MDialog, MButton } from '@m3ui-vue/m3ui-vue'

const open = ref(false)`"
    >
      <MButton @click="dialogOpen = true">Open Dialog</MButton>
      <MDialog v-model="dialogOpen" title="Example Dialog">
        <p class="text-body-medium text-on-surface-variant">
          This is a basic dialog. Click outside or press the buttons below to close it.
        </p>
        <template #actions>
          <MButton variant="text" @click="dialogOpen = false">Cancel</MButton>
          <MButton @click="dialogOpen = false">OK</MButton>
        </template>
      </MDialog>
    </ComponentDemo>

    <ComponentDemo
      title="Keyboard focus"
      description="Focus moves into the dialog when it opens: to an element with autofocus (or data-autofocus), else the first control that isn't the close button. Tab and Shift+Tab stay inside, and closing (Escape, a button, the scrim) puts focus back on the button that opened it. Try it with the keyboard: Tab to the button, Enter, type, Tab around, Escape. Sheets, the modal drawer and rail, MCommandPalette and MSpotlightSearch do the same."
      :code="`<MButton @click=&quot;open = true&quot;>Invite someone</MButton>
<MDialog v-model=&quot;open&quot; title=&quot;Invite someone&quot;>
  <div class=&quot;flex flex-col gap-4 pt-2&quot;>
    <MTextField v-model=&quot;name&quot; label=&quot;Name&quot; />
    <MTextField v-model=&quot;email&quot; label=&quot;Email&quot; type=&quot;email&quot; autofocus />
  </div>
  <template #actions>
    <MButton variant=&quot;text&quot; @click=&quot;open = false&quot;>Cancel</MButton>
    <MButton @click=&quot;open = false&quot;>Invite</MButton>
  </template>
</MDialog>`"
      :script="`import { ref } from 'vue'
import { MDialog, MButton, MTextField } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const name = ref('')
const email = ref('')`"
    >
      <MButton @click="focusDialog = true">Invite someone</MButton>
      <MDialog v-model="focusDialog" title="Invite someone">
        <div class="flex flex-col gap-4 pt-2">
          <MTextField v-model="focusName" label="Name" />
          <MTextField v-model="focusEmail" label="Email" type="email" autofocus />
        </div>
        <template #actions>
          <MButton variant="text" @click="focusDialog = false">Cancel</MButton>
          <MButton @click="focusDialog = false">Invite</MButton>
        </template>
      </MDialog>
    </ComponentDemo>

    <ComponentDemo
      title="Dialog with Icon"
      description="M3 AlertDialog's optional #icon slot (Secondary color, 24dp) — its presence also centers the title, per spec."
      :code="`<MButton @click=&quot;open = true&quot;>Open Dialog</MButton>
<MDialog v-model=&quot;open&quot; title=&quot;Delete file?&quot; max-width=&quot;max-w-sm&quot;>
  <template #icon>
    <MIcon name=&quot;warning&quot; :size=&quot;24&quot; />
  </template>
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>
    This action can't be undone.
  </p>
  <template #actions>
    <MButton variant=&quot;text&quot; @click=&quot;open = false&quot;>Cancel</MButton>
    <MButton color=&quot;error&quot; @click=&quot;open = false&quot;>Delete</MButton>
  </template>
</MDialog>`"
      :script="`import { ref } from 'vue'
import { MDialog, MButton, MIcon } from '@m3ui-vue/m3ui-vue'

const open = ref(false)`"
    >
      <MButton @click="iconDialogOpen = true">Open Dialog</MButton>
      <MDialog v-model="iconDialogOpen" title="Delete file?" max-width="max-w-sm">
        <template #icon>
          <MIcon name="warning" :size="24" />
        </template>
        <p class="text-body-medium text-on-surface-variant">
          This action can't be undone.
        </p>
        <template #actions>
          <MButton variant="text" @click="iconDialogOpen = false">Cancel</MButton>
          <MButton color="error" @click="iconDialogOpen = false">Delete</MButton>
        </template>
      </MDialog>
    </ComponentDemo>

    <ComponentDemo
      title="maxHeight & the scroll dividers"
      description="When body content is taller than maxHeight, the body scrolls and M3's optional dividers show by themselves: one under the headline once you scroll away from the top, one above the actions for as long as there's more below. dividers=&quot;always&quot; keeps both, &quot;never&quot; hides them."
      :code="`<div class=&quot;flex flex-wrap items-center gap-2&quot;>
  <MButton v-for=&quot;d in (['auto', 'always', 'never'] as const)&quot; :key=&quot;d&quot; :variant=&quot;dividers === d ? 'filled' : 'outlined'&quot; @click=&quot;dividers = d; open = true&quot;>dividers=&quot;{{ d }}&quot;</MButton>
</div>
<MDialog v-model=&quot;open&quot; title=&quot;Terms of Service&quot; max-height=&quot;max-h-[240px]&quot; :dividers=&quot;dividers&quot;>
  <p v-for=&quot;i in 8&quot; :key=&quot;i&quot; class=&quot;mb-3 text-body-medium text-on-surface-variant&quot;>
    Paragraph {{ i }} — scroll down: a divider appears under the title as soon as the content leaves the top, and the one above the actions goes away once you reach the bottom.
  </p>
  <template #actions>
    <MButton variant=&quot;text&quot; @click=&quot;open = false&quot;>Decline</MButton>
    <MButton @click=&quot;open = false&quot;>Accept</MButton>
  </template>
</MDialog>`"
      :script="`import { ref } from 'vue'
import { MDialog, MButton } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const dividers = ref<'auto' | 'always' | 'never'>('auto')`"
    >
      <div class="flex flex-wrap items-center gap-2">
        <MButton v-for="d in (['auto', 'always', 'never'] as const)" :key="d" :variant="tallDividers === d ? 'filled' : 'outlined'" @click="tallDividers = d; tallDialog = true">dividers="{{ d }}"</MButton>
      </div>
      <MDialog v-model="tallDialog" title="Terms of Service" max-height="max-h-[240px]" :dividers="tallDividers">
        <p v-for="i in 8" :key="i" class="mb-3 text-body-medium text-on-surface-variant">
          Paragraph {{ i }} — scroll down: a divider appears under the title as soon as the content leaves the top, and the one above the actions goes away once you reach the bottom.
        </p>
        <template #actions>
          <MButton variant="text" @click="tallDialog = false">Decline</MButton>
          <MButton @click="tallDialog = false">Accept</MButton>
        </template>
      </MDialog>
    </ComponentDemo>

    <ComponentDemo
      title="Sizing: a Tailwind class or a CSS value"
      description="maxWidth and maxHeight take either a Tailwind class or any CSS value: a length, a percentage or a CSS function. Mix them freely."
      :code="`<div class=&quot;flex flex-wrap gap-2&quot;>
  <MButton v-for=&quot;s in sizes&quot; :key=&quot;s.label&quot; variant=&quot;tonal&quot; @click=&quot;openSized(s)&quot;>{{ s.label }}</MButton>
</div>
<MDialog v-if=&quot;sized&quot; v-model=&quot;open&quot; :title=&quot;sized.label&quot; :max-width=&quot;sized.maxWidth&quot; :max-height=&quot;sized.maxHeight&quot;>
  <p class=&quot;mb-3 text-body-medium text-on-surface-variant&quot;>
    max-width: <code class=&quot;text-primary&quot;>{{ sized.maxWidth }}</code> · max-height: <code class=&quot;text-primary&quot;>{{ sized.maxHeight }}</code>
  </p>
  <p v-for=&quot;i in 6&quot; :key=&quot;i&quot; class=&quot;mb-3 text-body-medium text-on-surface-variant&quot;>
    Paragraph {{ i }}: enough text to show how the width wraps it and, with a small max-height, how the body starts scrolling.
  </p>
  <template #actions>
    <MButton @click=&quot;open = false&quot;>Close</MButton>
  </template>
</MDialog>`"
      :script="`import { ref } from 'vue'
import { MDialog, MButton } from '@m3ui-vue/m3ui-vue'

// One dialog, opened with different sizes: Tailwind classes or CSS values.
const sizes = [
  { label: &quot;max-w-sm&quot;, maxWidth: 'max-w-sm', maxHeight: 'max-h-[90vh]' },
  { label: &quot;'720px'&quot;, maxWidth: '720px', maxHeight: 'max-h-[90vh]' },
  { label: &quot;'min(90vw, 40rem)' + '50vh'&quot;, maxWidth: 'min(90vw, 40rem)', maxHeight: '50vh' },
  { label: &quot;max-w-lg + '300px'&quot;, maxWidth: 'max-w-lg', maxHeight: '300px' },
]
const sized = ref<(typeof sizes)[number] | null>(null)
const open = ref(false)
function openSized(s: (typeof sizes)[number]) {
  sized.value = s
  open.value = true
}`"
    >
      <div class="flex flex-wrap gap-2">
        <MButton v-for="s in sizes" :key="s.label" variant="tonal" @click="openSized(s)">{{ s.label }}</MButton>
      </div>
      <MDialog v-if="sized" v-model="sizedOpen" :title="sized.label" :max-width="sized.maxWidth" :max-height="sized.maxHeight">
        <p class="mb-3 text-body-medium text-on-surface-variant">
          max-width: <code class="text-primary">{{ sized.maxWidth }}</code> · max-height: <code class="text-primary">{{ sized.maxHeight }}</code>
        </p>
        <p v-for="i in 6" :key="i" class="mb-3 text-body-medium text-on-surface-variant">
          Paragraph {{ i }}: enough text to show how the width wraps it and, with a small max-height, how the body starts scrolling.
        </p>
        <template #actions>
          <MButton @click="sizedOpen = false">Close</MButton>
        </template>
      </MDialog>
    </ComponentDemo>

    <ComponentDemo
      title="Persistent"
      description="With persistent, the scrim, Escape key, and close button all stop closing the dialog — only the actions can."
      :code="`<MButton @click=&quot;open = true&quot;>Open Persistent Dialog</MButton>
<MDialog v-model=&quot;open&quot; title=&quot;Processing&quot; :persistent=&quot;true&quot;>
  <p class=&quot;text-body-medium text-on-surface-variant&quot;>
    Clicking outside or pressing Escape won't close this — only the button below will.
  </p>
  <template #actions>
    <MButton @click=&quot;open = false&quot;>Done</MButton>
  </template>
</MDialog>`"
      :script="`import { ref } from 'vue'
import { MDialog, MButton } from '@m3ui-vue/m3ui-vue'

const open = ref(false)`"
    >
      <MButton @click="shortDialog = true">Open Persistent Dialog</MButton>
      <MDialog v-model="shortDialog" title="Processing" :persistent="true">
        <p class="text-body-medium text-on-surface-variant">
          Clicking outside or pressing Escape won't close this — only the button below will.
        </p>
        <template #actions>
          <MButton @click="shortDialog = false">Done</MButton>
        </template>
      </MDialog>
    </ComponentDemo>

    <ComponentDemo
      title="Full-Screen Dialog"
      description="Covers the entire viewport. Slides up on open, down on close. Actions go in the top bar — M3 typically uses text variant for the action button. Scroll the content: the header takes the on-scroll container color (surface-container), as a top app bar does; dividers=&quot;always&quot; draws a divider under it instead."
      :code="`<MButton @click=&quot;open = true&quot;>Open Full-Screen</MButton>
<MDialog v-model=&quot;open&quot; title=&quot;Edit Profile&quot; :fullscreen=&quot;true&quot;>
  <div class=&quot;mx-auto flex max-w-lg flex-col gap-6&quot;>
    <div class=&quot;flex flex-col gap-4&quot;>
      <div>
        <p class=&quot;text-label-medium text-on-surface-variant&quot;>Name</p>
        <p class=&quot;text-body-large text-on-surface&quot;>Fadel Chafworking</p>
      </div>
      <div>
        <p class=&quot;text-label-medium text-on-surface-variant&quot;>Email</p>
        <p class=&quot;text-body-large text-on-surface&quot;>fadel@example.com</p>
      </div>
      <div>
        <p class=&quot;text-label-medium text-on-surface-variant&quot;>Bio</p>
        <p class=&quot;text-body-large text-on-surface&quot;>Software engineer building awesome things with Vue and Material Design.</p>
      </div>
    </div>
    <div>
      <p class=&quot;mb-2 text-title-medium font-medium text-on-surface&quot;>Danger Zone</p>
      <p class=&quot;text-body-medium text-on-surface-variant&quot;>Deleting your account is permanent and cannot be undone.</p>
    </div>
    <p v-for=&quot;i in 12&quot; :key=&quot;i&quot; class=&quot;text-body-medium text-on-surface-variant&quot;>
      Activity {{ i }} — scroll to see the header change color.
    </p>
  </div>
  <template #actions>
    <MButton variant=&quot;text&quot; @click=&quot;open = false&quot;>Save</MButton>
  </template>
</MDialog>`"
      :script="`import { ref } from 'vue'
import { MDialog, MButton } from '@m3ui-vue/m3ui-vue'

const open = ref(false)`"
    >
      <MButton @click="fullscreenDialog = true">Open Full-Screen</MButton>
      <MDialog v-model="fullscreenDialog" title="Edit Profile" :fullscreen="true">
        <div class="mx-auto flex max-w-lg flex-col gap-6">
          <div class="flex flex-col gap-4">
            <div>
              <p class="text-label-medium text-on-surface-variant">Name</p>
              <p class="text-body-large text-on-surface">Fadel Chafworking</p>
            </div>
            <div>
              <p class="text-label-medium text-on-surface-variant">Email</p>
              <p class="text-body-large text-on-surface">fadel@example.com</p>
            </div>
            <div>
              <p class="text-label-medium text-on-surface-variant">Bio</p>
              <p class="text-body-large text-on-surface">Software engineer building awesome things with Vue and Material Design.</p>
            </div>
          </div>
          <div>
            <p class="mb-2 text-title-medium font-medium text-on-surface">Danger Zone</p>
            <p class="text-body-medium text-on-surface-variant">Deleting your account is permanent and cannot be undone.</p>
          </div>
          <p v-for="i in 12" :key="i" class="text-body-medium text-on-surface-variant">
            Activity {{ i }} — scroll to see the header change color.
          </p>
        </div>
        <template #actions>
          <MButton variant="text" @click="fullscreenDialog = false">Save</MButton>
        </template>
      </MDialog>
    </ComponentDemo>

    <ComponentDemo
      title="Full-Screen with Form"
      description="A common pattern — fullscreen dialog with a complete form. Close discards, Save confirms."
      :code="`<MButton @click=&quot;open = true&quot;>Open Form Dialog</MButton>
<MDialog v-model=&quot;open&quot; title=&quot;New Member&quot; :fullscreen=&quot;true&quot;>
  <div class=&quot;mx-auto flex max-w-lg flex-col gap-5 pt-2&quot;>
    <MTextField v-model=&quot;name&quot; label=&quot;Full Name&quot; variant=&quot;outlined&quot; leading-icon=&quot;person&quot; />
    <MTextField v-model=&quot;email&quot; label=&quot;Email&quot; variant=&quot;outlined&quot; leading-icon=&quot;email&quot; />
    <MSelect
      v-model=&quot;role&quot;
      :options=&quot;[
        { label: 'Developer', value: 'developer' },
        { label: 'Designer', value: 'designer' },
        { label: 'Manager', value: 'manager' },
        { label: 'QA Engineer', value: 'qa' },
      ]&quot;
      label=&quot;Role&quot;
      variant=&quot;outlined&quot;
      leading-icon=&quot;work&quot;
    />
    <div class=&quot;flex items-center justify-between rounded-lg bg-surface-container-highest px-4 py-3&quot;>
      <div>
        <p class=&quot;text-body-large text-on-surface&quot;>Email notifications</p>
        <p class=&quot;text-body-small text-on-surface-variant&quot;>Receive updates about assigned tasks</p>
      </div>
      <MSwitch v-model=&quot;notifications&quot; />
    </div>
  </div>
  <template #actions>
    <MButton variant=&quot;text&quot; @click=&quot;open = false; toast.success('Member created!')&quot;>Save</MButton>
  </template>
</MDialog>`"
      :script="`import { ref } from 'vue'
import { MDialog, MButton, MTextField, MSelect, MSwitch, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
const open = ref(false)
const name = ref('')
const email = ref('')
const role = ref('developer')
const notifications = ref(true)`"
    >
      <MButton @click="fullscreenFormDialog = true">Open Form Dialog</MButton>
      <MDialog v-model="fullscreenFormDialog" title="New Member" :fullscreen="true">
        <div class="mx-auto flex max-w-lg flex-col gap-5 pt-2">
          <MTextField v-model="formName" label="Full Name" variant="outlined" leading-icon="person" />
          <MTextField v-model="formEmail" label="Email" variant="outlined" leading-icon="email" />
          <MSelect
            v-model="formRole"
            :options="[
              { label: 'Developer', value: 'developer' },
              { label: 'Designer', value: 'designer' },
              { label: 'Manager', value: 'manager' },
              { label: 'QA Engineer', value: 'qa' },
            ]"
            label="Role"
            variant="outlined"
            leading-icon="work"
          />
          <div class="flex items-center justify-between rounded-lg bg-surface-container-highest px-4 py-3">
            <div>
              <p class="text-body-large text-on-surface">Email notifications</p>
              <p class="text-body-small text-on-surface-variant">Receive updates about assigned tasks</p>
            </div>
            <MSwitch v-model="formNotifications" />
          </div>
        </div>
        <template #actions>
          <MButton variant="text" @click="fullscreenFormDialog = false; toast.success('Member created!')">Save</MButton>
        </template>
      </MDialog>
    </ComponentDemo>

    <ComponentDemo
      title="Your Own Colors"
      description="Classes on MDialog go on its surface and win over its default background, shape and shadow."
      :code="`<MButton variant=&quot;tonal&quot; icon=&quot;palette&quot; @click=&quot;open = true&quot;>Open colored dialog</MButton>
<MDialog v-model=&quot;open&quot; title=&quot;You're all set&quot; max-width=&quot;400px&quot; class=&quot;bg-tertiary-container text-on-tertiary-container&quot;>
  <p class=&quot;text-on-tertiary-container&quot;>Your workspace is ready. We saved your preferences and invited your team.</p>
  <template #actions>
    <MButton @click=&quot;open = false&quot;>Done</MButton>
  </template>
</MDialog>`"
      :script="`import { ref } from 'vue'
import { MDialog, MButton } from '@m3ui-vue/m3ui-vue'

const open = ref(false)`"
    >
      <MButton variant="tonal" icon="palette" @click="coloredDialog = true">Open colored dialog</MButton>
      <MDialog v-model="coloredDialog" title="You're all set" max-width="400px" class="bg-tertiary-container text-on-tertiary-container">
        <p class="text-on-tertiary-container">Your workspace is ready. We saved your preferences and invited your team.</p>
        <template #actions>
          <MButton @click="coloredDialog = false">Done</MButton>
        </template>
      </MDialog>
    </ComponentDemo>

    <ComponentDemo
      title="Color props"
      description="AlertDialog's containerColor, iconContentColor, titleContentColor and textContentColor, each an M3 role name or any CSS color. They also work on the full-screen variant."
      :code="`<MButton variant=&quot;tonal&quot; icon=&quot;format_color_fill&quot; @click=&quot;open = true&quot;>Open with color props</MButton>
<MDialog
  v-model=&quot;open&quot;
  title=&quot;Backup complete&quot;
  max-width=&quot;400px&quot;
  container-color=&quot;secondary-container&quot;
  icon-content-color=&quot;tertiary&quot;
  title-content-color=&quot;on-secondary-container&quot;
  text-content-color=&quot;on-secondary-container&quot;
>
  <template #icon><MIcon name=&quot;cloud_done&quot; :size=&quot;24&quot; /></template>
  <p>All 1,204 photos are safe in the cloud.</p>
  <template #actions>
    <MButton variant=&quot;text&quot; @click=&quot;open = false&quot;>Close</MButton>
  </template>
</MDialog>`"
      :script="`import { ref } from 'vue'
import { MDialog, MButton, MIcon } from '@m3ui-vue/m3ui-vue'

const open = ref(false)`"
    >
      <MButton variant="tonal" icon="format_color_fill" @click="roleColorsDialog = true">Open with color props</MButton>
      <MDialog
        v-model="roleColorsDialog"
        title="Backup complete"
        max-width="400px"
        container-color="secondary-container"
        icon-content-color="tertiary"
        title-content-color="on-secondary-container"
        text-content-color="on-secondary-container"
      >
        <template #icon><MIcon name="cloud_done" :size="24" /></template>
        <p>All 1,204 photos are safe in the cloud.</p>
        <template #actions>
          <MButton variant="text" @click="roleColorsDialog = false">Close</MButton>
        </template>
      </MDialog>
    </ComponentDemo>

    <ComponentDemo
      title="Full-Screen: Your Own Top Bar"
      description="bare with fullscreen: the slot is the whole screen, so the top bar and every section take whatever colors you give them."
      :code="`<MButton icon=&quot;event&quot; @click=&quot;open = true&quot;>Edit event</MButton>
<MDialog v-model=&quot;open&quot; fullscreen bare title=&quot;Edit event&quot;>
  <div class=&quot;flex h-16 items-center gap-2 bg-primary px-2 text-on-primary&quot;>
    <MIconButton icon=&quot;close&quot; label=&quot;Close&quot; color=&quot;var(--color-on-primary)&quot; @click=&quot;open = false&quot; />
    <span class=&quot;flex-1 text-title-large&quot;>Edit event</span>
    <MButton variant=&quot;tonal&quot; @click=&quot;open = false&quot;>Save</MButton>
  </div>
  <div class=&quot;bg-primary-container px-6 pt-4 pb-8 text-on-primary-container&quot;>
    <p class=&quot;text-label-large opacity-80&quot;>Fri, Nov 14 · All day</p>
    <p class=&quot;mt-1 text-display-small&quot;>{{ title || 'Untitled' }}</p>
  </div>
  <div class=&quot;mx-auto flex max-w-2xl flex-col gap-4 p-6&quot;>
    <MTextField v-model=&quot;title&quot; label=&quot;Title&quot; />
    <div class=&quot;flex items-center justify-between&quot;>
      <span class=&quot;text-body-large text-on-surface&quot;>All day</span>
      <MSwitch v-model=&quot;allDay&quot; />
    </div>
    <MTextField label=&quot;Location&quot; />
    <MTextField label=&quot;Notes&quot; multiline :rows=&quot;4&quot; />
  </div>
</MDialog>`"
      :script="`import { ref } from 'vue'
import { MDialog, MButton, MIconButton, MTextField, MSwitch } from '@m3ui-vue/m3ui-vue'

const open = ref(false)
const title = ref('Team offsite')
const allDay = ref(true)`"
    >
      <MButton icon="event" @click="eventEditor = true">Edit event</MButton>
      <MDialog v-model="eventEditor" fullscreen bare title="Edit event">
        <div class="flex h-16 items-center gap-2 bg-primary px-2 text-on-primary">
          <MIconButton icon="close" label="Close" color="var(--color-on-primary)" @click="eventEditor = false" />
          <span class="flex-1 text-title-large">Edit event</span>
          <MButton variant="tonal" @click="eventEditor = false">Save</MButton>
        </div>
        <div class="bg-primary-container px-6 pt-4 pb-8 text-on-primary-container">
          <p class="text-label-large opacity-80">Fri, Nov 14 · All day</p>
          <p class="mt-1 text-display-small">{{ eventTitle || 'Untitled' }}</p>
        </div>
        <div class="mx-auto flex max-w-2xl flex-col gap-4 p-6">
          <MTextField v-model="eventTitle" label="Title" />
          <div class="flex items-center justify-between">
            <span class="text-body-large text-on-surface">All day</span>
            <MSwitch v-model="eventAllDay" />
          </div>
          <MTextField label="Location" />
          <MTextField label="Notes" multiline :rows="4" />
        </div>
      </MDialog>
    </ComponentDemo>

    <ComponentDemo
      title="Bare: draw the whole dialog"
      description="With bare, MDialog keeps the dialog's box, scrim, Escape, scroll lock and animation, and your content fills it edge to edge: here a full-bleed header. The title prop still names the dialog for screen readers. Stacked dialogs share one scroll lock, so closing an inner one never lets the page scroll under an outer one."
      :code="`<MButton variant=&quot;tonal&quot; @click=&quot;open = true&quot;>Open Bare Dialog</MButton>
<MDialog v-model=&quot;open&quot; bare max-width=&quot;360px&quot; title=&quot;New album&quot;>
  <div class=&quot;flex h-36 items-end bg-linear-to-br from-primary to-tertiary p-4&quot;>
    <MIcon name=&quot;photo_library&quot; :size=&quot;40&quot; class=&quot;text-on-primary&quot; />
  </div>
  <div class=&quot;p-6&quot;>
    <h2 class=&quot;text-headline-small text-on-surface&quot;>New album</h2>
    <p class=&quot;mt-2 text-body-medium text-on-surface-variant&quot;>12 photos from your trip are ready to share.</p>
    <div class=&quot;mt-6 flex justify-end gap-2&quot;>
      <MButton variant=&quot;text&quot; @click=&quot;open = false&quot;>Later</MButton>
      <MButton @click=&quot;open = false&quot;>View album</MButton>
    </div>
  </div>
</MDialog>`"
      :script="`import { ref } from 'vue'
import { MDialog, MButton, MIcon } from '@m3ui-vue/m3ui-vue'

const open = ref(false)`"
    >
      <MButton variant="tonal" @click="bareDialog = true">Open Bare Dialog</MButton>
      <MDialog v-model="bareDialog" bare max-width="360px" title="New album">
        <div class="flex h-36 items-end bg-linear-to-br from-primary to-tertiary p-4">
          <MIcon name="photo_library" :size="40" class="text-on-primary" />
        </div>
        <div class="p-6">
          <h2 class="text-headline-small text-on-surface">New album</h2>
          <p class="mt-2 text-body-medium text-on-surface-variant">12 photos from your trip are ready to share.</p>
          <div class="mt-6 flex justify-end gap-2">
            <MButton variant="text" @click="bareDialog = false">Later</MButton>
            <MButton @click="bareDialog = false">View album</MButton>
          </div>
        </div>
      </MDialog>
    </ComponentDemo>

    <ComponentDemo
      title="Stacked dialogs"
      description="A dialog that opens others on top of it: a date picker (MDatePickerModal, itself an MDialog) and a confirmation. Each stacks over the last with its own scrim and Escape closes the top one; so does dismissTopSurface(), for a back button (it returns false when nothing is open, hasOpenSurface() asks first). They share one scroll lock: closing the ones on top keeps the page locked until the last dialog closes."
      :code="`<MButton variant=&quot;tonal&quot; @click=&quot;open = true&quot;>Book a Table</MButton>
<MDialog v-model=&quot;open&quot; title=&quot;Book a table&quot; max-width=&quot;400px&quot;>
  <p class=&quot;mb-4&quot;>Choose a day for your reservation.</p>
  <MButton variant=&quot;outlined&quot; icon=&quot;event&quot; @click=&quot;picking = true&quot;>{{ dateLabel() }}</MButton>
  <template #actions>
    <MButton variant=&quot;text&quot; @click=&quot;confirming = true&quot;>Discard</MButton>
    <MButton :disabled=&quot;!date&quot; @click=&quot;open = false; toast.success('Table booked!')&quot;>Book</MButton>
  </template>
</MDialog>
<MDatePickerModal v-model=&quot;date&quot; v-model:show=&quot;picking&quot; />
<MDialog v-model=&quot;confirming&quot; title=&quot;Discard this booking?&quot; max-width=&quot;320px&quot; :closable=&quot;false&quot;>
  Your date won't be saved.
  <template #actions>
    <MButton variant=&quot;text&quot; @click=&quot;confirming = false&quot;>Keep editing</MButton>
    <MButton variant=&quot;text&quot; @click=&quot;confirming = false; open = false; date = null&quot;>Discard</MButton>
  </template>
</MDialog>`"
      :script="`import { ref } from 'vue'
import { MDialog, MButton, MDatePickerModal, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
const open = ref(false)
const date = ref<string | null>(null)
const picking = ref(false)
const confirming = ref(false)
const dateLabel = () =>
  date.value
    ? new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', month: 'long' }).format(new Date(date.value + 'T00:00:00'))
    : 'Pick a date'`"
    >
      <MButton variant="tonal" @click="bookingOpen = true">Book a Table</MButton>
      <MDialog v-model="bookingOpen" title="Book a table" max-width="400px">
        <p class="mb-4">Choose a day for your reservation.</p>
        <MButton variant="outlined" icon="event" @click="bookingPicker = true">{{ bookingDateLabel() }}</MButton>
        <template #actions>
          <MButton variant="text" @click="bookingConfirm = true">Discard</MButton>
          <MButton :disabled="!bookingDate" @click="bookingOpen = false; toast.success('Table booked!')">Book</MButton>
        </template>
      </MDialog>
      <MDatePickerModal v-model="bookingDate" v-model:show="bookingPicker" />
      <MDialog v-model="bookingConfirm" title="Discard this booking?" max-width="320px" :closable="false">
        Your date won't be saved.
        <template #actions>
          <MButton variant="text" @click="bookingConfirm = false">Keep editing</MButton>
          <MButton variant="text" @click="bookingConfirm = false; bookingOpen = false; bookingDate = null">Discard</MButton>
        </template>
      </MDialog>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="dialogProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="dialogEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="dialogSlots" />

    <ComponentPager current="MDialog" />
  </div>
</template>
