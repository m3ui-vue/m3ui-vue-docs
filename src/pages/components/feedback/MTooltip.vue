<script setup lang="ts">
import { ref } from 'vue'
import { MTooltip, MButton, MIconButton } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const manualTip = ref<InstanceType<typeof MTooltip>>()
const tipOpen = ref(false)
const codeOnlyOpen = ref(false)

const tooltipProps: PropDef[] = [
  { name: 'text', type: 'string', description: 'Tooltip text (plain variant), or the rich variant\'s title line' },
  { name: 'placement', type: "'top' | 'bottom' | 'left' | 'right' | 'start' | 'end'", default: "'top'", description: "Tooltip position relative to the trigger (start/end follow the text direction). It moves to the opposite side when its own has no room, as Compose's" },
  { name: 'delay', type: 'number', default: '600', description: 'Show delay in ms after hover/focus' },
  { name: 'caret', type: 'boolean | { width: number; height: number }', default: 'false', description: "A caret pointing at the trigger (Compose's caretShape / TooltipDefaults.caretShape()): true for the default 16×8dp triangle, or its own size in px" },
  { name: 'rich', type: 'boolean', default: 'false', description: 'Rich tooltip with a #content slot and optional #actions. Stays open when hovering the tooltip itself instead of closing immediately.' },
  { name: 'modelValue', type: 'boolean', default: '—', description: "Whether it's shown (v-model; Compose's TooltipState.isVisible, its initial value initialIsVisible). Hover, focus and long press still open and close it, and update the model" },
  { name: 'persistent', type: 'boolean', default: 'false', description: "Compose's isPersistent: it stays until a touch or click outside it, Escape, or code (dismiss(), the model) hides it. The pointer leaving doesn't, nor the 1.5s after a long press; on scroll it follows its trigger. Use it for a rich tooltip with actions. Without it, show() from code hides it after 1.5s" },
  { name: 'userInput', type: 'boolean', default: 'true', description: "Compose's enableUserInput: false turns off hover, focus and long press, leaving the tooltip to code (show()/dismiss() or the model)" },
]

const tooltipEvents: EventDef[] = [
  { name: 'update:modelValue', payload: 'boolean', description: 'It opened or closed, by user input or by code (v-model)' },
]

const tooltipExposed: PropDef[] = [
  { name: 'show()', type: '() => Promise<void>', description: "Shows it now (Compose's TooltipState.show()); without persistent it hides itself after 1.5s (BasicTooltipDefaults.TooltipDuration)" },
  { name: 'dismiss()', type: '() => void', description: "Hides it (Compose's TooltipState.dismiss())" },
  { name: 'isVisible', type: 'boolean', description: "Whether it's shown (Compose's TooltipState.isVisible)" },
]

