<script setup lang="ts">
import { computed, ref } from 'vue'
import { MCartItem } from '@m3ui-vue/m3ui-vue'
import ComponentDemo from '@/components/ComponentDemo.vue'
import PropsTable from '@/components/PropsTable.vue'
import EventsTable from '@/components/EventsTable.vue'
import SlotsTable from '@/components/SlotsTable.vue'
import ComponentPager from '@/components/ComponentPager.vue'
import PageHeader from '@/components/PageHeader.vue'
import type { PropDef } from '@/components/PropsTable.vue'
import type { EventDef } from '@/components/EventsTable.vue'
import type { SlotDef } from '@/components/SlotsTable.vue'
import { demoProducts } from '@/components/demos/commerceData'

const lines = ref([
  { id: 'mug', options: ['350 ml', 'Clay'], qty: 2 },
  { id: 'plant', options: ['M', 'Terracotta'], qty: 1 },
  { id: 'speaker', options: 'Coral', qty: 1 },
])
const later = ref<string[]>([])
const product = (id: string) => demoProducts.find((p) => p.id === id)!
function remove(id: string) {
  lines.value = lines.value.filter((l) => l.id !== id)
}
function saveForLater(id: string) {
  later.value.push(product(id).title)
  remove(id)
}

const props: PropDef[] = [
  { name: "title", type: "string", description: "Required. The product's name" },
  { name: "image / imageAlt", type: "string", description: "The thumbnail" },
  { name: "options", type: "string | string[]", description: "The chosen options: a line, or a list joined with \" · \"" },
  { name: "price", type: "number", description: "Required. The unit price" },
  { name: "compareAt", type: "number", description: "The unit price before a discount: the line's previous total is struck through" },
  { name: "quantity", type: "number", description: "Required. v-model:quantity" },
  { name: "min / max / step", type: "number", default: "1 / – / 1", description: "The stepper's limits (max: the stock)" },
  { name: "currency", type: "string", default: "app default", description: "ISO 4217 code" },
  { name: "to", type: "string | RouteLocation", description: "The name links to the product" },
  { name: "readonly", type: "boolean", default: "false", description: "The quantity as text, no stepper or remove: an order review" },
  { name: "removable", type: "boolean", default: "true", description: "The × remove button" },
  { name: "saveForLater", type: "boolean", default: "false", description: "A Save for later button" },
  { name: "pending", type: "boolean", default: "false", description: "Dims the line and disables it while a change is being saved" },
]
const events: EventDef[] = [
  { name: "update:quantity", payload: "number", description: "The stepper changed the quantity" },
  { name: "remove", description: "The ×, or the stepper's delete at the minimum" },
  { name: "save-for-later", description: "Save for later was pressed" },
]
const slots: SlotDef[] = [
  { name: "media", description: "Replaces the thumbnail" },
  { name: "title", description: "The name", scope: "{ title }" },
  { name: "default", description: "Below the options: a stock or delivery note" },
  { name: "actions", description: "More actions next to Save for later" },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MCartItem</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A line of a cart: the thumbnail, the name and chosen options ("M · Blue"), a quantity stepper, and the line's
        total, which rolls to its new amount as the quantity changes, with the unit price below when there are several.
        A remove button and an optional "Save for later"; <code>readonly</code> shows the quantity as text, for an order
        review. Put it in your own list. Not an M3 spec component.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A Cart"
      description="Change a quantity and its total rolls; the stepper's delete at 1, or the ×, removes the line. A sale price shows the line's previous total struck through."
      :code="`<div class=&quot;w-full max-w-lg&quot;>
  <ul class=&quot;flex flex-col divide-y divide-outline-variant&quot;>
    <li v-for=&quot;l in lines&quot; :key=&quot;l.id&quot; class=&quot;py-3&quot;>
      <MCartItem
        v-model:quantity=&quot;l.qty&quot;
        :title=&quot;product(l.id).title&quot;
        :image=&quot;product(l.id).image&quot;
        :options=&quot;l.options&quot;
        :price=&quot;product(l.id).price&quot;
        :compare-at=&quot;product(l.id).compareAt&quot;
        :max=&quot;product(l.id).stock&quot;
        currency=&quot;USD&quot;
        save-for-later
        @remove=&quot;remove(l.id)&quot;
        @save-for-later=&quot;saveForLater(l.id)&quot;
      />
    </li>
  </ul>
  <p v-if=&quot;later.length&quot; class=&quot;mt-2 text-body-small text-on-surface-variant&quot;>Saved for later: {{ later.join(', ') }}</p>
</div>`"
      :script="`import { ref } from 'vue'
import { MCartItem } from '@m3ui-vue/m3ui-vue'
import { products } from './products'

const lines = ref([
  { id: 'mug', options: ['350 ml', 'Clay'], qty: 2 },
  { id: 'plant', options: ['M', 'Terracotta'], qty: 1 },
  { id: 'speaker', options: 'Coral', qty: 1 },
])
const product = (id: string) => products.find((p) => p.id === id)!
function remove(id: string) {
  lines.value = lines.value.filter((l) => l.id !== id)
}`"
    >
      <div class="w-full max-w-lg">
        <ul class="flex flex-col divide-y divide-outline-variant">
          <li v-for="l in lines" :key="l.id" class="py-3">
            <MCartItem
              v-model:quantity="l.qty"
              :title="product(l.id).title"
              :image="product(l.id).image"
              :options="l.options"
              :price="product(l.id).price"
              :compare-at="product(l.id).compareAt"
              :max="product(l.id).stock"
              currency="USD"
              save-for-later
              @remove="remove(l.id)"
              @save-for-later="saveForLater(l.id)"
            />
          </li>
        </ul>
        <p v-if="later.length" class="mt-2 text-body-small text-on-surface-variant">Saved for later: {{ later.join(', ') }}</p>
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Order Review"
      description="readonly shows the quantity as text, without the stepper or the remove button: the last step of a checkout, or an order's page."
      :code="`<ul class=&quot;flex w-full max-w-lg flex-col gap-3&quot;>
  <li><MCartItem readonly :title=&quot;demoProducts[0]!.title&quot; :image=&quot;demoProducts[0]!.image&quot; options=&quot;350 ml · Clay&quot; :price=&quot;18&quot; :quantity=&quot;2&quot; currency=&quot;USD&quot; /></li>
  <li><MCartItem readonly :title=&quot;demoProducts[2]!.title&quot; :image=&quot;demoProducts[2]!.image&quot; options=&quot;Butter&quot; :price=&quot;89&quot; :quantity=&quot;1&quot; currency=&quot;USD&quot; /></li>
</ul>`"
    >
      <ul class="flex w-full max-w-lg flex-col gap-3">
        <li><MCartItem readonly :title="demoProducts[0]!.title" :image="demoProducts[0]!.image" options="350 ml · Clay" :price="18" :quantity="2" currency="USD" /></li>
        <li><MCartItem readonly :title="demoProducts[2]!.title" :image="demoProducts[2]!.image" options="Butter" :price="89" :quantity="1" currency="USD" /></li>
      </ul>
    </ComponentDemo>

    <h3 class="mt-6 mb-3 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MCartItem" />
  </div>
</template>
