<script setup lang="ts">
import { computed, ref } from 'vue'
import { MCartItem, MOrderSummary, MProgressBar } from '@m3ui-vue/m3ui-vue'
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

const qty = ref<Record<string, number>>({ mug: 1, plant: 1, lamp: 1 })
const inCart = computed(() => demoProducts.filter((p) => qty.value[p.id]))
const items = computed(() => inCart.value.reduce((s, p) => s + qty.value[p.id]!, 0))
const subtotal = computed(() => inCart.value.reduce((s, p) => s + p.price * qty.value[p.id]!, 0))
const coupon = ref<string | null>(null)
const couponError = ref('')
const discount = computed(() => (coupon.value ? Math.round(subtotal.value * 10) / 100 : 0))
const shipping = computed(() => (subtotal.value - discount.value >= 150 ? 0 : 9.9))
const toFree = computed(() => Math.max(0, 150 - (subtotal.value - discount.value)))
const paying = ref(false)
function apply(code: string) {
  couponError.value = ''
  if (code.toUpperCase() === 'SAVE10') coupon.value = 'SAVE10'
  else couponError.value = `${code} isn't a valid code (try SAVE10)`
}
function checkout() {
  paying.value = true
  setTimeout(() => (paying.value = false), 1500)
}

const props: PropDef[] = [
  { name: "subtotal", type: "number", description: "Required" },
  { name: "items", type: "number", description: "How many items, shown next to the subtotal" },
  { name: "discount", type: "number", default: "0", description: "Taken off the subtotal (a positive amount)" },
  { name: "shipping", type: "number", description: "0 shows Free; unset, no shipping line (not calculated yet)" },
  { name: "tax", type: "number", description: "Taxes line" },
  { name: "lines", type: "OrderSummaryLine[]", default: "[]", description: "{ label, amount, hint? } after taxes: a fee, a tip, a gift card (negative)" },
  { name: "total", type: "number", description: "The total; unset, subtotal − discount + shipping + tax + lines" },
  { name: "currency", type: "string", default: "app default", description: "ISO 4217 code" },
  { name: "couponField", type: "boolean", default: "false", description: "A coupon field" },
  { name: "coupon", type: "string | null", default: "null", description: "The applied code (v-model:coupon), shown as a chip that removes it" },
  { name: "couponError / couponLoading", type: "string / boolean", description: "The code was refused (the message under the field) / is being checked" },
  { name: "checkoutButton", type: "boolean", default: "true", description: "The checkout button" },
  { name: "checkoutLabel", type: "string", default: "locale 'Check out'", description: "The button's text" },
  { name: "checkoutDisabled / loading", type: "boolean", default: "false", description: "The button off / with a spinner while paying" },
]
const events: EventDef[] = [
  { name: "apply-coupon", payload: "string", description: "A code was entered and applied (trimmed)" },
  { name: "update:coupon", payload: "null", description: "The applied code was removed" },
  { name: "checkout", description: "The checkout button was pressed" },
]
const slots: SlotDef[] = [
  { name: "title", description: "A heading above the lines" },
  { name: "lines", description: "More lines, after taxes", scope: "{ money }" },
  { name: "before-total", description: "Between the lines and the total: a free-shipping progress, a note" },
  { name: "actions", description: "Replaces the checkout button", scope: "{ total }" },
]
</script>

