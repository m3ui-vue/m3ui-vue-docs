<script setup lang="ts">
import { computed, ref } from 'vue'
import { MProductCard } from '@m3ui-vue/m3ui-vue'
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

// Every product bound from the start: 0 shows the add button (an unset quantity would only emit add)
const cart = ref<Record<string, number>>(Object.fromEntries(demoProducts.map((p) => [p.id, p.id === 'lamp' ? 1 : 0])))
const favorites = ref<Record<string, boolean>>(Object.fromEntries(demoProducts.map((p) => [p.id, p.id === 'tote'])))
const loading = ref(true)
const opened = ref('')

const props: PropDef[] = [
  { name: "title", type: "string", description: "Required. The product's name" },
  { name: "brand", type: "string", description: "A line above the name: brand or category" },
  { name: "description", type: "string", description: "Up to two lines below the name" },
  { name: "image / imageAlt", type: "string", description: "The picture (alt defaults to the title)" },
  { name: "hoverImage", type: "string", description: "A second picture shown while hovered" },
  { name: "aspect", type: "string | number", default: "1", description: "The picture's CSS aspect-ratio: 1, '4 / 5', '400 / 330'" },
  { name: "price / compareAt / discount / unit / currency", type: "MPrice props", description: "The price, drawn with MPrice (currency: the app default when unset)" },
  { name: "rating / reviews", type: "number", description: "Stars out of 5, read-only, and how many reviews" },
  { name: "badges", type: "(string | { label, color? })[]", default: "[]", description: "Labels over the picture; color is an M3 role: primary, secondary, tertiary, error" },
  { name: "soldOut", type: "boolean", default: "false", description: "The picture dims, a Sold out label shows, the add button is disabled" },
  { name: "quantity", type: "number", description: "How many are in the cart (v-model:quantity): 0 shows the add button, more the stepper. Unbound, the button only emits add" },
  { name: "max", type: "number", description: "The most the stepper allows (the stock)" },
  { name: "favorite", type: "boolean", description: "In the favorites (v-model:favorite). Unbound, no favorite button" },
  { name: "to", type: "string | RouteLocation", description: "Opens the product: the whole card is the link (RouterLink with vue-router)" },
  { name: "clickable", type: "boolean", default: "false", description: "Without to, the whole card emits open" },
  { name: "variant", type: "'plain' | 'filled' | 'outlined' | 'elevated'", default: "'plain'", description: "plain: the picture and the text, no container; else an M3 card" },
  { name: "layout", type: "'vertical' | 'horizontal'", default: "'vertical'", description: "horizontal: the picture at the start" },
  { name: "loading", type: "boolean", default: "false", description: "Placeholders in the card's shape" },
]
const events: EventDef[] = [
  { name: "add", description: "The add button was pressed (with v-model:quantity the quantity also goes to 1)" },
  { name: "remove", description: "The stepper's delete was pressed at 1 (the quantity also goes to 0)" },
  { name: "open", payload: "MouseEvent", description: "The card was clicked (clickable)" },
  { name: "update:quantity / update:favorite", payload: "number / boolean", description: "v-model" },
]
const slots: SlotDef[] = [
  { name: "media", description: "Replaces the picture (a carousel, a video)", scope: "{ soldOut }" },
  { name: "badges", description: "More badges over the picture" },
  { name: "title", description: "The name", scope: "{ title }" },
  { name: "default", description: "Below the rating, above the price: swatches, a delivery note" },
  { name: "price", description: "Replaces the price" },
  { name: "actions", description: "Replaces the cart button and stepper", scope: "{ quantity, add, soldOut }" },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MProductCard</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        A product in a shop grid or a list: its picture (a second one on hover), badges, brand, name, rating, the price
        with the previous one and the discount, a favorite toggle, and an add-to-cart button that turns into a quantity
        stepper once the product is in the cart. With <code>to</code> (or <code>clickable</code>) the whole card opens
        the product while its buttons keep working. Not an M3 spec component: a plain picture-and-text layout by
        default, or an M3 card, with MPrice, MRating and MQuantityStepper.
      </p>
    </PageHeader>

    <ComponentDemo
      title="A Shop Grid"
      description="Hover a card for its second picture. The add button turns into a stepper bound to v-model:quantity, and its delete at 1 takes the product out again. A sold-out product dims and can't be added."
      flush
      :code="`<div class=&quot;grid grid-cols-2 gap-x-4 gap-y-6 p-4 sm:grid-cols-3 sm:p-6&quot;>
  <MProductCard
    v-for=&quot;p in demoProducts&quot;
    :key=&quot;p.id&quot;
    v-model:quantity=&quot;cart[p.id]&quot;
    v-model:favorite=&quot;favorites[p.id]&quot;
    :title=&quot;p.title&quot;
    :brand=&quot;p.brand&quot;
    :image=&quot;p.image&quot;
    :hover-image=&quot;p.hoverImage&quot;
    aspect=&quot;400 / 330&quot;
    :price=&quot;p.price&quot;
    :compare-at=&quot;p.compareAt&quot;
    currency=&quot;USD&quot;
    :rating=&quot;p.rating&quot;
    :reviews=&quot;p.reviews&quot;
    :badges=&quot;p.badges&quot;
    :sold-out=&quot;p.soldOut&quot;
    :max=&quot;p.stock&quot;
    clickable
    @open=&quot;opened = p.title&quot;
  />
</div>`"
      :script="`import { ref } from 'vue'
import { MProductCard } from '@m3ui-vue/m3ui-vue'

// { id, title, brand, price, compareAt?, rating, reviews, image, hoverImage, badges?, soldOut?, stock }
import { demoProducts } from './products'

// Bound per product from the start: 0 shows the add button, more the stepper
// (an unbound quantity only emits add; an unbound favorite has no button)
const cart = ref<Record<string, number>>(Object.fromEntries(demoProducts.map((p) => [p.id, p.id === 'lamp' ? 1 : 0])))
const favorites = ref<Record<string, boolean>>(Object.fromEntries(demoProducts.map((p) => [p.id, p.id === 'tote'])))
const opened = ref('')`"
    >
      <div class="grid grid-cols-2 gap-x-4 gap-y-6 p-4 sm:grid-cols-3 sm:p-6">
        <MProductCard
          v-for="p in demoProducts"
          :key="p.id"
          v-model:quantity="cart[p.id]"
          v-model:favorite="favorites[p.id]"
          :title="p.title"
          :brand="p.brand"
          :image="p.image"
          :hover-image="p.hoverImage"
          aspect="400 / 330"
          :price="p.price"
          :compare-at="p.compareAt"
          currency="USD"
          :rating="p.rating"
          :reviews="p.reviews"
          :badges="p.badges"
          :sold-out="p.soldOut"
          :max="p.stock"
          clickable
          @open="opened = p.title"
        />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Cards and a List"
      description="variant gives it an M3 card (filled, outlined or elevated); layout horizontal puts the picture at the start, for search results or a wishlist. Here the card links to the product with to."
      :code="`<div class=&quot;flex w-full flex-col gap-4&quot;>
  <div class=&quot;grid grid-cols-3 gap-3&quot;>
    <MProductCard v-for=&quot;(v, i) in (['filled', 'outlined', 'elevated'] as const)&quot; :key=&quot;v&quot; :variant=&quot;v&quot; :title=&quot;demoProducts[i]!.title&quot; :image=&quot;demoProducts[i]!.image&quot; :price=&quot;demoProducts[i]!.price&quot; :compare-at=&quot;demoProducts[i]!.compareAt&quot; currency=&quot;USD&quot; to=&quot;#&quot; />
  </div>
  <MProductCard
    variant=&quot;outlined&quot;
    layout=&quot;horizontal&quot;
    :title=&quot;demoProducts[4]!.title&quot;
    description=&quot;Room-filling sound for its size, 12 hours of battery and a splash-proof fabric cover.&quot;
    :image=&quot;demoProducts[4]!.image&quot;
    :price=&quot;demoProducts[4]!.price&quot;
    :compare-at=&quot;demoProducts[4]!.compareAt&quot;
    currency=&quot;USD&quot;
    :rating=&quot;4.3&quot;
    :reviews=&quot;92&quot;
    to=&quot;#&quot;
  />
</div>`"
    >
      <div class="flex w-full flex-col gap-4">
        <div class="grid grid-cols-3 gap-3">
          <MProductCard v-for="(v, i) in (['filled', 'outlined', 'elevated'] as const)" :key="v" :variant="v" :title="demoProducts[i]!.title" :image="demoProducts[i]!.image" :price="demoProducts[i]!.price" :compare-at="demoProducts[i]!.compareAt" currency="USD" to="#" />
        </div>
        <MProductCard
          variant="outlined"
          layout="horizontal"
          :title="demoProducts[4]!.title"
          description="Room-filling sound for its size, 12 hours of battery and a splash-proof fabric cover."
          :image="demoProducts[4]!.image"
          :price="demoProducts[4]!.price"
          :compare-at="demoProducts[4]!.compareAt"
          currency="USD"
          :rating="4.3"
          :reviews="92"
          to="#"
        />
      </div>
    </ComponentDemo>

    <ComponentDemo
      title="Loading"
      description="loading draws placeholders in the card's shape while the products load."
      :code="`<div class=&quot;flex w-full flex-col gap-3&quot;>
  <label class=&quot;flex items-center gap-2 text-body-medium&quot;><input v-model=&quot;loading&quot; type=&quot;checkbox&quot;> loading</label>
  <div class=&quot;grid grid-cols-3 gap-4&quot;>
    <MProductCard v-for=&quot;p in demoProducts.slice(0, 3)&quot; :key=&quot;p.id&quot; :loading=&quot;loading&quot; :title=&quot;p.title&quot; :brand=&quot;p.brand&quot; :image=&quot;p.image&quot; :price=&quot;p.price&quot; currency=&quot;USD&quot; />
  </div>
</div>`"
    >
      <div class="flex w-full flex-col gap-3">
        <label class="flex items-center gap-2 text-body-medium"><input v-model="loading" type="checkbox"> loading</label>
        <div class="grid grid-cols-3 gap-4">
          <MProductCard v-for="p in demoProducts.slice(0, 3)" :key="p.id" :loading="loading" :title="p.title" :brand="p.brand" :image="p.image" :price="p.price" currency="USD" />
        </div>
      </div>
    </ComponentDemo>

    <h3 class="mt-6 mb-3 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MProductCard" />
  </div>
</template>
