<script setup lang="ts">
import PageHeader from '@/components/PageHeader.vue'
import OverviewGrid from '@/components/OverviewGrid.vue'

const components = [
  { name: 'MPrice', description: 'A price in the app language and currency, with the previous one struck through, the discount, a unit, raised cents, Free, and a rolling total.' },
  { name: 'MQuantityStepper', description: 'A compact − 2 + pill you can also type into, that turns its − into a delete at the minimum.' },
  { name: 'MProductCard', description: 'A product with its pictures, badges, rating and price, a favorite toggle, and an add button that becomes a stepper.' },
  { name: 'MCartItem', description: 'A cart line: thumbnail, options, stepper and a total that rolls; read-only for an order review.' },
  { name: 'MOrderSummary', description: 'Subtotal, discount, shipping, taxes and total, a coupon field and the checkout button.' },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">Commerce</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The pieces of a shop: prices, product cards, a cart and its totals, which go with MProductConfigurator (a
        product's options), MCreditCardInput, MTrackingTimeline and MReceipt. Every price is drawn by MPrice, so one
        app-wide default, <code>createM3UI({ defaults: { MPrice: { currency: 'EUR' } } })</code>, sets the currency of
        the whole store. From the main entry point, with no dependencies; the cart's state stays yours.
      </p>
    </PageHeader>

    <OverviewGrid :items="components" base="/components/commerce" />
  </div>
</template>