<template>
  <div>
    <PageHeader>
      <h1 class="mb-2 text-headline-large font-medium">MOrderSummary</h1>
      <p class="mb-8 text-body-large text-on-surface-variant">
        The totals of an order, for a cart or a checkout: subtotal with the item count, discount, shipping ("Free" at
        0), taxes, lines of yours and the total, which rolls to its new amount as the order changes. Optionally a coupon
        field that turns into a removable chip once a code is applied, and the checkout button. It only adds up and
        shows: checking a coupon is yours (apply-coupon, then set coupon or couponError). Not an M3 spec component.
      </p>
    </PageHeader>

    <ComponentDemo
      title="Cart and Summary"
      description="Change the quantities and the subtotal and total roll. SAVE10 takes 10% off; any other code is refused under the field. Shipping turns Free from $150, with the progress in the before-total slot."
      flush
      :code="`<div class=&quot;grid gap-6 p-4 sm:p-6 md:grid-cols-[1fr_20rem]&quot;>
  <ul class=&quot;flex flex-col gap-4&quot;>
    <li v-for=&quot;p in inCart&quot; :key=&quot;p.id&quot;>
      <MCartItem v-model:quantity=&quot;qty[p.id]&quot; :title=&quot;p.title&quot; :image=&quot;p.image&quot; :price=&quot;p.price&quot; :max=&quot;p.stock&quot; currency=&quot;USD&quot; @remove=&quot;qty[p.id] = 0&quot; />
    </li>
  </ul>
  <MOrderSummary
    v-model:coupon=&quot;coupon&quot;
    :subtotal=&quot;subtotal&quot;
    :items=&quot;items&quot;
    :discount=&quot;discount&quot;
    :shipping=&quot;shipping&quot;
    :lines=&quot;[{ label: 'Gift wrap', amount: 4 }]&quot;
    currency=&quot;USD&quot;
    coupon-field
    :coupon-error=&quot;couponError&quot;
    :loading=&quot;paying&quot;
    :checkout-disabled=&quot;!items&quot;
    class=&quot;rounded-xl bg-surface-container-low p-4&quot;
    @apply-coupon=&quot;apply&quot;
    @checkout=&quot;checkout&quot;
  >
    <template #title><h3 class=&quot;text-title-large&quot;>Order summary</h3></template>
    <template #before-total>
      <div class=&quot;text-body-small text-on-surface-variant&quot;>
        <template v-if=&quot;toFree&quot;>{{ \`$\${toFree.toFixed(2)}\` }} more for free shipping</template>
        <template v-else>You get free shipping</template>
        <MProgressBar :value=&quot;Math.min(100, ((subtotal - discount) / 150) * 100)&quot; class=&quot;mt-1&quot; />
      </div>
    </template>
  </MOrderSummary>
</div>`"
      :script="`import { computed, ref } from 'vue'
import { MOrderSummary, MCartItem, MProgressBar } from '@m3ui-vue/m3ui-vue'
import { products } from './products'

const qty = ref<Record<string, number>>({ mug: 1, plant: 1, lamp: 1 })
const inCart = computed(() => products.filter((p) => qty.value[p.id]))
const items = computed(() => inCart.value.reduce((s, p) => s + qty.value[p.id]!, 0))
const subtotal = computed(() => inCart.value.reduce((s, p) => s + p.price * qty.value[p.id]!, 0))
const coupon = ref<string | null>(null)
const couponError = ref('')
const discount = computed(() => (coupon.value ? Math.round(subtotal.value * 10) / 100 : 0))
const shipping = computed(() => (subtotal.value - discount.value >= 150 ? 0 : 9.9))
const toFree = computed(() => Math.max(0, 150 - (subtotal.value - discount.value)))
const paying = ref(false)

// Checking the code is yours: set coupon when it's good, couponError when it isn't
function apply(code: string) {
  couponError.value = ''
  if (code.toUpperCase() === 'SAVE10') coupon.value = 'SAVE10'
  else couponError.value = \`\${code} isn't a valid code (try SAVE10)\`
}
function checkout() {
  paying.value = true
  setTimeout(() => (paying.value = false), 1500)
}`"
    >
      <div class="grid gap-6 p-4 sm:p-6 md:grid-cols-[1fr_20rem]">
        <ul class="flex flex-col gap-4">
          <li v-for="p in inCart" :key="p.id">
            <MCartItem v-model:quantity="qty[p.id]" :title="p.title" :image="p.image" :price="p.price" :max="p.stock" currency="USD" @remove="qty[p.id] = 0" />
          </li>
        </ul>
        <MOrderSummary
          v-model:coupon="coupon"
          :subtotal="subtotal"
          :items="items"
          :discount="discount"
          :shipping="shipping"
          :lines="[{ label: 'Gift wrap', amount: 4 }]"
          currency="USD"
          coupon-field
          :coupon-error="couponError"
          :loading="paying"
          :checkout-disabled="!items"
          class="rounded-xl bg-surface-container-low p-4"
          @apply-coupon="apply"
          @checkout="checkout"
        >
          <template #title><h3 class="text-title-large">Order summary</h3></template>
          <template #before-total>
            <div class="text-body-small text-on-surface-variant">
              <template v-if="toFree">{{ `$${toFree.toFixed(2)}` }} more for free shipping</template>
              <template v-else>You get free shipping</template>
              <MProgressBar :value="Math.min(100, ((subtotal - discount) / 150) * 100)" class="mt-1" />
            </div>
          </template>
        </MOrderSummary>
      </div>
    </ComponentDemo>

    <h3 class="mt-6 mb-3 text-title-large font-medium">Props</h3>
    <PropsTable :props="props" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Events</h3>
    <EventsTable :events="events" />
    <h3 class="mt-6 mb-3 text-title-large font-medium">Slots</h3>
    <SlotsTable :slots="slots" />

    <ComponentPager current="MOrderSummary" />
  </div>
</template>
