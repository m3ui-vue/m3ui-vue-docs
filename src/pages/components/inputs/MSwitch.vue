<script setup lang="ts">
import { ref } from 'vue'
import { MIcon, MSwitch } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const dnd = ref(false)
const switchVal = ref(true)
const switchNoIconVal = ref(true)
const darkMode = ref(false)
const wifi = ref(true)
const lock = ref(false)

const switchProps: PropDef[] = [
  { name: 'modelValue', type: 'boolean', description: 'Toggle state (v-model)' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables the switch' },
  { name: 'label', type: 'string', description: 'Label text' },
  { name: 'description', type: 'string', description: 'Supporting text under the label; screen readers read it as the description' },
  { name: 'color', type: "'primary' | 'secondary' | 'tertiary' | 'error'", default: "'primary'", description: 'Track/thumb color when on' },
  { name: 'icon', type: 'boolean', default: 'true', description: "M3 officially has two Switch variants — with a check icon inside the thumb, and without (Compose's actual default). Set to false for the plain/no-icon variant." },
  { name: 'checkedIcon', type: 'string', description: "Material Symbol in the thumb while on (Compose's thumbContent), in place of the check. Shown even with icon false" },
  { name: 'uncheckedIcon', type: 'string', description: 'Material Symbol in the thumb while off (e.g. close). The thumb then stays 24dp when off instead of shrinking to 16dp, as Compose\'s does with thumb content' },
  { name: 'error', type: 'boolean | string', description: 'Error state. A string is also the message' },
  { name: 'errorLabel', type: 'string', description: 'Error message shown when error is true' },
  { name: 'required', type: 'boolean', default: 'false', description: 'Inside an MForm or with rules, must be on' },
  { name: 'rules', type: 'ValidationRule | ValidationRule[]', description: "Validation rules: functions (value, ctx) => true | 'message' (may be async) or a Standard Schema. See MForm" },
  { name: 'validateOn', type: "'blur' | 'input' | 'submit'", default: "'blur'", description: 'When the rules are checked and shown' },
  { name: 'validateDebounce', type: 'number', description: "Wait this long (ms) after the value stops changing before re-checking: one request for an async rule, not one per key. Defaults to its MForm's" },
  { name: 'name', type: 'string', description: 'The key of this field in its MForm' },
]

const switchSlots: SlotDef[] = [
  { name: 'thumb', description: "Content drawn inside the thumb, in place of the icons (Compose's thumbContent; scope { checked }). Sized for a 16px icon (SwitchDefaults.IconSize); with it the thumb is 24dp in both states" },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MSwitch</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A toggle switch with an optional label, 4 semantic colors, and both M3 icon variants. Click it, or drag the
        thumb across: on release it settles to the side it's closer to, or the side you flung it toward. From the
        keyboard, Space or Enter toggles it.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Switch"
      description="Toggle switches with labels."
      :code="`<MSwitch v-model=&quot;val&quot; label=&quot;Notifications&quot; />
<MSwitch :model-value=&quot;false&quot; :disabled=&quot;true&quot; label=&quot;Disabled&quot; />`"
      :script="`import { ref } from 'vue'
import { MSwitch } from '@m3ui-vue/m3ui-vue'

const val = ref(true)`"
    >
      <MSwitch v-model="switchVal" label="Notifications" />
      <MSwitch :model-value="false" :disabled="true" label="Disabled" />
    </ComponentDemo>

    <ComponentDemo
      title="Switch Colors"
      description="Same 4 named colors as MCheckbox/MRadio, applied to the track, thumb, and on-check icon."
      :code="`<template>
  <MSwitch :model-value=&quot;true&quot; color=&quot;primary&quot; label=&quot;Primary&quot; />
  <MSwitch :model-value=&quot;true&quot; color=&quot;secondary&quot; label=&quot;Secondary&quot; />
  <MSwitch :model-value=&quot;true&quot; color=&quot;tertiary&quot; label=&quot;Tertiary&quot; />
  <MSwitch :model-value=&quot;true&quot; color=&quot;error&quot; label=&quot;Error&quot; />
</template>`"
    >
      <div class="flex flex-wrap items-center gap-4">
        <MSwitch :model-value="true" color="primary" label="Primary" />
        <MSwitch :model-value="true" color="secondary" label="Secondary" />
        <MSwitch :model-value="true" color="tertiary" label="Tertiary" />
        <MSwitch :model-value="true" color="error" label="Error" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Without Icon"
      description="M3 officially has two Switch variants — with a check icon inside the thumb (the default here, for backwards compatibility) and without (actually Compose's own default — pass icon=false to match it)."
      :code="`<MSwitch v-model=&quot;val&quot; :icon=&quot;false&quot; label=&quot;No icon&quot; />`"
      :script="`import { ref } from 'vue'
import { MSwitch } from '@m3ui-vue/m3ui-vue'

const val = ref(true)`"
    >
      <MSwitch v-model="switchNoIconVal" :icon="false" label="No icon" />
    </ComponentDemo>

    <ComponentDemo
      title="Thumb icons"
      description="Compose's thumbContent: checkedIcon and uncheckedIcon put any Material Symbol in the thumb (16dp, SwitchDefaults.IconSize). With an unchecked icon the thumb stays 24dp when off. For anything else, the #thumb slot gets { checked } and keeps the icon colors (on-primary-container on, surface-container-highest off)."
      :code="`<div class=&quot;flex flex-wrap items-center gap-6&quot;>
  <MSwitch v-model=&quot;wifi&quot; checked-icon=&quot;check&quot; unchecked-icon=&quot;close&quot; label=&quot;Wi-Fi&quot; />
  <MSwitch v-model=&quot;dark&quot; checked-icon=&quot;dark_mode&quot; unchecked-icon=&quot;light_mode&quot; label=&quot;Dark mode&quot; />
  <MSwitch v-model=&quot;lock&quot; label=&quot;Lock&quot;>
    <template #thumb=&quot;{ checked }&quot;>
      <MIcon :name=&quot;checked ? 'lock' : 'lock_open'&quot; :size=&quot;16&quot; filled />
    </template>
  </MSwitch>
</div>`"
      :script="`import { ref } from 'vue'
import { MSwitch, MIcon } from '@m3ui-vue/m3ui-vue'

const dark = ref(false)
const wifi = ref(true)
const lock = ref(false)`"
    >
      <div class="flex flex-wrap items-center gap-6">
        <MSwitch v-model="wifi" checked-icon="check" unchecked-icon="close" label="Wi-Fi" />
        <MSwitch v-model="darkMode" checked-icon="dark_mode" unchecked-icon="light_mode" label="Dark mode" />
        <MSwitch v-model="lock" label="Lock">
          <template #thumb="{ checked }">
            <MIcon :name="checked ? 'lock' : 'lock_open'" :size="16" filled />
          </template>
        </MSwitch>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="With description"
      description="description adds supporting text under the label, read by screen readers as the switch's description."
      :code="`<MSwitch v-model=&quot;dnd&quot; label=&quot;Do not disturb&quot; description=&quot;Silences calls and notifications&quot; />`"
      :script="`import { ref } from 'vue'
import { MSwitch } from '@m3ui-vue/m3ui-vue'

const dnd = ref(false)`"
    >
      <MSwitch v-model="dnd" label="Do not disturb" description="Silences calls and notifications" />
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="switchProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="switchSlots" />

    <ComponentPager current="MSwitch" />
  </div>
</template>
