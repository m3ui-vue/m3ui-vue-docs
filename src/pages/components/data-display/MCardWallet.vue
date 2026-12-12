<script setup lang="ts">
import { computed, ref } from 'vue'
import { MCardWallet, MSegmentedButton } from '@m3ui-vue/m3ui-vue'
import type { WalletCard } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import PageHeader from '@/components/PageHeader.vue'

const cards: WalletCard[] = [
  { id: 'personal', number: '4242424242424242', holder: 'Maya Chen', expiry: '04/29', label: 'Personal' },
  { id: 'travel', number: '378282246310005', holder: 'Maya Chen', expiry: '11/27', label: 'Travel' },
  { id: 'work', brand: 'mastercard', last4: '4444', holder: 'Maya Chen', expiry: '08/28', label: 'Work' },
  { id: 'savings', brand: 'discover', last4: '1117', holder: 'Maya Chen', expiry: '02/30', label: 'Savings' },
]
const selected = ref<string | number>('personal')
const flipped = ref(false)
const current = computed(() => cards.find((c) => c.id === selected.value))

const layout = ref<'stack' | 'carousel'>('carousel')
const team: WalletCard[] = [
  { id: 1, brand: 'visa', last4: '0005', holder: 'Design team', expiry: '09/28', color: 'tertiary', shape: 'Clover8Leaf' },
  { id: 2, brand: 'mastercard', last4: '5100', holder: 'Engineering', expiry: '01/29', color: 'primary', shape: 'Sunny' },
  { id: 3, brand: 'amex', last4: '8431', holder: 'Sales', expiry: '06/27', color: 'secondary', shape: 'Puffy' },
]
const teamCard = ref<string | number>(2)

const props: PropDef[] = [
  { name: 'cards', type: 'WalletCard[]', description: '{ id, number?, last4?, brand?, holder?, expiry?, label?, color?, shape? }. Only the last four digits are shown; the network is detected from number when brand is left out. color is a key role (drawn as its tonal container) or any role or CSS color; shape is an M3 expressive shape' },
  { name: 'modelValue', type: 'string | number | null', default: 'first card', description: "The selected card's id (v-model)" },
  { name: 'flipped', type: 'boolean', default: 'false', description: 'The front card shows its back (v-model:flipped)' },
  { name: 'layout', type: "'stack' | 'carousel'", default: "'stack'", description: 'The others peeking out behind the front card, or side by side with the neighbors at the edges' },
  { name: 'flippable', type: 'boolean', default: 'true', description: 'Tapping the front card (or Enter / Space) turns it over' },
  { name: 'indicators', type: 'boolean', default: 'true', description: 'Dots under the cards' },
  { name: 'label', type: 'string', default: '"Payment cards"', description: 'Accessible name of the group' },
]

const slots: SlotDef[] = [
  { name: 'brand', description: "A card's network wordmark, e.g. a logo", scope: '{ card, brand, name }' },
  { name: 'front', description: "A card's whole front", scope: '{ card, selected, brand, masked }' },
  { name: 'back', description: 'The back of a card', scope: '{ card }' },
]

const events: EventDef[] = [
  { name: 'update:modelValue', payload: 'string | number', description: "The selected card's id" },
  { name: 'update:flipped', payload: 'boolean', description: 'The front card turned over or back' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MCardWallet</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A wallet of payment cards, like Google Wallet or a banking app's cards screen. The selected card sits in front of
        a stack (or a carousel); swipe sideways to go through them and they spring into place. Each card shows its
        network, the last four digits, the holder and the expiry on a tonal color, with an M3 expressive shape that
        blooms when the card comes to the front. Tap the front card to turn it over. Arrow keys move between cards,
        Enter turns one over.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Your cards"
      description="Swipe the stack (or drag it with the mouse), tap a dot, or tap the front card to see its back."
      :code="`<MCardWallet v-model=&quot;selected&quot; v-model:flipped=&quot;flipped&quot; :cards=&quot;cards&quot; class=&quot;w-full&quot; />
<p>{{ current?.label }} card selected{{ flipped ? ', showing its back' : '' }}</p>`"
      :script="`import { computed, ref } from 'vue'
import { MCardWallet } from '@m3ui-vue/m3ui-vue'
import type { WalletCard } from '@m3ui-vue/m3ui-vue'

const cards: WalletCard[] = [
  { id: 'personal', number: '4242424242424242', holder: 'Maya Chen', expiry: '04/29', label: 'Personal' },
  { id: 'travel', number: '378282246310005', holder: 'Maya Chen', expiry: '11/27', label: 'Travel' },
  { id: 'work', brand: 'mastercard', last4: '4444', holder: 'Maya Chen', expiry: '08/28', label: 'Work' },
  { id: 'savings', brand: 'discover', last4: '1117', holder: 'Maya Chen', expiry: '02/30', label: 'Savings' },
]
const selected = ref<string | number>('personal')
const flipped = ref(false)
const current = computed(() => cards.find((c) => c.id === selected.value))`"
    >
      <div class="flex w-full flex-col items-center gap-3">
        <MCardWallet v-model="selected" v-model:flipped="flipped" :cards="cards" class="w-full" />
        <p class="text-body-medium text-on-surface-variant">{{ current?.label }} card selected{{ flipped ? ', showing its back' : '' }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Carousel, colors and shapes"
      description="layout=&quot;carousel&quot; lays the cards side by side. Each card picks its tonal color and expressive shape."
      :code="`<MSegmentedButton v-model=&quot;layout&quot; :options=&quot;[{ value: 'carousel', label: 'Carousel' }, { value: 'stack', label: 'Stack' }]&quot; />
<MCardWallet v-model=&quot;teamCard&quot; :cards=&quot;team&quot; :layout=&quot;layout&quot; class=&quot;w-full&quot; />`"
      :script="`import { ref } from 'vue'
import { MCardWallet, MSegmentedButton } from '@m3ui-vue/m3ui-vue'
import type { WalletCard } from '@m3ui-vue/m3ui-vue'

const layout = ref<'stack' | 'carousel'>('carousel')
const team: WalletCard[] = [
  { id: 1, brand: 'visa', last4: '0005', holder: 'Design team', expiry: '09/28', color: 'tertiary', shape: 'Clover8Leaf' },
  { id: 2, brand: 'mastercard', last4: '5100', holder: 'Engineering', expiry: '01/29', color: 'primary', shape: 'Sunny' },
  { id: 3, brand: 'amex', last4: '8431', holder: 'Sales', expiry: '06/27', color: 'secondary', shape: 'Puffy' },
]
const teamCard = ref<string | number>(2)`"
    >
      <div class="flex w-full flex-col items-center gap-4">
        <MSegmentedButton v-model="layout" :options="[{ value: 'carousel', label: 'Carousel' }, { value: 'stack', label: 'Stack' }]" />
        <MCardWallet v-model="teamCard" :cards="team" :layout="layout" class="w-full" />
      </div>
    </ComponentDemo>

    <h3 class="mb-3 mt-6 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <h3 class="mb-3 mt-6 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />

    <ComponentPager current="MCardWallet" />
  </div>
</template>
