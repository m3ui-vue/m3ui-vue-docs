<script setup lang="ts">
import { MSplitButton } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import TypesTable from '@/components/TypesTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { TypeDef } from '@/components/TypesTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const splitButtonProps: PropDef[] = [
  { name: 'label', type: 'string', description: 'Main button label (or its content in the #leading slot)' },
  { name: 'icon', type: 'string', description: 'Main button icon' },
  { name: 'variant', type: "'filled' | 'tonal' | 'outlined' | 'elevated'", default: "'tonal'", description: 'Visual style' },
  { name: 'color', type: "'primary' | 'secondary' | 'tertiary'", default: "'primary'", description: 'Color scheme' },
  { name: 'size', type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'", default: "'sm'", description: 'Button size' },
  { name: 'disabled', type: 'boolean', default: 'false', description: 'Disables both parts' },
  { name: 'items', type: 'SplitButtonItem[]', description: 'Dropdown menu items — see the type below' },
  { name: 'rippleColor', type: 'string', description: "Any CSS color for the press ripple; defaults to the button's content color. Same ripple as the v-ripple directive" },
  { name: 'trailingAction', type: 'boolean', default: 'false', description: "The trailing button is a plain action of its own (Compose's TrailingButton(onClick)): it emits trailing-click, opens no menu and never turns into the checked circle. Give it a trailing-label" },
  { name: 'trailingIcon', type: 'string', default: "'arrow_drop_down'", description: "The trailing button's icon (it turns over while the menu is open)" },
  { name: 'trailingLabel', type: 'string', description: "The trailing button's accessible name; the locale's Menu by default" },
]

const splitButtonSlots: SlotDef[] = [
  { name: '#menu', scope: '{ close: () => void }', description: 'Custom dropdown content. Used instead of items. Call close() to dismiss.' },
  { name: '#leading', description: "The leading button's content instead of icon and label: an avatar, two lines, anything (Compose's SplitButtonLayout takes any leading button)" },
  { name: '#trailing', scope: '{ open: boolean }', description: "The trailing button's content instead of the arrow. It's still centered optically against the asymmetric shape" },
]

const splitButtonEvents = [
  { name: 'click', payload: 'MouseEvent', description: 'Emitted when the main (left) button is clicked' },
  { name: 'trailing-click', payload: 'MouseEvent', description: 'Emitted when the trailing button is clicked (with trailing-action, its only effect)' },
]

const splitButtonTypes: TypeDef[] = [
  {
    name: 'SplitButtonItem',
    fields: [
      { name: 'label', type: 'string', required: true, description: 'Menu item text' },
      { name: 'icon', type: 'string', description: 'Material Symbol icon name' },
      { name: 'disabled', type: 'boolean', description: 'Disables the item' },
      { name: 'onClick', type: '() => void', description: 'Click handler' },
    ],
  },
]

const splitItems = [
  { label: 'Schedule send', icon: 'schedule_send', onClick: () => {} },
  { label: 'Save draft', icon: 'drafts', onClick: () => {} },
  { label: 'Discard', icon: 'delete', onClick: () => {} },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MSplitButton</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A button split into a main action and a dropdown toggle — click the main part for the primary action, the
        arrow for alternatives. As in Compose, the arrow sits a little toward the flatter inner side so it looks
        centered in the asymmetric shape, and moves back to the middle as the corners open.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Split Button"
      description="Click the main part for the primary action, the arrow for alternatives."
      :code="`<div class=&quot;flex flex-wrap items-center gap-4&quot;>
  <MSplitButton label=&quot;Send&quot; icon=&quot;send&quot; variant=&quot;filled&quot; :items=&quot;splitItems&quot; />
  <MSplitButton label=&quot;Save&quot; icon=&quot;save&quot; variant=&quot;tonal&quot; :items=&quot;splitItems&quot; />
  <MSplitButton label=&quot;Export&quot; icon=&quot;download&quot; variant=&quot;outlined&quot; :items=&quot;splitItems&quot; />
  <MSplitButton label=&quot;Share&quot; icon=&quot;share&quot; variant=&quot;elevated&quot; :items=&quot;splitItems&quot; />
</div>`"
      :script="`import { MSplitButton } from '@m3ui-vue/m3ui-vue'

const splitItems = [
  { label: 'Schedule send', icon: 'schedule_send', onClick: () => {} },
  { label: 'Save draft', icon: 'drafts', onClick: () => {} },
  { label: 'Discard', icon: 'delete', onClick: () => {} },
]`"
    >
      <div class="flex flex-wrap items-center gap-4">
        <MSplitButton label="Send" icon="send" variant="filled" :items="splitItems" />
        <MSplitButton label="Save" icon="save" variant="tonal" :items="splitItems" />
        <MSplitButton label="Export" icon="download" variant="outlined" :items="splitItems" />
        <MSplitButton label="Share" icon="share" variant="elevated" :items="splitItems" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Colors"
      description="Available in primary, secondary, and tertiary color schemes."
      :code="`<div class=&quot;flex flex-wrap items-center gap-4&quot;>
  <MSplitButton label=&quot;Primary&quot; icon=&quot;send&quot; color=&quot;primary&quot; :items=&quot;items&quot; />
  <MSplitButton label=&quot;Secondary&quot; icon=&quot;send&quot; color=&quot;secondary&quot; :items=&quot;items&quot; />
  <MSplitButton label=&quot;Tertiary&quot; icon=&quot;send&quot; color=&quot;tertiary&quot; :items=&quot;items&quot; />
</div>`"
      :script="`import { MSplitButton } from '@m3ui-vue/m3ui-vue'

const items = [
  { label: 'Schedule send', icon: 'schedule_send', onClick: () => {} },
  { label: 'Save draft', icon: 'drafts', onClick: () => {} },
  { label: 'Discard', icon: 'delete', onClick: () => {} },
]`"
    >
      <div class="flex flex-wrap items-center gap-4">
        <MSplitButton label="Primary" icon="send" color="primary" :items="splitItems" />
        <MSplitButton label="Secondary" icon="send" color="secondary" :items="splitItems" />
        <MSplitButton label="Tertiary" icon="send" color="tertiary" :items="splitItems" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Custom Menu"
      description="Use the menu slot for fully custom dropdown content instead of items."
      :code="`<div class=&quot;flex flex-wrap items-center gap-4&quot;>
  <MSplitButton label=&quot;Actions&quot; icon=&quot;bolt&quot; variant=&quot;tonal&quot;>
    <template #menu=&quot;{ close }&quot;>
      <div class=&quot;w-56 overflow-hidden rounded-xl bg-surface-container py-2 shadow-elevation-2&quot;>
        <button
          v-for=&quot;item in ['Copy link', 'Duplicate', 'Move to folder', 'Archive']&quot;
          :key=&quot;item&quot;
          type=&quot;button&quot;
          class=&quot;flex w-full cursor-pointer items-center px-4 py-2.5 text-start text-body-medium text-on-surface transition-colors hover:bg-on-surface/8&quot;
          @click=&quot;close()&quot;
        >
          {{ item }}
        </button>
      </div>
    </template>
  </MSplitButton>
</div>`"
    >
      <div class="flex flex-wrap items-center gap-4">
        <MSplitButton label="Actions" icon="bolt" variant="tonal">
          <template #menu="{ close }">
            <div class="w-56 overflow-hidden rounded-xl bg-surface-container py-2 shadow-elevation-2">
              <button
                v-for="item in ['Copy link', 'Duplicate', 'Move to folder', 'Archive']"
                :key="item"
                type="button"
                class="flex w-full cursor-pointer items-center px-4 py-2.5 text-start text-body-medium text-on-surface transition-colors hover:bg-on-surface/8"
                @click="close()"
              >
                {{ item }}
              </button>
            </div>
          </template>
        </MSplitButton>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Sizes"
      description="Five sizes matching MButton. Hover or press either half and its inner corners open up (M3 Expressive's shape morph, larger on each size); the open arrow becomes a circle."
      :code="`<div class=&quot;flex flex-col items-start gap-3&quot;>
  <MSplitButton label=&quot;XS&quot; icon=&quot;send&quot; size=&quot;xs&quot; :items=&quot;items&quot; />
  <MSplitButton label=&quot;SM&quot; icon=&quot;send&quot; size=&quot;sm&quot; :items=&quot;items&quot; />
  <MSplitButton label=&quot;MD&quot; icon=&quot;send&quot; size=&quot;md&quot; :items=&quot;items&quot; />
  <MSplitButton label=&quot;LG&quot; icon=&quot;send&quot; size=&quot;lg&quot; :items=&quot;items&quot; />
  <MSplitButton label=&quot;XL&quot; icon=&quot;send&quot; size=&quot;xl&quot; :items=&quot;items&quot; />
</div>`"
      :script="`import { MSplitButton } from '@m3ui-vue/m3ui-vue'

const items = [
  { label: 'Schedule send', icon: 'schedule_send', onClick: () => {} },
  { label: 'Save draft', icon: 'drafts', onClick: () => {} },
  { label: 'Discard', icon: 'delete', onClick: () => {} },
]`"
    >
      <div class="flex flex-col items-start gap-3">
        <MSplitButton label="XS" icon="send" size="xs" :items="splitItems" />
        <MSplitButton label="SM" icon="send" size="sm" :items="splitItems" />
        <MSplitButton label="MD" icon="send" size="md" :items="splitItems" />
        <MSplitButton label="LG" icon="send" size="lg" :items="splitItems" />
        <MSplitButton label="XL" icon="send" size="xl" :items="splitItems" />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Trailing action and custom content"
      description="With trailing-action the trailing button does something of its own instead of opening a menu (Compose's TrailingButton(onClick)). The #leading and #trailing slots take any content."
      :code="`<div class=&quot;flex flex-wrap items-center gap-4&quot;>
  <MSplitButton label=&quot;Play&quot; icon=&quot;play_arrow&quot; trailing-action trailing-icon=&quot;shuffle&quot; trailing-label=&quot;Shuffle&quot; />
  <MSplitButton variant=&quot;filled&quot; :items=&quot;items&quot;>
    <template #leading>
      <span class=&quot;flex size-6 items-center justify-center rounded-full bg-tertiary text-label-small text-on-tertiary&quot;>A</span>
      Send to Ana
    </template>
  </MSplitButton>
</div>`"
      :script="`import { MSplitButton } from '@m3ui-vue/m3ui-vue'

const items = [
  { label: 'Schedule send', icon: 'schedule_send', onClick: () => {} },
  { label: 'Save draft', icon: 'drafts', onClick: () => {} },
  { label: 'Discard', icon: 'delete', onClick: () => {} },
]`"
    >
      <div class="flex flex-wrap items-center gap-4">
        <MSplitButton label="Play" icon="play_arrow" trailing-action trailing-icon="shuffle" trailing-label="Shuffle" />
        <MSplitButton variant="filled" :items="splitItems">
          <template #leading>
            <span class="flex size-6 items-center justify-center rounded-full bg-tertiary text-label-small text-on-tertiary">A</span>
            Send to Ana
          </template>
        </MSplitButton>
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="splitButtonProps" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="splitButtonEvents" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="splitButtonSlots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Types</h3>
    <TypesTable :types="splitButtonTypes" />

    <ComponentPager current="MSplitButton" />
  </div>
</template>