const tooltipSlots: SlotDef[] = [
  { name: '#default', description: 'The trigger element the tooltip is anchored to' },
  { name: '#content', description: 'Rich-tooltip body content (only used when rich is true)' },
  { name: '#actions', description: 'Rich-tooltip action buttons row (only used when rich is true)' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MTooltip</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A hover/focus-triggered label — plain text, or a rich variant with a title, detailed content, and
        action buttons.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Placements"
      description="Tooltips can appear on any side of the trigger."
      :code="`<template>
  <MTooltip text=&quot;Top tooltip&quot; placement=&quot;top&quot;>
    <MButton variant=&quot;outlined&quot;>Top</MButton>
  </MTooltip>
  <MTooltip text=&quot;Bottom tooltip&quot; placement=&quot;bottom&quot;>
    <MButton variant=&quot;outlined&quot;>Bottom</MButton>
  </MTooltip>
  <MTooltip text=&quot;Left tooltip&quot; placement=&quot;left&quot;>
    <MButton variant=&quot;outlined&quot;>Left</MButton>
  </MTooltip>
  <MTooltip text=&quot;Right tooltip&quot; placement=&quot;right&quot;>
    <MButton variant=&quot;outlined&quot;>Right</MButton>
  </MTooltip>
</template>`"
      :script="`import { MTooltip, MButton } from '@m3ui-vue/m3ui-vue'`"
    >
      <MTooltip text="Top tooltip" placement="top">
        <MButton variant="outlined">Top</MButton>
      </MTooltip>
      <MTooltip text="Bottom tooltip" placement="bottom">
        <MButton variant="outlined">Bottom</MButton>
      </MTooltip>
      <MTooltip text="Left tooltip" placement="left">
        <MButton variant="outlined">Left</MButton>
      </MTooltip>
      <MTooltip text="Right tooltip" placement="right">
        <MButton variant="outlined">Right</MButton>
      </MTooltip>
    </ComponentDemo>

    <ComponentDemo
      title="Caret"
      description="caret adds a triangle pointing at the trigger, as Compose's PlainTooltip / RichTooltip with TooltipDefaults.caretShape(): under the trigger's middle above or below it, halfway down the tooltip beside it, kept clear of the rounded corners. Pass { width, height } for a custom size."
      :code="`<MTooltip text=&quot;Add to favorites&quot; caret>
  <MIconButton icon=&quot;favorite&quot; label=&quot;Favorite&quot; />
</MTooltip>
<MTooltip text=&quot;Below&quot; placement=&quot;bottom&quot; caret>
  <MIconButton icon=&quot;arrow_downward&quot; label=&quot;Below&quot; />
</MTooltip>
<MTooltip text=&quot;Start&quot; placement=&quot;start&quot; caret>
  <MIconButton icon=&quot;first_page&quot; label=&quot;Start&quot; />
</MTooltip>
<MTooltip text=&quot;End&quot; placement=&quot;end&quot; caret>
  <MIconButton icon=&quot;last_page&quot; label=&quot;End&quot; />
</MTooltip>
<MTooltip text=&quot;Bigger caret&quot; :caret=&quot;{ width: 24, height: 12 }&quot;>
  <MIconButton icon=&quot;info&quot; label=&quot;Bigger caret&quot; />
</MTooltip>
<MTooltip text=&quot;Pinned&quot; rich caret>
  <template #content>A rich tooltip with a caret; its shadow follows the caret too.</template>
  <MButton variant=&quot;outlined&quot;>Rich</MButton>
</MTooltip>`"
      :script="`import { MTooltip, MButton, MIconButton } from '@m3ui-vue/m3ui-vue'`"
    >
      <MTooltip text="Add to favorites" caret>
        <MIconButton icon="favorite" label="Favorite" />
      </MTooltip>
      <MTooltip text="Below" placement="bottom" caret>
        <MIconButton icon="arrow_downward" label="Below" />
      </MTooltip>
      <MTooltip text="Start" placement="start" caret>
        <MIconButton icon="first_page" label="Start" />
      </MTooltip>
      <MTooltip text="End" placement="end" caret>
        <MIconButton icon="last_page" label="End" />
      </MTooltip>
      <MTooltip text="Bigger caret" :caret="{ width: 24, height: 12 }">
        <MIconButton icon="info" label="Bigger caret" />
      </MTooltip>
      <MTooltip text="Pinned" rich caret>
        <template #content>A rich tooltip with a caret; its shadow follows the caret too.</template>
        <MButton variant="outlined">Rich</MButton>
      </MTooltip>
    </ComponentDemo>

    <ComponentDemo
      title="Delay"
      description="Control how long the trigger must be hovered/focused before the tooltip appears."
      :code="`<MTooltip text=&quot;Instant&quot; :delay=&quot;0&quot;>
  <MButton variant=&quot;outlined&quot;>No delay</MButton>
</MTooltip>
<MTooltip text=&quot;Default 600ms&quot;>
  <MButton variant=&quot;outlined&quot;>Default</MButton>
</MTooltip>
<MTooltip text=&quot;Slow, 1200ms&quot; :delay=&quot;1200&quot;>
  <MButton variant=&quot;outlined&quot;>Slow</MButton>
</MTooltip>`"
      :script="`import { MTooltip, MButton } from '@m3ui-vue/m3ui-vue'`"
    >
      <MTooltip text="Instant" :delay="0">
        <MButton variant="outlined">No delay</MButton>
      </MTooltip>
      <MTooltip text="Default 600ms">
        <MButton variant="outlined">Default</MButton>
      </MTooltip>
      <MTooltip text="Slow, 1200ms" :delay="1200">
        <MButton variant="outlined">Slow</MButton>
      </MTooltip>
    </ComponentDemo>

    <ComponentDemo
      title="Rich Tooltip"
      description="Rich tooltips support custom content, a title, and action buttons. The tooltip stays open when you hover over it."
      :code="`<div class=&quot;flex flex-wrap gap-4&quot;>
  <MTooltip text=&quot;File details&quot; rich placement=&quot;top&quot;>
    <MButton variant=&quot;outlined&quot;>Top</MButton>
    <template #content>
      This file was last modified on June 23, 2026. It contains 3 pages and weighs 2.4 MB.
    </template>
    <template #actions>
      <MButton variant=&quot;text&quot;>Open</MButton>
      <MButton variant=&quot;text&quot;>Share</MButton>
    </template>
  </MTooltip>

  <MTooltip text=&quot;Storage info&quot; rich placement=&quot;bottom&quot;>
    <MButton variant=&quot;outlined&quot;>Bottom</MButton>
    <template #content>
      You are using 14.2 GB of 15 GB. Consider upgrading your plan for more storage.
    </template>
    <template #actions>
      <MButton variant=&quot;text&quot;>Upgrade</MButton>
    </template>
  </MTooltip>

  <MTooltip text=&quot;User profile&quot; rich placement=&quot;left&quot;>
    <MButton variant=&quot;outlined&quot;>Left</MButton>
    <template #content>
      Fadel — Software Engineer. Last active 2 minutes ago.
    </template>
    <template #actions>
      <MButton variant=&quot;text&quot;>View profile</MButton>
    </template>
  </MTooltip>

  <MTooltip text=&quot;Notifications&quot; rich placement=&quot;right&quot;>
    <MButton variant=&quot;outlined&quot;>Right</MButton>
    <template #content>
      You have 3 unread notifications and 1 pending invitation.
    </template>
    <template #actions>
      <MButton variant=&quot;text&quot;>View all</MButton>
      <MButton variant=&quot;text&quot;>Dismiss</MButton>
    </template>
  </MTooltip>
</div>`"
      :script="`import { MTooltip, MButton } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="flex flex-wrap gap-4">
        <MTooltip text="File details" rich placement="top">
          <MButton variant="outlined">Top</MButton>
          <template #content>
            This file was last modified on June 23, 2026. It contains 3 pages and weighs 2.4 MB.
          </template>
          <template #actions>
            <MButton variant="text">Open</MButton>
            <MButton variant="text">Share</MButton>
          </template>
        </MTooltip>

        <MTooltip text="Storage info" rich placement="bottom">
          <MButton variant="outlined">Bottom</MButton>
          <template #content>
            You are using 14.2 GB of 15 GB. Consider upgrading your plan for more storage.
          </template>
          <template #actions>
            <MButton variant="text">Upgrade</MButton>
          </template>
        </MTooltip>

        <MTooltip text="User profile" rich placement="left">
          <MButton variant="outlined">Left</MButton>
          <template #content>
            Fadel — Software Engineer. Last active 2 minutes ago.
          </template>
          <template #actions>
            <MButton variant="text">View profile</MButton>
          </template>
        </MTooltip>

        <MTooltip text="Notifications" rich placement="right">
          <MButton variant="outlined">Right</MButton>
          <template #content>
            You have 3 unread notifications and 1 pending invitation.
          </template>
          <template #actions>
            <MButton variant="text">View all</MButton>
            <MButton variant="text">Dismiss</MButton>
          </template>
        </MTooltip>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Rich Tooltip — Content only"
      description="Rich tooltip without title or actions — just detailed info the user can read at their own pace."
      :code="`<div class=&quot;flex flex-wrap gap-4&quot;>
  <MTooltip rich placement=&quot;top&quot;>
    <MIconButton icon=&quot;help&quot; label=&quot;Help&quot; />
    <template #content>
      Click to open the help center with guides and FAQs.
    </template>
  </MTooltip>

  <MTooltip rich placement=&quot;bottom&quot;>
    <MIconButton icon=&quot;settings&quot; label=&quot;Settings&quot; />
    <template #content>
      Configure your account preferences, theme, and notification settings.
    </template>
  </MTooltip>
</div>`"
      :script="`import { MTooltip, MIconButton } from '@m3ui-vue/m3ui-vue'`"
    >
      <div class="flex flex-wrap gap-4">
        <MTooltip rich placement="top">
          <MIconButton icon="help" label="Help" />
          <template #content>
            Click to open the help center with guides and FAQs.
          </template>
        </MTooltip>

        <MTooltip rich placement="bottom">
          <MIconButton icon="settings" label="Settings" />
          <template #content>
            Configure your account preferences, theme, and notification settings.
          </template>
        </MTooltip>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Manual control"
      description="Compose's TooltipState: a template ref exposes show() and dismiss() (a non-persistent tooltip shown from code hides itself after 1.5s), and v-model holds whether it's shown. persistent keeps it up until a click outside, Escape or code hides it; userInput=false leaves it to code alone, e.g. for an onboarding hint."
      :code="`<template>
  <div class=&quot;flex flex-wrap items-center gap-4&quot;>
    <MTooltip ref=&quot;tip&quot; text=&quot;Shown from code&quot;>
      <MIconButton icon=&quot;bookmark&quot; label=&quot;Bookmark&quot; />
    </MTooltip>
    <MButton variant=&quot;text&quot; @click=&quot;tip?.show()&quot;>show()</MButton>

    <MTooltip v-model=&quot;open&quot; text=&quot;New: save searches&quot; rich persistent>
      <MButton variant=&quot;outlined&quot;>Persistent</MButton>
      <template #content>Stays until you click outside it.</template>
      <template #actions><MButton variant=&quot;text&quot; @click=&quot;open = false&quot;>Got it</MButton></template>
    </MTooltip>
    <MButton variant=&quot;text&quot; @click=&quot;open = !open&quot;>Toggle v-model ({{ open }})</MButton>

    <MTooltip v-model=&quot;hint&quot; text=&quot;Only code opens me&quot; :user-input=&quot;false&quot; persistent>
      <MButton variant=&quot;outlined&quot;>Hover does nothing</MButton>
    </MTooltip>
    <MButton variant=&quot;text&quot; @click=&quot;hint = !hint&quot;>Toggle hint</MButton>
  </div>
</template>`"
      :script="`import { ref } from 'vue'
import { MTooltip, MButton, MIconButton } from '@m3ui-vue/m3ui-vue'

const tip = ref<InstanceType<typeof MTooltip>>()
const open = ref(false)
const hint = ref(false)`"
    >
      <div class="flex flex-wrap items-center gap-4">
        <MTooltip ref="manualTip" text="Shown from code">
          <MIconButton icon="bookmark" label="Bookmark" />
        </MTooltip>
        <MButton variant="text" @click="manualTip?.show()">show()</MButton>

        <MTooltip v-model="tipOpen" text="New: save searches" rich persistent>
          <MButton variant="outlined">Persistent</MButton>
          <template #content>Stays until you click outside it.</template>
          <template #actions><MButton variant="text" @click="tipOpen = false">Got it</MButton></template>
        </MTooltip>
        <MButton variant="text" @click="tipOpen = !tipOpen">Toggle v-model ({{ tipOpen }})</MButton>

        <MTooltip v-model="codeOnlyOpen" text="Only code opens me" :user-input="false" persistent>
          <MButton variant="outlined">Hover does nothing</MButton>
        </MTooltip>
        <MButton variant="text" @click="codeOnlyOpen = !codeOnlyOpen">Toggle hint</MButton>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="tooltipProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="tooltipEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Exposed</h3>
    <PropsTable :props="tooltipExposed" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="tooltipSlots" />

    <ComponentPager current="MTooltip" />
  </div>
</template>
