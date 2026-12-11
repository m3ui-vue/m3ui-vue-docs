<script setup lang="ts">
import { ref } from 'vue'
import { MPermissionPrompt, MButton, MSwitch, useToast } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const code = 'rounded bg-surface-container-high px-1.5 py-0.5 text-primary'
const toast = useToast()
const open = ref(false)
const denied = ref(false)

const promptProps: PropDef[] = [
  { name: 'modelValue', type: 'boolean', description: 'Open/closed state (v-model)' },
  { name: 'icon', type: 'string', description: "The permission's Material Symbol (photo_camera, location_on, notifications, mic…)" },
  { name: 'title', type: 'string', description: 'The question' },
  { name: 'text', type: 'string', description: 'What the app does with it, in one or two sentences' },
  { name: 'denied', type: 'boolean', default: 'false', description: "Denied for good: the system won't ask again, so it offers the settings instead of Continue" },
  { name: 'deniedText', type: 'string', description: 'The text once denied (default: text)' },
  { name: 'settings', type: 'boolean', default: 'true', description: "Hide Open settings when the app can't open them (then the only button is Close)" },
]

const promptSlots: SlotDef[] = [
  { name: '#default', description: 'Replaces the text (a list of what the permission enables, an illustration)' },
]

const promptEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'boolean', description: 'Every button closes it first, so the system prompt never opens over it' },
  { name: 'allow', description: 'Continue: the moment to ask the system' },
  { name: 'dismiss', description: 'Not now, Escape, back or the scrim' },
  { name: 'settings', description: 'Open settings (only with denied)' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MPermissionPrompt</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        Explains why the app needs a permission before the system asks for it, as Android recommends: an M3 dialog with
        the permission's icon, what it's for, <em>Continue</em> (then the system's own prompt) and <em>Not now</em>.
        Once the user has denied it for good, the system stops asking, so <code :class="code">denied</code> turns it
        into the way out: what to change and <em>Open settings</em>. Built on MDialog; not an M3 spec component. In a
        Capacitor app, <RouterLink to="/integrations/capacitor" class="text-primary underline">usePermission()</RouterLink>
        drives it from a plugin's own permission calls.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Before asking"
      description="Ask when the feature needs it, not at startup. Toggle denied for the permanently denied state."
      :code="`<div class=&quot;flex flex-wrap items-center gap-4&quot;>
  <MButton variant=&quot;tonal&quot; icon=&quot;qr_code_scanner&quot; @click=&quot;open = true&quot;>Scan a code</MButton>
  <MSwitch v-model=&quot;denied&quot; label=&quot;denied&quot; />
</div>
<MPermissionPrompt
  v-model=&quot;open&quot;
  icon=&quot;photo_camera&quot;
  title=&quot;Use the camera?&quot;
  text=&quot;To scan the QR code on the table. Nothing leaves your phone.&quot;
  :denied=&quot;denied&quot;
  denied-text=&quot;Camera access is off for this app. Turn it on in Settings, under Permissions.&quot;
  @allow=&quot;toast.info('Now the system asks')&quot;
  @settings=&quot;toast.info('Opening the settings')&quot;
  @dismiss=&quot;toast.info('Not now')&quot;
/>`"
      :script="`import { ref } from 'vue'
import { MPermissionPrompt, MButton, MSwitch, useToast } from '@m3ui-vue/m3ui-vue'

const toast = useToast()
const open = ref(false)
const denied = ref(false)`"
    >
      <div class="flex flex-wrap items-center gap-4">
        <MButton variant="tonal" icon="qr_code_scanner" @click="open = true">Scan a code</MButton>
        <MSwitch v-model="denied" label="denied" />
      </div>
      <MPermissionPrompt
        v-model="open"
        icon="photo_camera"
        title="Use the camera?"
        text="To scan the QR code on the table. Nothing leaves your phone."
        :denied="denied"
        denied-text="Camera access is off for this app. Turn it on in Settings, under Permissions."
        @allow="toast.info('Now the system asks')"
        @settings="toast.info('Opening the settings')"
        @dismiss="toast.info('Not now')"
      />
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="promptProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="promptSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="promptEvents" />

    <ComponentPager current="MPermissionPrompt" />
  </div>
</template>
