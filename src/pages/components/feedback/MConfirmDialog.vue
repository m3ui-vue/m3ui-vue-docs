<script setup lang="ts">
import { ref } from 'vue'
import { MConfirmDialog, MButton, useToast } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const toast = useToast()

const confirmOpen = ref(false)
const confirmDanger = ref(false)
const confirmLoading = ref(false)

const noCloseOpen = ref(false)
const iconOpen = ref(false)

function handleConfirm() {
  confirmLoading.value = true
  setTimeout(() => {
    confirmLoading.value = false
    confirmOpen.value = false
    toast.success('Action confirmed')
  }, 1500)
}

const confirmProps: PropDef[] = [
  { name: 'modelValue', type: 'boolean', description: 'Open/closed state (v-model)' },
  { name: 'title', type: 'string', description: 'Dialog title' },
  { name: 'message', type: 'string', description: 'Confirmation message body' },
  { name: 'confirmLabel', type: 'string', description: "Confirm button label — falls back to the locale string when omitted" },
  { name: 'cancelLabel', type: 'string', description: "Cancel button label — falls back to the locale string when omitted" },
  { name: 'danger', type: 'boolean', default: 'false', description: "Error color on the confirm button, for destructive actions" },
  { name: 'loading', type: 'boolean', default: 'false', description: 'Shows a spinner on the confirm button and disables cancel' },
  { name: 'closable', type: 'boolean', default: 'true', description: "Passed straight through to MDialog's closable — show/hide the header close (X) button" },
  { name: 'icon', type: 'string', description: "Material Symbol shown above the title, as M3 AlertDialog's icon (24dp, secondary color); it centers the title. The #icon slot takes custom content instead" },
  { name: 'iconContentColor', type: 'string', description: "Color of the icon, as AlertDialog's iconContentColor (default secondary): an M3 role or any CSS color" },
]

const confirmSlots: SlotDef[] = [
  { name: '#icon', description: 'The hero icon, in place of the icon prop (MDialog\'s #icon): centers the title' },
]

const confirmEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'boolean', description: 'Emitted when the dialog should open/close — powers v-model' },
  { name: 'confirm', description: 'Emitted when the confirm button is clicked — the dialog stays open until the caller sets modelValue to false (or clears loading)' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MConfirmDialog</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A pre-built confirmation dialog on top of MDialog — title, message, cancel/confirm buttons, a danger
        color mode, and a loading state, so you don't have to hand-roll one for every "are you sure?" prompt.
        To ask from code without placing one, <RouterLink to="/composables/useconfirm" class="text-primary underline">useConfirm()</RouterLink>
        opens it for you and returns a promise.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Confirm Dialog"
      description="Pre-built confirmation dialog with loading state and danger mode."
      :code="`<div class=&quot;flex gap-3&quot;>
  <MButton variant=&quot;tonal&quot; @click=&quot;danger = false; open = true&quot;>Confirm</MButton>
  <MButton variant=&quot;tonal&quot; color=&quot;error&quot; @click=&quot;danger = true; open = true&quot;>Danger</MButton>
</div>
<MConfirmDialog
  v-model=&quot;open&quot;
  :title=&quot;danger ? 'Delete item?' : 'Save changes?'&quot;
  :message=&quot;danger ? 'This action cannot be undone.' : 'Your changes will be saved permanently.'&quot;
  :danger=&quot;danger&quot;
  :loading=&quot;loading&quot;
  :confirm-label=&quot;danger ? 'Delete' : 'Save'&quot;
  cancel-label=&quot;Cancel&quot;
  @confirm=&quot;handleConfirm&quot;
/>`"
      :script="`import { ref } from 'vue'
import { MConfirmDialog, MButton, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
const open = ref(false)
const danger = ref(false)
const loading = ref(false)

function handleConfirm() {
  loading.value = true
  setTimeout(() => {
    loading.value = false
    open.value = false
    toast.success('Action confirmed')
  }, 1500)
}`"
    >
      <div class="flex gap-3">
        <MButton variant="tonal" @click="confirmDanger = false; confirmOpen = true">Confirm</MButton>
        <MButton variant="tonal" color="error" @click="confirmDanger = true; confirmOpen = true">Danger</MButton>
      </div>
      <MConfirmDialog
        v-model="confirmOpen"
        :title="confirmDanger ? 'Delete item?' : 'Save changes?'"
        :message="confirmDanger ? 'This action cannot be undone.' : 'Your changes will be saved permanently.'"
        :danger="confirmDanger"
        :loading="confirmLoading"
        :confirm-label="confirmDanger ? 'Delete' : 'Save'"
        cancel-label="Cancel"
        @confirm="handleConfirm"
      />
    </ComponentDemo>

    <ComponentDemo
      title="With an icon"
      description="icon puts M3's hero icon above the title, which then centers, as an AlertDialog with an icon. iconContentColor recolors it (secondary by default)."
      :code="`<MButton variant=&quot;tonal&quot; color=&quot;error&quot; @click=&quot;open = true&quot;>Delete account</MButton>
<MConfirmDialog
  v-model=&quot;open&quot;
  icon=&quot;delete_forever&quot;
  title=&quot;Delete your account?&quot;
  message=&quot;Your projects, files and settings will be removed for good.&quot;
  confirm-label=&quot;Delete&quot;
  danger
  @confirm=&quot;open = false; toast.info('Account deleted')&quot;
/>`"
      :script="`import { ref } from 'vue'
import { MConfirmDialog, MButton, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
const open = ref(false)`"
    >
      <MButton variant="tonal" color="error" @click="iconOpen = true">Delete account</MButton>
      <MConfirmDialog
        v-model="iconOpen"
        icon="delete_forever"
        title="Delete your account?"
        message="Your projects, files and settings will be removed for good."
        confirm-label="Delete"
        danger
        @confirm="iconOpen = false; toast.info('Account deleted')"
      />
    </ComponentDemo>

    <ComponentDemo
      title="Without the close button"
      description="Set closable to false to hide the header X and force the user through Cancel/Confirm."
      :code="`<MButton variant=&quot;tonal&quot; @click=&quot;open = true&quot;>Sign Out</MButton>
<MConfirmDialog
  v-model=&quot;open&quot;
  title=&quot;Sign out?&quot;
  message=&quot;You'll need to sign in again to access your account.&quot;
  :closable=&quot;false&quot;
  @confirm=&quot;open = false; toast.info('Signed out')&quot;
/>`"
      :script="`import { ref } from 'vue'
import { MConfirmDialog, MButton, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
const open = ref(false)`"
    >
      <MButton variant="tonal" @click="noCloseOpen = true">Sign Out</MButton>
      <MConfirmDialog
        v-model="noCloseOpen"
        title="Sign out?"
        message="You'll need to sign in again to access your account."
        :closable="false"
        @confirm="noCloseOpen = false; toast.info('Signed out')"
      />
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="confirmProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="confirmSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="confirmEvents" />

    <ComponentPager current="MConfirmDialog" />
  </div>
</template>
